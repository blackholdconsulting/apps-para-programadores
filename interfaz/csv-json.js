/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
import { $, val, alCambiar, bajar, estado, cuantos, copiables, casilla, area, elige, salida, ESTADO } from "./base.js";
import { csvAJson, jsonACsv } from "../nucleo/csv.js";
const EJ = 'referencia;producto;precio;stock\n00125;Silla de roble;1.249,90;12\n00126;"Mesa; extensible";349,50;3';
export const html = `<div class="f3">${elige("modo", "Conversión", { csv: "De CSV a JSON", json: "De JSON a CSV" })}${elige("sep", "Separador", { "": "Detectarlo", ";": "Punto y coma", ",": "Coma", "\t": "Tabulador", "|": "Barra vertical" })}<div>${casilla("coma", "Decimales con coma, a la española", true)}${casilla("conv", "Convertir los números", true)}</div></div>
<div class="f2"><div>${area("ent", "Pega aquí los datos", EJ, 14)}<label class="arch">O elige un archivo <input type="file" accept=".csv,.json,.txt,.tsv"></label></div><div>${salida("cj-s", "Resultado")}</div></div>${ESTADO}<p class="acc"><button type="button" class="b1" data-bajar>Descargar resultado</button></p>`;
export function iniciar(r) {
  copiables(r); let t = "", m = "csv";
  const va = alCambiar(r, () => {
    m = val(r, "modo"); t = ""; $(r, "#cj-s").textContent = "";
    const e = val(r, "ent"), sep = val(r, "sep"), coma = val(r, "coma"); let n;
    if (!e.trim()) return estado(r, "Pega unos datos para convertirlos.");
    if (m === "csv") { const d = csvAJson(e, { separador: sep, coma, convertir: val(r, "conv") }); n = d.length; t = JSON.stringify(d, null, 2); }
    else { let d; try { d = JSON.parse(e); } catch (x) { throw new Error("El JSON no es válido: " + x.message); } n = Array.isArray(d) ? d.length : 1; t = jsonACsv(d, { separador: sep || ";", coma, seguro: true }); }
    $(r, "#cj-s").textContent = t.length > 3e5 ? t.slice(0, 3e5) + "\n… El resto está en la descarga" : t; estado(r, cuantos(n, "registro convertido.", "registros convertidos."));
  });
  $(r, "[type=file]").addEventListener("change", async (e) => { const f = e.target.files[0]; if (!f) return; const b = await f.arrayBuffer(); let x; try { x = new TextDecoder("utf-8", { fatal: true }).decode(b); } catch { x = new TextDecoder("windows-1252").decode(b); } $(r, "[name=ent]").value = x; if (/\.json$/i.test(f.name)) $(r, "[name=modo]").value = "json"; va(); });
  $(r, "[data-bajar]").addEventListener("click", () => bajar(m === "csv" ? "datos.json" : "datos.csv", (m === "csv" ? "" : "\ufeff") + t));
}
