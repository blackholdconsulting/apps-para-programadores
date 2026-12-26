/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
import { $, val, alCambiar, bajar, tabla, estado, cuantos, copiables, casilla, area, elige, ESTADO, num } from "./base.js";
import { revisar, TIPOS } from "../nucleo/listas.js";
import { jsonACsv } from "../nucleo/csv.js";
const EJ = "12345678Z\n12.345.678-Z\nX1234567L\n12345678A\nA58818501\nES91 2100 0418 4502 0005 1332\nES91 2100 0418 4502 0005 1333\n644 925 436";
export const html = `<div class="f2"><div>${area("lista", "Pega la columna, un dato por línea", EJ, 14)}</div><div>${elige("tipo", "Qué tipo de dato es", { auto: "Detectarlo en cada línea", ...Object.fromEntries(Object.entries(TIPOS).map(([k, x]) => [k, x[0]])) })}<div class="cifras" data-cifras></div>${casilla("fallos", "Mostrar solo los que hay que revisar")}<p class="acc"><button type="button" class="b1" data-bajar>Descargar resultado</button></p></div></div>${ESTADO}<div class="tb" data-tabla tabindex="0"></div>`;
export function iniciar(r) {
  copiables(r); let d = [];
  alCambiar(r, () => {
    d = revisar(val(r, "lista"), val(r, "tipo"));
    const mal = d.filter((x) => !x.valido).length, rep = d.filter((x) => x.repite).length;
    $(r, "[data-cifras]").innerHTML = [[d.length - mal, "correctos"], [mal, "incorrectos"], [rep, "repetidos"]].map(([n, t]) => `<p><b>${num(n)}</b> ${t}</p>`).join("");
    const v = val(r, "fallos") ? d.filter((x) => !x.valido || x.repite) : d;
    tabla($(r, "[data-tabla]"), ["Línea", "Dato", "Tipo", "Resultado"], v.slice(0, 300).map((x) => [x.linea, x.valor.slice(0, 80), x.tipo, (x.valido ? "Correcto" : "No es correcto") + (x.repite ? `, repite la línea ${x.repite}` : "")]));
    estado(r, d.length ? (v.length > 300 ? `Se muestran 300 de ${num(v.length)}. La descarga los incluye todos.` : cuantos(d.length, "dato revisado.", "datos revisados.")) : "Pega una lista para revisarla.");
  });
  $(r, "[data-bajar]").addEventListener("click", () => bajar("lista-revisada.csv", "\ufeff" + jsonACsv(d.map((x) => ({ linea: x.linea, dato: x.valor, dato_limpio: x.limpio, tipo: x.tipo, correcto: x.valido ? "sí" : "no", repite_linea: x.repite })), { seguro: true })));
}
