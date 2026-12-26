/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const b64 = (b) => { let s = ""; for (const x of new Uint8Array(b)) s += String.fromCharCode(x); return btoa(s); };

/** Calcula las huellas de un archivo o un texto. */
export async function huellas(datos) {
  const b = typeof datos === "string" ? enc.encode(datos) : datos;
  return Promise.all(["SHA-256", "SHA-384", "SHA-512"].map(async (n) => { const h = await crypto.subtle.digest(n, b); return { nombre: n, hex: hex(h), sri: `${n.replace("-", "").toLowerCase()}-${b64(h)}` }; }));
}
export function compararHuella(lista, esperada) {
  const e = esperada.trim().split(/\s+/)[0] ?? "";
  return lista.find((x) => x.hex === e.toLowerCase() || x.sri === e || x.sri.split("-")[1] === e) ?? null;
}

export async function hmac(clave, texto, algo = "SHA-256") {
  const k = await crypto.subtle.importKey("raw", enc.encode(clave), { name: "HMAC", hash: algo }, false, ["sign"]);
  const f = await crypto.subtle.sign("HMAC", k, enc.encode(texto));
  return { hex: hex(f), b64: b64(f) };
}

export const FORMATOS = { github: "GitHub y Meta: sha256=…", stripe: "Stripe: t=…,v1=…", shopify: "Shopify y otros: base64", hex: "Otro: hexadecimal" };

function leerFirma(formato, firma) {
  const f = firma.trim().replace(/^[\w-]+:\s+/, "");
  if (formato === "github") { const m = /^sha256=([0-9a-f]{64})$/i.exec(f); if (!m) throw new Error("La firma debe tener la forma sha256= y 64 caracteres. La antigua sha1= no se revisa aquí."); return { firmas: [m[1].toLowerCase()], de: (c) => c, v: "hex" }; }
  if (formato === "stripe") {
    const p = f.split(",").map((x) => x.trim().split("=")), t = p.find((x) => x[0] === "t")?.[1], v = p.filter((x) => x[0] === "v1").map((x) => x[1]);
    if (!/^\d+$/.test(t ?? "") || !v.length) throw new Error("La cabecera de Stripe debe tener la forma t=…,v1=…");
    return { firmas: v, de: (c) => `${t}.${c}`, v: "hex", t: Number(t) };
  }
  if (formato === "shopify") return { firmas: [f], de: (c) => c, v: "b64" };
  if (!/^[0-9a-f]{64}$/i.test(f)) throw new Error("La firma debe tener 64 caracteres hexadecimales");
  return { firmas: [f.toLowerCase()], de: (c) => c, v: "hex" };
}

/** Comprueba la firma y, si falla, prueba los errores más comunes para decir cuál es. */
export async function revisarWebhook({ formato, cuerpo, clave, firma, ahora = Date.now() }) {
  if (!cuerpo || !clave || !firma.trim()) throw new Error("Rellena el cuerpo, la clave y la firma");
  const f = leerFirma(formato, firma), va = async (c, k) => f.firmas.includes((await hmac(k, f.de(c)))[f.v]);
  const nota = f.t && Math.abs(ahora / 1000 - f.t) > 300 ? `El aviso es de ${new Date(f.t * 1000).toLocaleString("es-ES")}. La firma es correcta, pero la librería de Stripe rechaza por defecto los que tienen más de 5 minutos.` : null;
  if (await va(cuerpo, clave)) return { ok: true, causa: null, nota };
  const cuerpos = [["tiene un salto de línea o un espacio de más al principio o al final", cuerpo.trim()], ["ha perdido el salto de línea final", cuerpo + "\n"], ["usa saltos de línea de Windows", cuerpo.replace(/\r\n/g, "\n")], ["ha cambiado los saltos de línea", cuerpo.replace(/\r?\n/g, "\r\n")]];
  try {
    const j = JSON.parse(cuerpo), m = JSON.stringify(j);
    cuerpos.push(["se ha reformateado: el original iba en una sola línea", m], ["se ha reformateado: el original llevaba sangría de 2 espacios", JSON.stringify(j, null, 2)], ["se ha reformateado: el original llevaba espacios tras comas y dos puntos", JSON.stringify(j, null, 1).replace(/\n\s*/g, " ").replace(/([[{]) | ([\]}])/g, "$1$2")], ["tenía las barras escapadas", m.replaceAll("/", "\\/")], ["tenía las tildes escapadas como \\u00e1", m.replace(/[\u0080-\uffff]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"))]);
  } catch { /* No todos los webhooks envían JSON */ }
  const claves = [[null, clave]];
  if (clave.trim() !== clave) claves.push(["La clave tiene espacios de más.", clave.trim()]);
  if (/^["'].*["']$/.test(clave.trim())) claves.push(["La clave incluye las comillas.", clave.trim().slice(1, -1)]);
  for (const [ck, k] of claves) for (const [cc, c] of [[null, cuerpo], ...cuerpos]) if ((ck || cc) && await va(c, k)) return { ok: false, causa: [ck, cc && `El cuerpo ${cc}. Calcula la firma con los bytes recibidos, antes de convertirlos en JSON.`].filter(Boolean).join(" "), nota };
  return { ok: false, causa: null, nota: null };
}
