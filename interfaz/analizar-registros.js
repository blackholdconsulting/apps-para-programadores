/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
import { $, val, alCambiar, estado, tabla, cuantos, casilla, area, avisos, el, ESTADO, num } from "./base.js";
import { analizar, ocultarIp } from "../nucleo/registros.js";
const l = (ip, h, p, e) => `${ip} - - [26/Dec/2026:${h}:14:07 +0100] "${p} HTTP/1.1" ${e} 1240 "-" "Mozilla/5.0"`;
const EJ = [l("203.0.113.8", "09", "GET /", 200), l("203.0.113.8", "09", "POST /api/pedidos?id=8", 500), l("203.0.113.9", "09", "POST /api/pedidos?id=9", 500), l("198.51.100.4", "10", "GET /.env", 404), l("198.51.100.4", "10", "GET /.git/config", 200), l("203.0.113.20", "10", "GET /imagenes/logo-viejo.png", 404), l("203.0.113.8", "11", "GET /productos", 200)].join("\n");
export const html = `${area("log", "Pega el registro de accesos de Apache o Nginx", EJ, 9)}<label class="arch">O elige el archivo, hasta 50 MB <input type="file"></label>${casilla("ocu", "Ocultar el final de las IP", true)}${ESTADO}<div class="barras" data-estados></div><h2>Señales de ataque</h2><ul class="avisos" data-sen></ul><div class="f2"><div><h2>Errores del servidor (5xx)</h2><div class="tb" data-e5 tabindex="0"></div></div><div><h2>No encontrado y rechazado (4xx)</h2><div class="tb" data-e4 tabindex="0"></div></div><div><h2>Quién más pide</h2><div class="tb" data-ip tabindex="0"></div></div><div><h2>Peticiones por hora</h2><div class="barras" data-horas></div></div></div>`;
export function iniciar(r) {
  let grande = null;
  const va = alCambiar(r, () => {
    const x = analizar(grande ?? val(r, "log")), ip = (i) => (val(r, "ocu") ? ocultarIp(i) : i), T = (s, c, f) => (f.length ? tabla($(r, s), c, f) : $(r, s).replaceChildren("Ninguno."));
    const ruta = (f) => f.map(([p, n]) => [el("code", {}, p.slice(0, 200)), n]);
    const barra = (n, v, m) => el("p", {}, el("span", {}, n), el("meter", { min: 0, max: m, value: v, "aria-label": n }), el("b", {}, num(v)));
    const N = { 2: "correctas", 3: "redirigidas", 4: "con error de quien pide", 5: "con error del servidor" }, g = {}; for (const [e, n] of x.estados) g[e[0]] = (g[e[0]] ?? 0) + n;
    $(r, "[data-estados]").replaceChildren(...Object.entries(g).map(([k, n]) => barra(`${k}xx, ${N[k] ?? "otras"}`, n, x.total)));
    const S = $(r, "[data-sen]"); if (x.señales.length) avisos(S, x.señales.map((s) => ({ nivel: s.servidas ? "grave" : "mejora", titulo: `${s.nombre}: ${cuantos(s.veces, "vez", "veces")}`, arreglo: `Ejemplo: ${s.ejemplo === s.ejemplo.match(/^[\d.:a-f]+$/i)?.[0] ? ip(s.ejemplo) : s.ejemplo}. ${s.servidas ? `El servidor respondió con éxito ${cuantos(s.servidas, "vez", "veces")}. Comprueba qué entregó.` : "Ninguna respuesta con éxito."}` }))); else S.replaceChildren(el("li", {}, "No se ha visto ninguna conocida."));
    T("[data-e5]", ["Petición", "Veces"], ruta(x.errores5)); T("[data-e4]", ["Petición", "Veces"], ruta(x.errores4)); T("[data-ip]", ["IP", "Peticiones"], x.ips.map(([i, n]) => [ip(i), n]));
    const h = x.horas.slice(-24), m = Math.max(1, ...h.map((y) => y[1])); $(r, "[data-horas]").replaceChildren(...h.map(([k, n]) => barra(k.replace(/^(\d+)\/(\w+)\/\d+:(\d+)$/, "$1 $2, $3 h"), n, m)));
    if (!x.total && x.ilegibles) throw new Error("No reconozco el formato. Hace falta el registro de accesos normal de Apache o Nginx");
    estado(r, `${cuantos(x.total, "petición leída", "peticiones leídas")}.${x.ilegibles ? ` ${cuantos(x.ilegibles, "línea no se ha podido leer", "líneas no se han podido leer")}.` : ""}`);
  });
  $(r, "[name=log]").addEventListener("input", () => { grande = null; });
  $(r, "[type=file]").addEventListener("change", async (e) => { const f = e.target.files[0]; if (!f) return; if (f.size > 5e7) return estado(r, "El archivo pasa de 50 MB. Córtalo por días.", true); grande = await f.text(); $(r, "[name=log]").value = grande.slice(0, 20000); va(); });
}
