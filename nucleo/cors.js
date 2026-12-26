/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
import { leerCabeceras } from "./cabeceras.js";

const SIMPLES = ["accept", "accept-language", "content-language", "content-type", "range"];
const local = (h) => /^(localhost|127\.\d+\.\d+\.\d+|\[::1\])$|\.localhost$/.test(h);
const origen = (t, que) => { try { const u = new URL(t.trim()); if (!/^https?:$/.test(u.protocol)) throw 0; return u; } catch { throw new Error(`Escribe ${que} completa, con https://`); } };

/** Dice por qué el navegador bloquea una petición entre orígenes y qué cambiar en el servidor. */
export function revisarCors({ pagina, destino, metodo = "GET", credenciales = false, cabeceras = "", respuesta = "", previa = "" }) {
  const p = origen(pagina, "la dirección de tu página"), d = origen(destino, "la dirección de la API"), a = [];
  const pon = (nivel, titulo, arreglo) => a.push({ nivel, titulo, arreglo });
  metodo = metodo.toUpperCase();
  const propias = cabeceras.split(/\r?\n|,(?=\s*[A-Za-z-]+\s*(?:$|:|,))/).map((l) => l.trim()).filter(Boolean).map((l) => { const i = l.indexOf(":"); return i < 0 ? [l.toLowerCase(), ""] : [l.slice(0, i).trim().toLowerCase(), l.slice(i + 1).trim()]; });
  if (p.protocol === "https:" && d.protocol === "http:" && !local(d.hostname)) pon("grave", "La página usa HTTPS y la API no", "Es contenido mixto, no un problema de CORS. Pon HTTPS en la API.");
  if (p.origin === d.origin) { pon("bien", "Las dos direcciones tienen el mismo origen", "Aquí no interviene CORS. Si falla, mira el código de estado y la consola."); return { mismo: true, previa: false, avisos: a, origen: p.origin }; }
  const especiales = propias.filter(([n, v]) => !SIMPLES.includes(n) || (n === "content-type" && !/^(application\/x-www-form-urlencoded|multipart\/form-data|text\/plain)\b/i.test(v || "application/json"))).map((x) => x[0]);
  const haceFalta = !["GET", "HEAD", "POST"].includes(metodo) || especiales.length > 0;
  const mirar = (h, donde) => {
    const o = h.todas("access-control-allow-origin");
    if (!o.length) return pon("grave", `Falta Access-Control-Allow-Origin en ${donde}`, `El servidor debe responder Access-Control-Allow-Origin: ${p.origin}. Hazlo también en las respuestas de error.`);
    if (o.length > 1 || o[0].includes(",")) return pon("grave", `Hay varios orígenes en ${donde}`, "Solo se admite uno. Suele pasar cuando lo añaden a la vez la aplicación y el servidor web: quítalo de un sitio.");
    if (o[0] === "*") credenciales ? pon("grave", `${donde[0].toUpperCase() + donde.slice(1)} usa * y la petición lleva credenciales`, `Con cookies o sesión hay que devolver el origen exacto: ${p.origin}.`) : pon("bien", `El origen está permitido en ${donde}`);
    else if (o[0] !== p.origin) pon("grave", `El servidor permite «${o[0]}» y tu página es «${p.origin}»`, "Tienen que coincidir letra por letra: protocolo, www, puerto y sin barra final.");
    else { pon("bien", `El origen está permitido en ${donde}`); if (!/origin|\*/i.test(h.una("vary") ?? "")) pon("nota", `Falta Vary: Origin en ${donde}`, "Si permites varios orígenes, una caché podría entregar a una web la respuesta preparada para otra."); }
    if (credenciales && h.una("access-control-allow-credentials") !== "true") pon("grave", `Falta Access-Control-Allow-Credentials en ${donde}`, "Añádela con el valor true, en minúsculas.");
  };
  if (haceFalta) {
    const h = leerCabeceras(previa);
    if (!h.lista.length) pon("mejora", "El navegador hará antes una petición OPTIONS", "Tu petición necesita permiso previo. Pega también la respuesta a OPTIONS para revisarla.");
    else {
      if (h.estado !== null && (h.estado < 200 || h.estado > 299)) pon("grave", `OPTIONS responde ${h.estado}`, h.estado >= 300 && h.estado < 400 ? "La petición previa no admite redirecciones. Llama a la dirección final." : h.estado === 401 || h.estado === 403 ? "No exijas sesión en OPTIONS: el navegador nunca la envía ahí." : "Debe responder un código 2xx, por ejemplo 204.");
      mirar(h, "la respuesta a OPTIONS");
      const met = (h.una("access-control-allow-methods") ?? "").split(",").map((x) => x.trim());
      if (!["GET", "HEAD", "POST"].includes(metodo) && !met.includes(metodo) && !(met.includes("*") && !credenciales)) pon("grave", `El método ${metodo} no está permitido`, `Añade Access-Control-Allow-Methods: GET, POST, ${metodo}.`);
      const cab = (h.una("access-control-allow-headers") ?? "").toLowerCase().split(",").map((x) => x.trim());
      for (const n of especiales) if (!cab.includes(n) && !(cab.includes("*") && !credenciales && n !== "authorization")) pon("grave", `La cabecera ${n} no está permitida`, n === "authorization" && cab.includes("*") ? "El asterisco no incluye authorization. Hay que nombrarla." : `Añade ${n} a Access-Control-Allow-Headers.`);
    }
  }
  const r = leerCabeceras(respuesta);
  if (r.lista.length) { if (r.estado >= 500) pon("grave", `La API responde ${r.estado}`, "Hay un error en el servidor. A menudo se ve como CORS porque la página de error no lleva las cabeceras."); mirar(r, "la respuesta"); } else pon("mejora", "Falta la respuesta de la API", "Cópiala desde la pestaña Red del navegador para poder revisarla.");
  const orden = { grave: 0, mejora: 1, nota: 2, bien: 3 };
  return { mismo: false, previa: haceFalta, avisos: a.sort((x, y) => orden[x.nivel] - orden[y.nivel]), origen: p.origin, metodo, especiales, credenciales };
}

