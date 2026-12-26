/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
import { $, $$, val, alCambiar, el, estado, campo, ESTADO } from "./base.js";
import { leerColor, aHex, contraste, niveles, sugerir } from "../nucleo/contraste.js";
const c = (n, t, v) => `<div class="color">${campo(n, t, v, 'class="mono"')}<input type="color" value="${v}" data-de="${n}" aria-label="Elegir ${t.toLowerCase()}"></div>`;
export const html = `<div class="f2"><div>${c("texto", "Color del texto", "#7A8CB8")}${c("fondo", "Color del fondo", "#FFFFFF")}<p class="acc"><button type="button" class="b2" data-cambia>Intercambiar</button></p>${ESTADO}</div><div class="muestra" data-muestra><p class="ratio" data-ratio></p><p class="gr">Texto grande de ejemplo</p><p>Así se lee un párrafo normal con estos dos colores en una pantalla.</p></div></div><ul class="avisos" data-niveles></ul><p class="acc" data-sug></p>`;
export function iniciar(r) {
  const va = alCambiar(r, () => {
    const t = leerColor(val(r, "texto")), f = leerColor(val(r, "fondo"));
    if (!t || !f) throw new Error("Escribe los colores como #1D4ED8 o rgb(29, 78, 216)");
    for (const p of $$(r, "[data-de]")) p.value = aHex(p.dataset.de === "texto" ? t : f).toLowerCase();
    const x = contraste(t, f), m = $(r, "[data-muestra]"); m.style.color = aHex(t); m.style.backgroundColor = aHex(f);
    $(r, "[data-ratio]").textContent = (Math.floor(x * 100) / 100).toLocaleString("es-ES") + " a 1";
    $(r, "[data-niveles]").replaceChildren(...niveles(x).map((n) => el("li", { className: n.pasa ? "n-bien" : "n-grave" }, el("span", { className: "chapa" }, n.pasa ? "Cumple" : "No cumple"), el("div", {}, el("strong", {}, `${n.uso}, nivel ${n.nivel}`), el("p", {}, `Pide al menos ${String(n.minimo).replace(".", ",")} a 1.`)))));
    const s = sugerir(t, f), S = $(r, "[data-sug]"); S.replaceChildren();
    if (x < 4.5 && s) S.append(el("button", { type: "button", className: "b1", onclick: () => { $(r, "[name=texto]").value = aHex(s); va(); } }, `Usar ${aHex(s)}, el tono más cercano que cumple`));
    estado(r, x >= 4.5 ? "Se lee bien en cualquier tamaño." : x >= 3 ? "Solo vale para texto grande." : "Es difícil de leer.", x < 4.5);
  });
  for (const p of $$(r, "[data-de]")) p.addEventListener("input", () => { $(r, `[name=${p.dataset.de}]`).value = p.value.toUpperCase(); });
  $(r, "[data-cambia]").addEventListener("click", () => { const a = $(r, "[name=texto]"), b = $(r, "[name=fondo]"); [a.value, b.value] = [b.value, a.value]; va(); });
}
