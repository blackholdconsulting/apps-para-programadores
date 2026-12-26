/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
export const $ = (r, s) => r.querySelector(s);
export const $$ = (r, s) => [...r.querySelectorAll(s)];
export function el(t, at = {}, ...hijos) {
  const e = document.createElement(t);
  for (const [k, v] of Object.entries(at)) if (k in e && k !== "list") e[k] = v; else e.setAttribute(k, v);
  e.append(...hijos.filter((x) => x !== null && x !== undefined));
  return e;
}
export const val = (r, n) => { const e = $(r, `[name="${n}"]`); return e.type === "checkbox" ? e.checked : e.value; };
export const marcados = (r, n) => $$(r, `[name="${n}"]:checked`).map((x) => x.value);
export function estado(r, texto, mal = false) { const e = $(r, "[data-estado]"); e.textContent = texto; e.classList.toggle("mal", mal); }
/** Vuelve a calcular al escribir, y muestra el error en pantalla en vez de romper la app. */
export function alCambiar(r, fn) {
  let t;
  const va = async () => { try { await fn(); } catch (e) { estado(r, e.message + ".", true); } };
  r.addEventListener("input", () => { clearTimeout(t); t = setTimeout(va, 180); });
  va();
  return va;
}
export function avisos(donde, lista) {
  const N = { grave: "Corregir", mejora: "Mejorar", nota: "Nota", bien: "Bien" };
  donde.replaceChildren(...lista.map((a) => el("li", { className: "n-" + a.nivel }, el("span", { className: "chapa" }, N[a.nivel]), el("div", {}, el("strong", {}, a.titulo), a.arreglo ? el("p", {}, a.arreglo) : null))));
}
export function tabla(donde, cab, filas) {
  donde.replaceChildren(el("table", {}, el("thead", {}, el("tr", {}, ...cab.map((c) => el("th", { scope: "col" }, c)))), el("tbody", {}, ...filas.map((f) => el("tr", {}, ...f.map((c) => el("td", {}, c instanceof Node ? c : String(c ?? ""))))))));
}
export function bajar(nombre, texto, tipo = "text/plain") {
  const u = URL.createObjectURL(new Blob([texto], { type: tipo + ";charset=utf-8" })), a = el("a", { href: u, download: nombre });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
}
export function copiables(r) {
  for (const b of $$(r, "[data-copia]")) {
    const l = b.textContent;
    b.addEventListener("click", async () => {
      const o = $(r, b.dataset.copia), t = "value" in o ? o.value : o.textContent;
      try { await navigator.clipboard.writeText(t); b.textContent = "Copiado"; } catch { b.textContent = "No se pudo copiar"; }
      setTimeout(() => { b.textContent = l; }, 2000);
    });
  }
}
export const num = (n) => n.toLocaleString("es-ES", { useGrouping: "always" });
export const cuantos = (n, uno, varios) => `${num(n)} ${n === 1 ? uno : varios}`;
export const salida = (id, titulo, extra = "") => `<div class="cab"><h2>${titulo}</h2>${extra}<button type="button" class="b2" data-copia="#${id}">Copiar</button></div><pre id="${id}" tabindex="0"></pre>`;
const esc = (t) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const area = (n, t, v = "", filas = 8) => `<label>${t}<textarea name="${n}" rows="${filas}" spellcheck="false" autocapitalize="off" autocomplete="off">\n${esc(v)}</textarea></label>`;
export const campo = (n, t, v = "", mas = "") => `<label>${t}<input name="${n}" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" value="${esc(v)}" ${mas}></label>`;
export const elige = (n, t, ops) => `<label>${t}<select name="${n}">${Object.entries(ops).map(([k, x]) => `<option value="${k}">${x}</option>`).join("")}</select></label>`;
export const casilla = (n, t, on = false, v = "1") => `<label class="ck"><input type="checkbox" name="${n}" value="${v}"${on ? " checked" : ""}> <span>${t}</span></label>`;
export const ESTADO = '<p class="estado" data-estado role="status"></p>';
