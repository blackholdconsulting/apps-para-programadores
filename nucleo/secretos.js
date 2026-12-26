/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
const REGLAS = [
  ["Clave privada", /-----BEGIN (?:[A-Z]+ )*PRIVATE KEY(?: BLOCK)?-----(?:[\s\S]*?-----END (?:[A-Z]+ )*PRIVATE KEY(?: BLOCK)?-----)?/g],
  ["Clave de acceso de AWS", /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g],
  ["Token de GitHub", /\b(?:gh[pousr]_[A-Za-z0-9]{36,255}|github_pat_[A-Za-z0-9_]{50,255})\b/g],
  ["Token de GitLab", /\bglpat-[A-Za-z0-9_-]{20,}/g],
  ["Clave secreta de Stripe", /\b[sr]k_live_[A-Za-z0-9]{16,}\b/g],
  ["Secreto de webhook de Stripe", /\bwhsec_[A-Za-z0-9+/=]{24,}/g],
  ["Token de Slack", /\bxox[abeprs]-[A-Za-z0-9-]{10,}/g],
  ["Webhook de Slack", /https:\/\/hooks\.slack\.com\/services\/[A-Za-z0-9/]{20,}/g],
  ["Clave de Google", /\bAIza[A-Za-z0-9_-]{35}(?![A-Za-z0-9_-])/g],
  ["Clave de SendGrid", /\bSG\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}/g],
  ["Token de npm", /\bnpm_[A-Za-z0-9]{36}\b/g],
  ["Token de bot de Telegram", /\b\d{8,10}:AA[A-Za-z0-9_-]{33}(?![A-Za-z0-9_-])/g],
  ["Clave de un servicio de IA", /\bsk-(?:[a-z]+\d*-)*[A-Za-z0-9_-]{32,}/g],
  ["Token JWT", /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{10,}/g],
  ["Contraseña dentro de una dirección", /\b[a-z][a-z0-9+.-]{1,20}:\/\/[^\s:/@"'`]{0,100}:([^\s/@"'`]{3,200})@/gi],
  ["Contraseña o clave escrita en el código", /(?:pass(?:word|wd)?|contrase(?:ñ|n)a|secret|api[_-]?key|token|private[_-]?key)[A-Za-z0-9_]{0,30}["']?\s{0,5}(?:=>|[:=])\s{0,5}(?:"([^"\n]{8,300})"|'([^'\n]{8,300})'|([^\s"'`,;(){}<>[\]]{12,300}))/gi],
];
const FALSO = /^(.)\1+$|ejemplo|example|changeme|change_me|cambia|your[_-]|tu[_-]|placeholder|xxxx|\*\*\*|^<.*>$|^\$|process\.env|os\.environ|getenv|import\.meta|^(password|contraseña|secret|token)$/i;

/** Busca claves. Nunca devuelve el valor completo: solo una versión tapada. */
export function buscarSecretos(texto) {
  const h = [];
  for (const [i, [tipo, re]] of REGLAS.entries()) for (const m of texto.matchAll(re)) {
    const valor = m.slice(1).find((x) => x !== undefined) ?? m[0], generica = i >= REGLAS.length - 2;
    if (generica && FALSO.test(valor)) continue;
    // En asignaciones sin comillas, lo que parece código no es una clave.
    if (i === REGLAS.length - 1 && m[3] && (!/\d/.test(valor) || /^[A-Za-z_$][\w$]*(\.[A-Za-z_$][\w$]*)+$/.test(valor))) continue;
    const ini = m.index + m[0].lastIndexOf(valor), fin = ini + valor.length;
    if (h.some((x) => ini < x.fin && fin > x.ini)) continue;
    h.push({ tipo, ini, fin, linea: texto.slice(0, ini).split("\n").length, tapado: tapar(valor), seguro: !generica });
  }
  return h.sort((a, b) => a.ini - b.ini);
}
const tapar = (v) => (v.startsWith("-----") ? "-----BEGIN … PRIVATE KEY-----" : v.length < 16 ? "•".repeat(8) : `${v.slice(0, 4)}${"•".repeat(8)}${v.slice(-2)}`);

/** Devuelve el texto con las claves sustituidas, para poder pegarlo en una consulta. */
export function limpiarSecretos(texto, hallados = buscarSecretos(texto)) {
  let o = "", p = 0;
  for (const x of hallados) { o += texto.slice(p, x.ini) + "[CLAVE_OCULTA]"; p = x.fin; }
  return o + texto.slice(p);
}
