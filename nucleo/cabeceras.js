/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
import { revisarCsp } from "./csp.js";

/** Lee cabeceras pegadas desde curl -I o las herramientas del navegador. Si hay redirecciones, usa la última respuesta. */
export function leerCabeceras(texto) {
  let estado = null, c = [];
  for (const cruda of texto.split(/\r?\n/)) {
    const l = cruda.replace(/^<\s?/, "").trim(), s = /^HTTP\/[\d.]+\s+(\d{3})/i.exec(l);
    if (s) { estado = Number(s[1]); c = []; continue; }
    const m = /^:?([A-Za-z0-9-]+)\s*:\s*(.*)$/.exec(l);
    if (m) { if (m[1].toLowerCase() === "status" && /^\d{3}/.test(m[2])) estado = Number(m[2].slice(0, 3)); else c.push([m[1].toLowerCase(), m[2].trim()]); }
  }
  const todas = (n) => c.filter((x) => x[0] === n).map((x) => x[1]);
  return { estado, lista: c, todas, una: (n) => (todas(n).length ? todas(n).join(", ") : null) };
}

export const RECOMENDADAS = {
  "strict-transport-security": "max-age=31536000", "x-content-type-options": "nosniff", "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()", "content-security-policy": "frame-ancestors 'self'",
};

