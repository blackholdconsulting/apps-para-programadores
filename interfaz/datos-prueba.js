/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
import { $, marcados, val, alCambiar, bajar, tabla, estado, cuantos, copiables, casilla, campo, elige, salida, ESTADO } from "./base.js";
import { generar, aSql, CAMPOS } from "../nucleo/datos.js";
import { jsonACsv } from "../nucleo/csv.js";
const INI = ["nombre", "apellidos", "nif", "email", "telefono", "iban"];
export const html = `<fieldset><legend>Qué datos necesitas</legend><div class="cks">${Object.entries(CAMPOS).map(([k, t]) => casilla("campo", t, INI.includes(k), k)).join("")}</div></fieldset>
<div class="f4">${campo("cuantos", "Filas (hasta 10.000)", "20", 'inputmode="numeric"')}${elige("formato", "Formato", { json: "JSON", csv: "CSV para Excel", sql: "SQL" })}${campo("tabla", "Tabla para SQL", "clientes")}${campo("semilla", "Semilla", "prueba1")}</div>
<p class="acc"><button type="button" class="b1" data-bajar>Descargar</button><button type="button" class="b2" data-otra>Generar otros</button></p>${ESTADO}<div class="tb" data-tabla tabindex="0"></div>${salida("dp-s", "Resultado")}`;
export function iniciar(r) {
  copiables(r); let texto = "", f = "json";
  const va = alCambiar(r, () => {
    const n = Number(val(r, "cuantos")), c = marcados(r, "campo"); f = val(r, "formato");
    if (!Number.isInteger(n) || n < 1 || n > 10000) throw new Error("Escribe un número de filas entre 1 y 10.000");
    if (!c.length) throw new Error("Marca al menos un dato");
    const d = generar(n, c, val(r, "semilla"));
    texto = f === "json" ? JSON.stringify(d, null, 2) : f === "csv" ? jsonACsv(d) : aSql(d, val(r, "tabla"));
    tabla($(r, "[data-tabla]"), c.map((k) => CAMPOS[k]), d.slice(0, 5).map((x) => Object.values(x)));
    $(r, "#dp-s").textContent = texto; estado(r, `${cuantos(n, "fila generada", "filas generadas")}. Arriba ves las primeras.`.replace("Arriba ves", "La tabla muestra"));
  });
  $(r, "[data-otra]").addEventListener("click", () => { $(r, "[name=semilla]").value = "prueba" + Math.floor(Math.random() * 1e6); va(); });
  $(r, "[data-bajar]").addEventListener("click", () => bajar(`datos-de-prueba.${f}`, (f === "csv" ? "\ufeff" : "") + texto));
}
