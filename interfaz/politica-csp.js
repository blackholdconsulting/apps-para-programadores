/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
import { $, val, marcados, alCambiar, estado, avisos, copiables, area, campo, casilla, salida, ESTADO } from "./base.js";
import { revisarCsp, crearCsp, SERVICIOS } from "../nucleo/csp.js";
export const html = `<h2>Revisa la que ya tienes</h2>${area("csp", "Valor de Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline' https:; style-src self", 4)}${ESTADO}<ul class="avisos" data-avisos></ul>
<hr><h2>O crea una nueva</h2><fieldset><legend>Qué usa tu web</legend><div class="cks">${Object.entries(SERVICIOS).map(([k, x]) => casilla("serv", x[0], k === "fuentes", k)).join("")}</div></fieldset>${campo("dom", "API a las que llama tu JavaScript", "", 'placeholder="api.tuempresa.es, datos.otra.es"')}${salida("cp-s", "Tu política, en modo de prueba")}<p class="estado" data-crea></p>`;
export function iniciar(r) {
  copiables(r);
  alCambiar(r, () => {
    const a = revisarCsp(val(r, "csp")); avisos($(r, "[data-avisos]"), a); const g = a.filter((x) => x.nivel === "grave").length;
    estado(r, a.length ? (g ? `Hay ${g} ${g === 1 ? "punto" : "puntos"} que corregir.` : "No hay fallos graves, pero se puede afinar.") : "No se han encontrado puntos débiles conocidos.", g > 0);
    try { $(r, "#cp-s").textContent = "Content-Security-Policy-Report-Only: " + crearCsp(marcados(r, "serv"), val(r, "dom")); $(r, "[data-crea]").textContent = "Así solo avisa en la consola. Cuando no salgan errores de cosas tuyas, quita «-Report-Only»."; }
    catch (e) { $(r, "#cp-s").textContent = ""; $(r, "[data-crea]").textContent = e.message + "."; }
  });
}
