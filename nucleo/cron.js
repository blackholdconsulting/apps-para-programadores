/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const EN = { mes: ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"], semana: ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] };
const ATAJOS = { "@yearly": "0 0 1 1 *", "@annually": "0 0 1 1 *", "@monthly": "0 0 1 * *", "@weekly": "0 0 * * 0", "@daily": "0 0 * * *", "@midnight": "0 0 * * *", "@hourly": "0 * * * *" };
const CAMPOS = [["minuto", 0, 59], ["hora", 0, 23], ["dia", 1, 31], ["mes", 1, 12], ["semana", 0, 7]];
const ROTULO = { minuto: "minuto", hora: "hora", dia: "día del mes", mes: "mes", semana: "día de la semana" };

function leerCampo(txt, [campo, min, max]) {
  const falla = (m) => { throw new Error(`En «${ROTULO[campo]}», ${m}`); };
  const num = (x) => {
    const i = EN[campo]?.indexOf(x.toUpperCase()) ?? -1;
    if (i >= 0) return i + min;
    if (!/^\d+$/.test(x)) falla(`no se entiende «${x}»`);
    const n = Number(x);
    if (n < min || n > max) falla(`${n} está fuera del rango de ${min} a ${max}`);
    return n;
  };
  const valores = new Set();
  for (const parte of txt.split(",")) {
    const m = /^(\*|[^-/]+)(?:-([^-/]+))?(?:\/(\d+))?$/.exec(parte);
    if (!m || (m[1] === "*" && m[2])) falla(`no se entiende «${parte}»`);
    const paso = m[3] === undefined ? 1 : Number(m[3]);
    if (!paso) falla("el salto no puede ser 0");
    const a = m[1] === "*" ? min : num(m[1]);
    const b = m[1] === "*" ? (campo === "semana" ? 6 : max) : m[2] ? num(m[2]) : m[3] ? max : a;
    if (b < a) falla(`el intervalo «${parte}» va al revés`);
    for (let n = a; n <= b; n += paso) valores.add(campo === "semana" ? n % 7 : n);
  }
  return { txt, todo: txt.startsWith("*"), v: [...valores].sort((x, y) => x - y) };
}

export function leerCron(expresion) {
  const e = expresion.trim();
  if (e.toLowerCase() === "@reboot") throw new Error("@reboot se ejecuta al arrancar el equipo, no a una hora");
  if (e.startsWith("@") && !ATAJOS[e.toLowerCase()]) throw new Error(`No existe el atajo «${e}»`);
  const partes = (ATAJOS[e.toLowerCase()] ?? e).split(/\s+/);
  if (partes.length !== 5) throw new Error(`Hacen falta 5 campos y hay ${e ? partes.length : 0}: minuto, hora, día del mes, mes y día de la semana`);
  return Object.fromEntries(CAMPOS.map((c, i) => [c[0], leerCampo(partes[i], c)]));
}

const lista = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} y ${a.at(-1)}`);
const dos = (n) => String(n).padStart(2, "0");
const salto = (c) => /^\*\/(\d+)$/.exec(c.txt)?.[1];

export function explicar(expresion) {
  const c = leerCron(expresion);
  const todos = (x, n) => x.v.length === n;
  let hora;
  if (c.minuto.v.length * c.hora.v.length <= 6) {
    const h = c.hora.v.flatMap((x) => c.minuto.v.map((m) => `${dos(x)}:${dos(m)}`));
    hora = `${h[0].startsWith("01") ? "A la" : "A las"} ${lista(h)}`;
  } else {
    const m = todos(c.minuto, 60) ? "Cada minuto" : salto(c.minuto) && 60 % salto(c.minuto) === 0 ? `Cada ${salto(c.minuto)} minutos` : c.minuto.v.length === 1 ? (c.minuto.v[0] ? `En el minuto ${c.minuto.v[0]}` : "En punto") : `En los minutos ${lista(c.minuto.v)}`;
    const seguidas = c.hora.v.length > 2 && c.hora.v.at(-1) - c.hora.v[0] === c.hora.v.length - 1;
    const h = todos(c.hora, 24) ? (c.minuto.v.length === 1 ? "de cada hora" : "") : salto(c.hora) && 24 % salto(c.hora) === 0 ? `cada ${salto(c.hora)} horas` : seguidas ? `desde las ${dos(c.hora.v[0])}:00 hasta las ${dos(c.hora.v.at(-1))}:59` : `en las horas ${lista(c.hora.v)}`;
    hora = `${m}${h && !h.startsWith("de cada") ? "," : ""} ${h}`.trim();
    if (hora === "En punto de cada hora") hora = "Cada hora, en punto";
  }
  const dm = todos(c.dia, 31) ? "" : c.dia.v.length === 1 ? `el día ${c.dia.v[0]}` : `los días ${lista(c.dia.v)}`;
  const s = c.semana.v, corrido = s.length > 2 && s.at(-1) - s[0] === s.length - 1;
  const ds = todos(c.semana, 7) ? "" : corrido ? `de ${DIAS[s[0]]} a ${DIAS[s.at(-1)]}` : `los ${lista([...s].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((d) => DIAS[d] + (d === 0 || d === 6 ? "s" : "")))}`;
  const mes = todos(c.mes, 12) ? "" : `en ${lista(c.mes.v.map((m) => MESES[m - 1]))}`;
  const mesDia = dm && !mes ? `${dm} de cada mes` : dm;
  let dia = [mesDia, ds].filter(Boolean).join(c.dia.todo || c.semana.todo ? " y solo si cae " : " y también ");
  if (dm && ds && (c.dia.todo || c.semana.todo)) dia = `${mesDia}, solo si coincide con ${ds.replace(/^los |^de /, "")}`;
  if (!dia && !mes) dia = "todos los días";
  return `${[hora, dia, mes].filter(Boolean).join(", ")}.`;
}

/** Próximas ejecuciones en la hora local del equipo. */
export function proximas(expresion, cuantas = 5, desde = new Date()) {
  const c = leerCron(expresion), salida = [];
  const tiene = (x, n) => x.v.includes(n);
  for (let i = 0; i < 366 * 9 && salida.length < cuantas; i++) {
    const d = new Date(desde.getFullYear(), desde.getMonth(), desde.getDate() + i);
    if (!tiene(c.mes, d.getMonth() + 1)) continue;
    const a = tiene(c.dia, d.getDate()), b = tiene(c.semana, d.getDay());
    // Regla de cron: si se limitan los dos días, basta con que coincida uno.
    if (!(c.dia.todo || c.semana.todo ? a && b : a || b)) continue;
    for (const h of c.hora.v) for (const m of c.minuto.v) {
      const f = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m);
      if (f > desde && f.getHours() === h && salida.length < cuantas) salida.push(f);
    }
  }
  return salida;
}
