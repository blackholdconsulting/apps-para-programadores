/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
// Une cada app en un solo archivo HTML que se puede abrir sin instalar nada.
import { build } from "esbuild";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const AVISO = "apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT\n * https://www.blackholdconsulting.com/codigo/apps/\n * La licencia obliga a conservar este aviso en todas las copias.";
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
export const apps = readFileSync("textos.txt", "utf8").trim().split(/\n?^@/m).filter(Boolean).map((b) => {
  const [cab, ...l] = b.split("\n"), [slug, grupo, titulo, seo] = cab.split("|"), x = Object.fromEntries(l.map((y) => [y[0], y.slice(3).trim()]));
  return { slug, grupo, titulo, seo, p: x.p, c: x.c, i: x.i.split("|"), g: x.g.split("|") };
});
const css = readFileSync("estilo.css", "utf8").replace(/^\/\*![\s\S]*?\*\/\n/, "");
const firma = '<p class="firma"><span>Hecho por <a href="https://www.blackholdconsulting.com/" target="_blank" rel="noopener">BlackHold Consulting</a></span><span>@@</span></p>';
const NOTA = { "cabeceras-seguridad": "No guardamos las webs que analizas." };
rmSync("dist", { recursive: true, force: true }); mkdirSync("dist/js", { recursive: true });
const datos = [];
for (const a of apps) {
  const { html } = await import(`./interfaz/${a.slug}.js`);
  const r = await build({ stdin: { contents: `import { iniciar } from "./interfaz/${a.slug}.js";\ndocument.querySelectorAll('[data-bhapp="${a.slug}"]').forEach(iniciar);`, resolveDir: "." }, bundle: true, minify: true, legalComments: "none", format: "iife", target: "es2022", write: false, banner: { js: `/*!\n * ${AVISO}\n */` } });
  const js = r.outputFiles[0].text;
  writeFileSync(`dist/js/${a.slug}.js`, js);
  const con = (n) => html + firma.replace("@@", n);
  datos.push({ ...a, html: con(NOTA[a.slug] ?? "Tus datos no salen de este navegador.") });
  writeFileSync(`dist/${a.slug}.html`, `<!DOCTYPE html>\n<!--\n * ${AVISO}\n-->\n<html lang="es">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${esc(a.titulo)}</title>\n<style>\nbody{margin:0;background:#F1F5FE;font-family:system-ui,sans-serif;color:#16213D}main{max-width:1180px;margin:auto;padding:36px 18px}h1{font-size:clamp(28px,4vw,42px);letter-spacing:-.03em;line-height:1.12;margin:0 0 10px;color:#0B1640}.intro{max-width:70ch;margin:0 0 26px;font-size:18px;line-height:1.5}\n${css}</style>\n</head>\n<body>\n<main>\n<h1>${esc(a.titulo)}</h1>\n<p class="intro">${esc(a.p)}</p>\n<div class="bhapp" data-bhapp="${a.slug}">${con("Tus datos no salen de este navegador.")}</div>\n</main>\n<script>\n${js.replace(/<\/script/gi, "<\\/script")}</script>\n</body>\n</html>\n`);
}
writeFileSync("dist/apps.json", JSON.stringify(datos));
console.log(`${apps.length} apps construidas`);
