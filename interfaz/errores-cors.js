/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
import { $, val, alCambiar, estado, avisos, copiables, area, campo, casilla, elige, salida, ESTADO } from "./base.js";
import { revisarCors, codigoCors } from "../nucleo/cors.js";
export const html = `<div class="f2">${campo("pag", "Dirección de tu página", "https://www.tienda.es")}${campo("des", "Dirección de la API", "https://api.tienda.es/pedidos")}</div>
<div class="f2"><div>${elige("met", "Método", { GET: "GET", POST: "POST", PUT: "PUT", PATCH: "PATCH", DELETE: "DELETE" })}${casilla("cred", "Envía cookies o credenciales", true)}</div>${area("env", "Cabeceras que envías", "Authorization: Bearer …\nContent-Type: application/json", 3)}</div>
<div class="f2">${area("pre", "Respuesta a OPTIONS, si la hay", "HTTP/1.1 204\naccess-control-allow-origin: https://www.tienda.es\naccess-control-allow-credentials: true\naccess-control-allow-headers: content-type", 6)}${area("res", "Respuesta de la API", "HTTP/1.1 200\ncontent-type: application/json\naccess-control-allow-origin: *", 6)}</div>${ESTADO}<ul class="avisos" data-avisos></ul><div data-cfg>${elige("srv", "Tu servidor", { express: "Node con Express", php: "PHP", nginx: "Nginx" })}${salida("ec-s", "Configuración que lo arregla")}</div>`;
export function iniciar(r) {
  copiables(r);
  alCambiar(r, () => {
    $(r, "[data-avisos]").replaceChildren(); $(r, "[data-cfg]").hidden = true;
    const x = revisarCors({ pagina: val(r, "pag"), destino: val(r, "des"), metodo: val(r, "met"), credenciales: val(r, "cred"), cabeceras: val(r, "env"), respuesta: val(r, "res"), previa: val(r, "pre") });
    avisos($(r, "[data-avisos]"), x.avisos); const g = x.avisos.filter((a) => a.nivel === "grave").length;
    $(r, "[data-cfg]").hidden = x.mismo; if (!x.mismo) $(r, "#ec-s").textContent = codigoCors(x, val(r, "srv"));
    estado(r, x.mismo ? "No es un problema de CORS." : g ? `${g === 1 ? "Hay 1 motivo" : `Hay ${g} motivos`} para que el navegador lo bloquee.` : "Con estos datos, el navegador no debería bloquearlo.", g > 0);
  });
}
