/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
import { $, $$, val, alCambiar, estado, el, campo, ESTADO } from "./base.js";
import { explicar, proximas } from "../nucleo/cron.js";
const EJ = { "0 9 * * 1-5": "Laborables a las 9", "*/15 * * * *": "Cada 15 minutos", "0 3 * * 0": "Domingos de madrugada", "0 8 1 * *": "Día 1 de cada mes", "0 0 1 1,4,7,10 *": "Cada trimestre" };
export const html = `${campo("cron", "Expresión cron", "0 9 * * 1-5", 'class="grande"')}<p class="ley"><span>minuto</span><span>hora</span><span>día</span><span>mes</span><span>día de la semana</span></p>
<p class="frase" data-frase role="status"></p>${ESTADO}<div class="f2"><div><h2>Próximas ejecuciones</h2><ol data-prox></ol></div><div><h2>Empieza por un ejemplo</h2><div class="ejs">${Object.entries(EJ).map(([k, t]) => `<button type="button" data-ej="${k}"><code>${k}</code> ${t}</button>`).join("")}</div></div></div>`;
export function iniciar(r) {
  const va = alCambiar(r, () => {
    $(r, "[data-frase]").textContent = ""; $(r, "[data-prox]").replaceChildren(); const e = val(r, "cron");
    $(r, "[data-frase]").textContent = explicar(e); const p = proximas(e, 6);
    $(r, "[data-prox]").replaceChildren(...p.map((d) => el("li", {}, d.toLocaleString("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }))));
    estado(r, p.length ? `Horas en ${Intl.DateTimeFormat().resolvedOptions().timeZone}, la zona de este equipo. Tu servidor puede usar otra.` : "Esa fecha no existe: no se ejecutará nunca.", !p.length);
  });
  $$(r, "[data-ej]").forEach((b) => b.addEventListener("click", () => { $(r, "[name=cron]").value = b.dataset.ej; va(); }));
}