export function revisarCabeceras(texto) {
  const h = leerCabeceras(texto), r = [], faltan = [];
  const pon = (nivel, titulo, arreglo) => r.push({ nivel, titulo, arreglo });
  if (!h.lista.length) throw new Error("No encuentro cabeceras. Pega líneas como «Content-Type: text/html»");
  const hsts = h.una("strict-transport-security");
  if (hsts === null) { pon("grave", "Falta Strict-Transport-Security", "Obliga a usar HTTPS en las visitas siguientes. Actívala cuando toda la web funcione con HTTPS."); faltan.push("strict-transport-security"); }
  else {
    const edad = Number(/max-age="?(\d+)/i.exec(hsts)?.[1] ?? 0);
    edad >= 15552000 ? pon("bien", "Strict-Transport-Security está activa") : pon("mejora", edad ? "Strict-Transport-Security dura poco" : "Strict-Transport-Security está desactivada", "Sube max-age a 31536000, que es un año.");
  }
  const csp = h.todas("content-security-policy");
  if (!csp.length) pon("grave", h.una("content-security-policy-report-only") ? "La CSP solo avisa y no bloquea" : "Falta Content-Security-Policy", h.una("content-security-policy-report-only") ? "Cuando no lleguen avisos de recursos legítimos, cambia Report-Only por la cabecera definitiva." : "Limita qué scripts puede cargar la página. Prepárala primero en modo Report-Only para no romper nada.");
  else {
    const g = csp.flatMap(revisarCsp).filter((x) => x.nivel === "grave");
    g.length ? pon("mejora", `La CSP tiene ${g.length === 1 ? "un punto débil" : `${g.length} puntos débiles`}`, g.map((x) => x.titulo).join(". ") + ".") : pon("bien", "Hay una CSP sin fallos graves");
  }
  if (h.una("x-content-type-options")?.toLowerCase() === "nosniff") pon("bien", "X-Content-Type-Options es correcta");
  else { pon("mejora", "Falta X-Content-Type-Options", "Con el valor nosniff, el navegador no intenta adivinar el tipo de los archivos."); faltan.push("x-content-type-options"); }
  if (csp.some((x) => /frame-ancestors/i.test(x)) || /^(deny|sameorigin)$/i.test(h.una("x-frame-options") ?? "")) pon("bien", "Otras webs no pueden meter la página en un marco");
  else { pon("mejora", "Otra web puede mostrar la tuya dentro de un marco", "Añade frame-ancestors a la CSP, o X-Frame-Options: SAMEORIGIN. Evita que engañen a alguien para pulsar tus botones."); if (!csp.length) faltan.push("content-security-policy"); }
  const ref = h.una("referrer-policy");
  if (!ref) { pon("mejora", "Falta Referrer-Policy", "Los navegadores actuales ya usan un valor prudente, pero conviene fijarlo."); faltan.push("referrer-policy"); }
  else /unsafe-url|no-referrer-when-downgrade/i.test(ref.split(",").at(-1)) ? pon("mejora", "Referrer-Policy comparte la dirección completa", "Usa strict-origin-when-cross-origin.") : pon("bien", "Referrer-Policy está definida");
  if (!h.una("permissions-policy")) { pon("nota", "No hay Permissions-Policy", "Sirve para desactivar cámara, micrófono o ubicación si no los usas."); faltan.push("permissions-policy"); }
  if (h.una("access-control-allow-origin") === "*" && /true/i.test(h.una("access-control-allow-credentials") ?? "")) pon("grave", "CORS mezcla * con credenciales", "El navegador bloqueará esas peticiones. Devuelve un origen concreto de una lista permitida.");
  for (const n of ["server", "x-powered-by", "x-aspnet-version", "x-generator"]) { const v = h.una(n); if (v && (/\d/.test(v) || n !== "server")) pon("nota", `${n} revela «${v}»`, "Quitar la versión no arregla fallos, pero da menos pistas. Lo importante es tener el programa actualizado."); }
  if (h.una("x-xss-protection") && !/^0/.test(h.una("x-xss-protection"))) pon("nota", "X-XSS-Protection está obsoleta", "Quítala o ponla a 0. Su función la cumple hoy la CSP.");
  for (const k of h.todas("set-cookie")) {
    const n = k.split("=")[0].trim(), at = k.split(";").slice(1).map((x) => x.trim().toLowerCase()), f = [];
    const sesion = /sess|sid|auth|token|login|jwt/i.test(n);
    if (!at.includes("secure")) f.push("Secure");
    if (!at.includes("httponly")) f.push("HttpOnly");
    if (!at.some((x) => x.startsWith("samesite="))) f.push("SameSite");
    if (at.includes("samesite=none") && !at.includes("secure")) pon("grave", `La cookie «${n}» será rechazada`, "SameSite=None exige también Secure.");
    else if (f.length) pon(sesion && !at.includes("httponly") ? "grave" : "mejora", `A la cookie «${n}» le falta ${f.join(", ")}`, "Añade HttpOnly salvo que tu JavaScript necesite leerla. Secure la limita a HTTPS y SameSite=Lax reduce el envío desde otras webs.");
    else pon("bien", `La cookie «${n}» lleva sus protecciones`);
  }
  const orden = { grave: 0, mejora: 1, nota: 2, bien: 3 };
  return { estado: h.estado, avisos: r.sort((a, b) => orden[a.nivel] - orden[b.nivel]), faltan };
}

const bonito = (n) => n.replace(/(^|-)(\w)/g, (_, g, l) => g + l.toUpperCase());
export function configurar(faltan, servidor) {
  const p = faltan.map((n) => [bonito(n), RECOMENDADAS[n]]);
  if (servidor === "nginx") return p.map(([n, v]) => `add_header ${n} "${v}" always;`).join("\n");
  if (servidor === "apache") return "<IfModule mod_headers.c>\n" + p.map(([n, v]) => `  Header always set ${n} "${v}"`).join("\n") + "\n</IfModule>";
  if (servidor === "express") return "app.use((req, res, next) => {\n  res.set({\n" + p.map(([n, v]) => `    ${JSON.stringify(n)}: ${JSON.stringify(v)},`).join("\n") + "\n  });\n  next();\n});";
  return "add_action('send_headers', function () {\n" + p.map(([n, v]) => `    header(${JSON.stringify(`${n}: ${v}`)});`).join("\n") + "\n});";
}

/** Reparto de puntos de la nota. Suma 100. */
export const PUNTOS = { csp: ["Content-Security-Policy", 25], hsts: ["Strict-Transport-Security", 20], marco: ["Protección contra marcos", 15], tipo: ["X-Content-Type-Options", 15], referente: ["Referrer-Policy", 10], cookies: ["Cookies protegidas", 10], permisos: ["Permissions-Policy", 5] };

export function puntuar(texto, https = true) {
  const h = leerCabeceras(texto), csp = h.todas("content-security-policy"), edad = Number(/max-age="?(\d+)/i.exec(h.una("strict-transport-security") ?? "")?.[1] ?? 0);
  const graves = csp.length ? Math.min(...csp.map((c) => revisarCsp(c).filter((x) => x.nivel === "grave").length)) : 0;
  const cookies = h.todas("set-cookie").map((k) => k.toLowerCase());
  const buenas = cookies.filter((k) => /;\s*secure/.test(k) && /;\s*httponly/.test(k) && /;\s*samesite=/.test(k)).length;
  const p = {
    csp: csp.length ? (graves ? 12 : 25) : h.una("content-security-policy-report-only") ? 5 : 0,
    hsts: !https ? 0 : edad >= 15552000 ? 20 : edad > 0 ? 10 : 0,
    marco: csp.some((x) => /frame-ancestors/i.test(x)) || /^(deny|sameorigin)$/i.test(h.una("x-frame-options") ?? "") ? 15 : 0,
    tipo: h.una("x-content-type-options")?.toLowerCase() === "nosniff" ? 15 : 0,
    referente: h.una("referrer-policy") ? (/unsafe-url|no-referrer-when-downgrade/i.test(h.una("referrer-policy").split(",").at(-1)) ? 3 : 10) : 0,
    cookies: cookies.length ? Math.round((10 * buenas) / cookies.length) : 10,
    permisos: h.una("permissions-policy") ? 5 : 0,
  };
  const total = Object.values(p).reduce((a, b) => a + b, 0);
  const nota = !https ? "F" : [["A+", 95], ["A", 85], ["B", 70], ["C", 55], ["D", 40], ["E", 25]].find((x) => total >= x[1])?.[0] ?? "F";
  return { total, nota, partes: Object.entries(PUNTOS).map(([k, [nombre, max]]) => ({ nombre, max, puntos: p[k] })) };
}
