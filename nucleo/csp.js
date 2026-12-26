/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
const DIRECTIVAS = new Set("default-src script-src script-src-elem script-src-attr style-src style-src-elem style-src-attr img-src font-src connect-src media-src object-src frame-src child-src worker-src manifest-src base-uri form-action frame-ancestors sandbox report-uri report-to upgrade-insecure-requests block-all-mixed-content require-trusted-types-for trusted-types plugin-types prefetch-src navigate-to fenced-frame-src".split(" "));

export function leerCsp(texto) {
  const t = texto.trim().replace(/^content-security-policy(-report-only)?\s*:\s*/i, "").replace(/^["']?(?=[a-z-]+ )|"$/g, "");
  const mapa = new Map(), repetidas = [];
  for (const d of t.split(";").map((x) => x.trim()).filter(Boolean)) {
    const [n, ...v] = d.split(/\s+/), k = n.toLowerCase();
    if (mapa.has(k)) repetidas.push(k); else mapa.set(k, v);
  }
  return { mapa, repetidas };
}

/** Revisa una política CSP. Cada aviso lleva nivel: "grave", "mejora" o "nota". */
export function revisarCsp(texto) {
  const { mapa, repetidas } = leerCsp(texto), a = [];
  const pon = (nivel, titulo, arreglo) => a.push({ nivel, titulo, arreglo });
  if (!mapa.size) return [{ nivel: "grave", titulo: "No hay ninguna política", arreglo: "Pega el valor de la cabecera Content-Security-Policy." }];
  for (const k of repetidas) pon("grave", `«${k}» aparece dos veces`, "El navegador usa solo la primera. Une los valores en una.");
  for (const [k, v] of mapa) {
    if (!DIRECTIVAS.has(k)) pon("grave", `«${k}» no es una directiva`, "El navegador la ignora. Revisa si falta un punto y coma o hay una errata.");
    for (const x of v) if (/^(self|none|unsafe-inline|unsafe-eval|strict-dynamic|unsafe-hashes|(nonce|sha(256|384|512))-.+)$/i.test(x)) pon("grave", `En «${k}», ${x} va sin comillas`, `Escribe '${x}'. Sin comillas se toma como el nombre de un servidor.`);
    if (v.length > 1 && v.some((x) => x.toLowerCase() === "'none'")) pon("grave", `En «${k}», 'none' va con otros valores`, "'none' solo funciona si va solo. Quítalo o quita el resto.");
  }
  const s = mapa.get("script-src") ?? mapa.get("default-src"), cual = mapa.has("script-src") ? "script-src" : "default-src";
  if (!s) pon("grave", "No limita de dónde se cargan los scripts", "Añade script-src 'self' y los dominios que uses.");
  else {
    const m = s.map((x) => x.toLowerCase()), firma = m.some((x) => /^'(nonce|sha\d+)-/.test(x)), estricta = m.includes("'strict-dynamic'");
    if (m.includes("'unsafe-inline'") && !firma) pon("grave", `${cual} permite 'unsafe-inline'`, "Un script inyectado en la página se ejecutaría. Usa un nonce distinto en cada respuesta o hashes.");
    if (m.includes("'unsafe-eval'")) pon("mejora", `${cual} permite 'unsafe-eval'`, "Permite convertir texto en código. Quítalo si ninguna librería lo necesita.");
    if (!(estricta && firma)) for (const x of m) if (["*", "http:", "https:", "data:"].includes(x)) pon("grave", `${cual} acepta ${x}`, "Permite scripts de casi cualquier origen. Escribe los dominios concretos.");
  }
  const o = mapa.get("object-src") ?? mapa.get("default-src");
  if (!o || !o.some((x) => /^'(none|self)'$/i.test(x))) pon("mejora", "No limita object-src", "Añade object-src 'none'. Casi ninguna web necesita ya <object> ni <embed>.");
  if (!mapa.has("base-uri")) pon("mejora", "Falta base-uri", "Añade base-uri 'self'. No la cubre default-src.");
  if (!mapa.has("frame-ancestors")) pon("mejora", "Falta frame-ancestors", "Añade frame-ancestors 'self' para que otras webs no puedan meter la tuya en un marco. No la cubre default-src.");
  if (!mapa.has("form-action")) pon("mejora", "Falta form-action", "Añade form-action 'self' y los destinos de tus formularios. No la cubre default-src.");
  if (mapa.has("block-all-mixed-content")) pon("nota", "block-all-mixed-content está obsoleta", "Usa upgrade-insecure-requests.");
  if (mapa.has("report-uri") && !mapa.has("report-to")) pon("nota", "report-uri está en desuso", "Mantenla por compatibilidad y añade report-to.");
  return a;
}

export const SERVICIOS = {
  fuentes: ["Google Fonts", { "style-src": ["https://fonts.googleapis.com"], "font-src": ["https://fonts.gstatic.com"] }],
  analitica: ["Google Analytics y Tag Manager", { "script-src": ["https://*.googletagmanager.com"], "img-src": ["https://*.google-analytics.com", "https://*.googletagmanager.com"], "connect-src": ["https://*.google-analytics.com", "https://*.analytics.google.com", "https://*.googletagmanager.com"] }],
  youtube: ["Vídeos de YouTube", { "frame-src": ["https://www.youtube.com", "https://www.youtube-nocookie.com"], "img-src": ["https://i.ytimg.com"] }],
  stripe: ["Pagos con Stripe", { "script-src": ["https://js.stripe.com"], "frame-src": ["https://js.stripe.com", "https://hooks.stripe.com"], "connect-src": ["https://api.stripe.com"] }],
  estilos: ["Estilos escritos en el HTML", { "style-src": ["'unsafe-inline'"] }],
  datos: ["Imágenes incrustadas (data:)", { "img-src": ["data:"] }],
};

export function crearCsp(servicios = [], dominios = "") {
  const p = { "default-src": ["'self'"], "script-src": ["'self'"], "style-src": ["'self'"], "img-src": ["'self'"], "font-src": ["'self'"], "connect-src": ["'self'"], "frame-src": [], "object-src": ["'none'"], "base-uri": ["'self'"], "form-action": ["'self'"], "frame-ancestors": ["'self'"] };
  for (const s of servicios) for (const [k, v] of Object.entries(SERVICIOS[s][1])) p[k].push(...v);
  for (const d of dominios.split(/[\s,]+/).filter(Boolean)) {
    if (!/^(https:\/\/)?(\*\.)?[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?$/i.test(d)) throw new Error(`«${d}» no parece un dominio. Escríbelo así: api.ejemplo.es`);
    p["connect-src"].push(d.startsWith("https://") ? d : `https://${d}`);
  }
  if (!p["frame-src"].length) p["frame-src"].push("'none'");
  return Object.entries(p).map(([k, v]) => `${k} ${[...new Set(v)].join(" ")}`).join("; ");
}
