/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
import { $, val, alCambiar, estado, el, cuantos, casilla, area, ESTADO } from "./base.js";
import { comparar } from "../nucleo/comparar.js";
export const html = `<div class="f2">${area("a", "Versión anterior", "servidor: api.ejemplo.es\npuerto: 8080\nreintentos: 3\ntiempo_espera: 30", 9)}${area("b", "Versión nueva", "servidor: api.ejemplo.es\npuerto: 443\nreintentos: 3\ntiempo_espera: 30\nhttps: true", 9)}</div><div class="cks">${casilla("esp", "Ignorar espacios")}${casilla("may", "Ignorar mayúsculas")}${casilla("solo", "Ver solo los cambios")}</div>${ESTADO}<div class="dif" data-dif tabindex="0"></div>`;
export function iniciar(r) {
  alCambiar(r, () => {
    const D = $(r, "[data-dif]"); D.replaceChildren();
    const x = comparar(val(r, "a"), val(r, "b"), { espacios: val(r, "esp"), mayusculas: val(r, "may") }), f = val(r, "solo") ? x.filas.filter((y) => y.op !== "=") : x.filas;
    D.replaceChildren(...f.slice(0, 5000).map((y) => el("div", { className: { "=": "", "-": "quita", "+": "pone" }[y.op] }, el("span", {}, String(y.a ?? "")), el("span", {}, String(y.b ?? "")), el("span", {}, y.op === "=" ? "" : y.op === "-" ? "−" : "+"), el("code", {}, ...(y.partes ? y.partes.map(([c, t]) => (c ? el("mark", {}, t) : t)) : [y.texto])))));
    estado(r, x.quitadas + x.anadidas ? `${cuantos(x.quitadas, "línea quitada", "líneas quitadas")} y ${cuantos(x.anadidas, "añadida", "añadidas")}.${f.length > 5000 ? " Se muestran las primeras 5.000." : ""}` : "Los dos textos son iguales.");
  });
}