export function codigoCors({ origen: o, metodo, especiales = [], credenciales }, servidor) {
  const m = [...new Set(["GET", "POST", metodo, "OPTIONS"])].join(", "), h = [...new Set(["content-type", ...especiales])].join(", ");
  if (servidor === "express") return `import cors from "cors";\n\napp.use(cors({\n  origin: [${JSON.stringify(o)}],\n  methods: ${JSON.stringify(m.split(", ").filter((x) => x !== "OPTIONS"))},\n  allowedHeaders: ${JSON.stringify(h.split(", "))},\n  credentials: ${credenciales},\n}));`;
  if (servidor === "nginx") return `location /api/ {\n  add_header Access-Control-Allow-Origin "${o}" always;\n  add_header Vary "Origin" always;\n${credenciales ? '  add_header Access-Control-Allow-Credentials "true" always;\n' : ""}  add_header Access-Control-Allow-Methods "${m}" always;\n  add_header Access-Control-Allow-Headers "${h}" always;\n  if ($request_method = OPTIONS) { return 204; }\n  # Aquí va tu configuración actual, por ejemplo proxy_pass\n}`;
  return `<?php\n$permitidos = ['${o}'];\n$origen = $_SERVER['HTTP_ORIGIN'] ?? '';\nheader('Vary: Origin');\nif (in_array($origen, $permitidos, true)) {\n    header("Access-Control-Allow-Origin: $origen");\n${credenciales ? "    header('Access-Control-Allow-Credentials: true');\n" : ""}    header('Access-Control-Allow-Methods: ${m}');\n    header('Access-Control-Allow-Headers: ${h}');\n}\nif ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {\n    http_response_code(204);\n    exit;\n}`;
}
