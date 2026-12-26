/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
import { $, val, alCambiar, estado, tabla, cuantos, copiables, area, salida, ESTADO } from "./base.js";
import { buscarSecretos, limpiarSecretos } from "../nucleo/secretos.js";
const EJ = 'DB_URL=postgres://tienda:' + 'Gato.Rojo.88@db.interno/tienda\nconst config = {\n  usuario: "tienda",\n  password: "' + 'Lluvia-de-Marzo-77",\n  apiKey: process.env.API_KEY,\n};';
export const html = `${area("cod", "Pega código, un .env o un registro", EJ, 11)}<label class="arch">O elige archivos <input type="file" multiple></label>${ESTADO}<div class="tb" data-tabla tabindex="0"></div>${salida("bc-s", "El mismo texto, sin las claves")}`;
export function iniciar(r) {
  copiables(r);
  const va = alCambiar(r, () => {
    const t = val(r, "cod"); if (t.length > 3e6) throw new Error("Es demasiado largo. Revísalo por partes");
    const h = buscarSecretos(t); $(r, "#bc-s").textContent = limpiarSecretos(t, h);
    h.length ? tabla($(r, "[data-tabla]"), ["Línea", "Qué parece", "Valor tapado", "Certeza"], h.slice(0, 300).map((x) => [x.linea, x.tipo, x.tapado, x.seguro ? "Alta" : "Revísalo"])) : $(r, "[data-tabla]").replaceChildren();
    estado(r, !t.trim() ? "Pega un texto para revisarlo." : h.length ? `${cuantos(h.length, "posible clave", "posibles claves")}. Si alguna es real y se ha compartido, cámbiala: borrarla no basta.` : "No se han encontrado claves conocidas. No garantiza que no haya ninguna.", h.length > 0);
  });
  $(r, "[type=file]").addEventListener("change", async (e) => { const f = [...e.target.files]; if (f.reduce((s, x) => s + x.size, 0) > 3e6) return estado(r, "Los archivos pasan de 3 MB. Elige menos.", true); $(r, "[name=cod]").value = (await Promise.all(f.map(async (x) => (f.length > 1 ? `# Archivo: ${x.name}\n` : "") + (await x.text())))).join("\n"); va(); });
}
