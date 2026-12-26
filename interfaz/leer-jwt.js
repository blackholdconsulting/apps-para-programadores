/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
import { $, val, alCambiar, estado, avisos, tabla, copiables, area, salida, ESTADO } from "./base.js";
import { leerJwt } from "../nucleo/jwt.js";
const EJ = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3VhcmlvLTQyIiwibmFtZSI6IkRhdG9zIGRlIGVqZW1wbG8iLCJpYXQiOjE3NjcyMjU2MDAsImV4cCI6MTc2NzIyOTIwMH0.firma-de-ejemplo";
export const html = `${area("jwt", "Pega el token", EJ, 5)}${ESTADO}<ul class="avisos" data-avisos></ul><div class="tb" data-tabla tabindex="0"></div><div class="f2"><div>${salida("jw-c", "Cabecera")}</div><div>${salida("jw-d", "Contenido")}</div></div>`;
export function iniciar(r) {
  copiables(r);
  alCambiar(r, () => {
    for (const s of ["#jw-c", "#jw-d"]) $(r, s).textContent = ""; $(r, "[data-avisos]").replaceChildren(); $(r, "[data-tabla]").replaceChildren();
    if (!val(r, "jwt").trim()) return estado(r, "Pega un token para leerlo.");
    const j = leerJwt(val(r, "jwt"));
    $(r, "#jw-c").textContent = JSON.stringify(j.cabecera, null, 2); $(r, "#jw-d").textContent = JSON.stringify(j.datos, null, 2);
    avisos($(r, "[data-avisos]"), j.avisos.map((t) => ({ nivel: "mejora", titulo: t })));
    tabla($(r, "[data-tabla]"), ["Campo", "Qué es", "Valor"], j.campos.map((c) => [c.clave, c.nombre, c.fecha !== null && Math.abs(c.fecha) < 8.64e15 ? new Date(c.fecha).toLocaleString("es-ES") : typeof c.valor === "object" ? JSON.stringify(c.valor) : c.valor]));
    estado(r, `Por fechas, el token está ${j.estado}. La firma no se comprueba aquí.`, j.estado !== "vigente");
  });
}
