/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
import { $, $$, val, alCambiar, estado, el, tabla, cuantos, copiables, marcados, campo, casilla, area, salida, ESTADO } from "./base.js";
import { buscar } from "../nucleo/regex.js";
const EJ = { "Fecha": ["(?<dia>\\d{2})/(?<mes>\\d{2})/(?<anio>\\d{4})", "$<anio>-$<mes>-$<dia>"], "Código postal": ["\\b(?:0[1-9]|[1-4]\\d|5[0-2])\\d{3}\\b", "[CP]"], "Correo": ["[\\w.+-]+@[\\w-]+(?:\\.[\\w-]+)+", "[correo]"], "Importe en euros": ["\\d{1,3}(?:\\.\\d{3})*(?:,\\d{2})?\\s?€", "[importe]"] };
export const html = `<div class="f2">${campo("patron", "Expresión, sin barras", EJ.Fecha[0], 'class="mono"')}${campo("cambio", "Sustituir por", EJ.Fecha[1], 'class="mono"')}</div>
<div class="cks">${casilla("m", "Todas (g)", true, "g")}${casilla("m", "Sin distinguir mayúsculas (i)", false, "i")}${casilla("m", "Por líneas (m)", false, "m")}${casilla("m", "El punto incluye saltos (s)", false, "s")}${casilla("m", "Unicode (u)", false, "u")}</div>
<p class="ejl">Ejemplos: ${Object.keys(EJ).map((k) => `<button type="button" class="b3" data-ej="${k}">${k}</button>`).join(" ")}</p>
${area("texto", "Texto de prueba", "Pedido del 03/11/2026 para ana@example.com.\nEntrega el 14/12/2026 en 36860 Ponteareas.\nTotal: 1.249,90 €", 6)}${ESTADO}
<h2>Coincidencias</h2><pre data-marca tabindex="0"></pre><div class="tb" data-tabla tabindex="0"></div>${salida("rx-s", "Texto con los cambios")}`;
export function iniciar(r) {
  copiables(r); let w = null, fin = null, url;
  // En un proceso aparte: una expresión mal hecha puede tardar años y bloquearía la página.
  const lanzar = (...a) => new Promise((ok, mal) => {
    w?.terminate(); clearTimeout(fin);
    url ??= URL.createObjectURL(new Blob([`const buscar=${buscar.toString()};onmessage=e=>{try{postMessage({r:buscar(...e.data)})}catch(x){postMessage({e:x.message})}}`], { type: "text/javascript" }));
    try { w = new Worker(url); } catch { return mal(new Error("Este navegador no permite ejecutar la prueba de forma segura")); }
    fin = setTimeout(() => { w.terminate(); mal(new Error("La expresión tarda demasiado y se ha parado. Suele deberse a repeticiones dentro de repeticiones, como (a+)+")); }, 1500);
    w.onmessage = (e) => { clearTimeout(fin); w.terminate(); e.data.e ? mal(new Error("La expresión no es válida: " + e.data.e)) : ok(e.data.r); };
    w.onerror = () => { clearTimeout(fin); mal(new Error("No se pudo ejecutar la prueba")); };
    w.postMessage(a);
  });
  const va = alCambiar(r, async () => {
    const t = val(r, "texto"), M = $(r, "[data-marca]"); M.replaceChildren(); $(r, "#rx-s").textContent = ""; $(r, "[data-tabla]").replaceChildren();
    if (!val(r, "patron")) return estado(r, "Escribe una expresión.");
    const x = await lanzar(val(r, "patron"), marcados(r, "m").join(""), t, val(r, "cambio"));
    let p = 0; const n = [];
    for (const c of x.coincidencias) { n.push(t.slice(p, c.inicio)); if (c.texto) n.push(el("mark", {}, c.texto)); p = c.inicio + c.texto.length; }
    M.replaceChildren(...n, t.slice(p)); $(r, "#rx-s").textContent = x.resultado;
    const g = Math.max(0, ...x.coincidencias.map((c) => c.grupos.length)), nom = x.coincidencias[0]?.nombres;
    const cab = Array.from({ length: g }, (_, i) => "Grupo " + (i + 1)); if (nom && Object.keys(nom).length === g) Object.keys(nom).forEach((k, i) => { cab[i] = k; });
    if (x.total) tabla($(r, "[data-tabla]"), ["Posición", "Texto", ...cab], x.coincidencias.slice(0, 100).map((c) => [c.inicio, c.texto, ...c.grupos.map((y) => y ?? "(vacío)")]));
    estado(r, x.total ? cuantos(x.total, "coincidencia.", "coincidencias.") : "No hay coincidencias.");
  });
  $$(r, "[data-ej]").forEach((b) => b.addEventListener("click", () => { $(r, "[name=patron]").value = EJ[b.dataset.ej][0]; $(r, "[name=cambio]").value = EJ[b.dataset.ej][1]; va(); }));
}
