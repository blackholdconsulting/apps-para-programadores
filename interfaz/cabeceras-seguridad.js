/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
import { $, val, alCambiar, estado, avisos, el, tabla, copiables, area, elige, salida, ESTADO } from "./base.js";
import { revisarCabeceras, configurar, puntuar } from "../nucleo/cabeceras.js";
const EJ = "HTTP/2 200\ncontent-type: text/html; charset=UTF-8\nserver: nginx/1.18.0\nx-content-type-options: nosniff\nset-cookie: sesion=abc; Path=/; Secure";
export const html = `<form class="url" data-url hidden><label>Dirección de la web<input name="web" type="text" inputmode="url" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="tuempresa.es"></label><button type="submit" class="b1">Analizar</button></form>
<details class="pega" data-pega open><summary>Pegar las cabeceras a mano</summary>${area("cab", "Cabeceras de la respuesta", EJ, 7)}<label class="ck"><input type="checkbox" name="https" checked> <span>La página usa HTTPS</span></label></details>${ESTADO}
<div class="informe" data-informe hidden><div class="nota" data-nota></div><div><h2 data-tit></h2><p data-sub></p><div class="barras" data-barras></div></div></div>
<ul class="avisos" data-avisos></ul><div data-cfg hidden>${elige("srv", "Dónde lo vas a poner", { nginx: "Nginx", apache: "Apache (.htaccess)", wordpress: "WordPress", express: "Node con Express" })}${salida("cs-s", "Código para añadir lo que falta")}</div><details class="pega" data-todas hidden><summary>Ver todas las cabeceras recibidas</summary><pre data-crudo tabindex="0"></pre></details>`;
export function iniciar(r) {
  copiables(r); const api = r.dataset.api; let dato = null;
  const ver = () => {
    const { texto, https, web, pasos } = dato, x = revisarCabeceras(texto), p = puntuar(texto, https);
    const L = p.nota[0];
    $(r, "[data-informe]").hidden = false; $(r, "[data-nota]").textContent = p.nota; $(r, "[data-nota]").className = "nota l-" + L.toLowerCase();
    $(r, "[data-tit]").textContent = web.replace(/^https?:\/\//, "").replace(/\/$/, "") || "Resultado"; $(r, "[data-sub]").textContent = `${p.total} de 100 puntos.${https ? "" : " Sin HTTPS, la nota es siempre F."}${pasos > 1 ? ` Se han seguido ${pasos - 1} redirecciones.`.replace("Se han seguido 1 redirecciones", "Se ha seguido 1 redirección") : ""}${x.estado >= 400 ? ` Ojo: la web respondió ${x.estado}, así que la nota es de su página de error o de bloqueo.` : ""}`;
    $(r, "[data-barras]").replaceChildren(...p.partes.map((b) => el("p", {}, el("span", {}, b.nombre), el("meter", { min: 0, max: b.max, value: b.puntos, "aria-label": b.nombre }), el("b", {}, `${b.puntos}/${b.max}`))));
    avisos($(r, "[data-avisos]"), [...(https ? [] : [{ nivel: "grave", titulo: "La página se sirve sin HTTPS", arreglo: "Instala un certificado y redirige todo a https://. Es lo primero que hay que arreglar." }]), ...x.avisos]);
    $(r, "[data-cfg]").hidden = !x.faltan.length; $(r, "#cs-s").textContent = configurar(x.faltan, val(r, "srv"));
    $(r, "[data-todas]").hidden = !web; $(r, "[data-crudo]").textContent = texto;
  };
  const limpia = () => { $(r, "[data-informe]").hidden = $(r, "[data-cfg]").hidden = $(r, "[data-todas]").hidden = true; $(r, "[data-avisos]").replaceChildren(); };
  const mano = () => { limpia(); dato = { texto: val(r, "cab"), https: val(r, "https"), web: "", pasos: 1 }; ver(); estado(r, "Revisado a partir de lo que has pegado."); };
  if (!api) alCambiar(r, mano);
  else {
    $(r, "[data-url]").hidden = false; $(r, "[data-pega]").open = false;
    let t; const prueba = () => { clearTimeout(t); t = setTimeout(() => { try { mano(); } catch (e) { estado(r, e.message + ".", true); } }, 200); };
    $(r, "[data-pega]").addEventListener("input", prueba);
    $(r, "[name=srv]").addEventListener("change", () => dato && ver());
    const q = new URLSearchParams(location.search).get("web"); if (q) $(r, "[name=web]").value = q.slice(0, 200);
    const f = $(r, "[data-url]"), b = $(f, "button");
    f.addEventListener("submit", async (e) => {
      e.preventDefault(); const w = val(r, "web").trim(); if (!w) return estado(r, "Escribe la dirección de una web.", true);
      limpia(); b.disabled = true; estado(r, "Analizando…");
      try {
        const x = await fetch(api, { method: "POST", headers: { "content-type": "application/json" }, credentials: "omit", body: JSON.stringify({ web: w }) }), j = await x.json().catch(() => null);
        if (!x.ok || !j?.texto) throw new Error(j?.message || "No se pudo analizar la web. Prueba otra vez en un minuto");
        dato = { texto: j.texto, https: j.https, web: j.final, pasos: j.pasos }; ver(); estado(r, "Análisis terminado.");
      } catch (x) { estado(r, x.message.replace(/\.?$/, "."), true); } finally { b.disabled = false; }
    });
    if (q) f.requestSubmit();
  }
}
