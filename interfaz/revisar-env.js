/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
import { $, val, alCambiar, estado, avisos, copiables, area, salida, cuantos, ESTADO } from "./base.js";
import { revisarEnv, crearEjemplo } from "../nucleo/entorno.js";
export const html = `<div class="f2">${area("env", "Tu .env", "DATABASE_URL=postgres://localhost/tienda\nPUERTO = 3000\nNOMBRE=Mi tienda\nNEXT_PUBLIC_API_SECRET=valor-inventado\nPUERTO=8080", 11)}${area("eje", "Tu .env.example, si lo tienes", "DATABASE_URL=\nPUERTO=\nNOMBRE=\nCORREO_ENVIO=", 11)}</div>${ESTADO}<ul class="avisos" data-avisos></ul>${salida("re-s", "Un .env.example sin valores")}`;
export function iniciar(r) {
  copiables(r);
  alCambiar(r, () => {
    const x = revisarEnv(val(r, "env"), val(r, "eje")); avisos($(r, "[data-avisos]"), x.avisos); $(r, "#re-s").textContent = crearEjemplo(val(r, "env")); const g = x.avisos.filter((a) => a.nivel === "grave").length;
    estado(r, !x.total ? "Pega un .env para revisarlo." : `${cuantos(x.total, "variable", "variables")}. ${g ? cuantos(g, "problema que corregir.", "problemas que corregir.") : "Sin problemas graves."}`, g > 0);
  });
}
