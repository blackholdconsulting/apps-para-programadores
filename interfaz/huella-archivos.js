/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
import { $, val, alCambiar, estado, el, tabla, copiables, area, campo, salida, ESTADO } from "./base.js";
import { huellas, compararHuella } from "../nucleo/firmas.js";
export const html = `<div class="f2"><div><label class="arch">Elige un archivo, hasta 200 MB <input type="file"></label>${area("tex", "O escribe un texto", "console.log('hola');", 5)}</div><div>${campo("esp", "Huella que debería tener", "", 'class="mono" placeholder="Pégala para compararla"')}${campo("dir", "Dirección pública del script, para el código de integridad", "https://cdn.ejemplo.es/app.js", 'class="mono"')}</div></div>${ESTADO}<div class="tb" data-tabla tabindex="0"></div>${salida("ha-s", "Etiqueta con integridad")}`;
export function iniciar(r) {
  copiables(r); let b = null, nom = "";
  const va = alCambiar(r, async () => {
    if (!globalThis.crypto?.subtle) throw new Error("Abre la página con HTTPS para poder calcular huellas");
    const h = await huellas(b ?? val(r, "tex")), e = val(r, "esp").trim();
    tabla($(r, "[data-tabla]"), ["Tipo", "Huella"], h.map((x) => [x.nombre.replace("-", "\u2011"), el("code", {}, x.hex)]));
    const d = val(r, "dir").replace(/[<>"]/g, ""); $(r, "#ha-s").textContent = /\.css(\?|$)/.test(d) ? `<link rel="stylesheet" href="${d}" integrity="${h[1].sri}" crossorigin="anonymous">` : `<script src="${d}" integrity="${h[1].sri}" crossorigin="anonymous"></` + `script>`;
    const c = e && compararHuella(h, e); estado(r, e ? (c ? `Coincide: es la huella ${c.nombre} esperada.` : "No coincide. El contenido no es el esperado o la huella es de otro tipo.") : `Calculadas para ${b ? nom : "el texto"}.`, Boolean(e && !c));
  });
  $(r, "[type=file]").addEventListener("change", async (e) => { const f = e.target.files[0]; if (f && f.size > 2e8) return estado(r, "El archivo pasa de 200 MB.", true); b = f ? await f.arrayBuffer() : null; nom = f?.name ?? ""; va(); });
  $(r, "[name=tex]").addEventListener("input", () => { b = null; $(r, "[type=file]").value = ""; });
}
