/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
const TOPE = 25e6;

/** Subsecuencia común más larga. Devuelve operaciones: "=" igual, "-" quitado, "+" añadido. */
export function diferencias(a, b, igual = (x, y) => x === y) {
  let ini = 0, fa = a.length, fb = b.length;
  while (ini < fa && ini < fb && igual(a[ini], b[ini])) ini++;
  while (fa > ini && fb > ini && igual(a[fa - 1], b[fb - 1])) { fa--; fb--; }
  const n = fa - ini, m = fb - ini, w = m + 1;
  if (n * m > TOPE) throw new Error("Los textos son muy distintos y muy largos. Compáralos por partes.");
  const t = new Uint16Array((n + 1) * w);
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) {
    t[i * w + j] = igual(a[ini + i], b[ini + j]) ? t[(i + 1) * w + j + 1] + 1 : Math.max(t[(i + 1) * w + j], t[i * w + j + 1]);
  }
  const ops = [];
  for (let k = 0; k < ini; k++) ops.push(["=", a[k], b[k]]);
  let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && igual(a[ini + i], b[ini + j])) ops.push(["=", a[ini + i++], b[ini + j++]]);
    else if (i < n && (j >= m || t[(i + 1) * w + j] >= t[i * w + j + 1])) ops.push(["-", a[ini + i++], null]);
    else ops.push(["+", null, b[ini + j++]]);
  }
  for (let k = fa; k < a.length; k++) ops.push(["=", a[k], b[fb + k - fa]]);
  return ops;
}

const palabras = (l) => l.match(/[\p{L}\p{N}_]+|\s+|[^\p{L}\p{N}_\s]/gu) ?? [];

export function comparar(antes, despues, { espacios = false, mayusculas = false } = {}) {
  const lineas = (t) => (t === "" ? [] : t.replace(/\r\n?/g, "\n").split("\n"));
  const norma = (l) => { let x = l; if (espacios) x = x.trim().replace(/\s+/g, " "); if (mayusculas) x = x.toLowerCase(); return x; };
  const ops = diferencias(lineas(antes), lineas(despues), (x, y) => x === y || norma(x) === norma(y));
  const filas = [];
  let na = 0, nb = 0;
  for (let k = 0; k < ops.length;) {
    if (ops[k][0] === "=") { filas.push({ op: "=", a: ++na, b: ++nb, texto: ops[k][2] }); k++; continue; }
    const q = [], p = [];
    while (k < ops.length && ops[k][0] !== "=") { (ops[k][0] === "-" ? q : p).push(ops[k][1] ?? ops[k][2] ?? ""); k++; }
    // Si una línea sustituye a otra parecida, se marca qué palabras cambian.
    const det = q.map((x, i) => {
      if (p[i] === undefined || x.length + p[i].length > 2000) return null;
      const d = diferencias(palabras(x), palabras(p[i]));
      const comun = d.filter((o) => o[0] === "=" && o[1].trim()).length;
      return comun * 2 >= Math.max(1, d.filter((o) => (o[1] ?? o[2]).trim()).length - comun) * 0.8 && comun ? d : null;
    });
    q.forEach((x, i) => filas.push({ op: "-", a: ++na, b: null, texto: x, partes: det[i]?.filter((o) => o[0] !== "+").map((o) => [o[0] === "-", o[1]]) ?? null }));
    p.forEach((x, i) => filas.push({ op: "+", a: null, b: ++nb, texto: x, partes: det[i]?.filter((o) => o[0] !== "-").map((o) => [o[0] === "+", o[2]]) ?? null }));
  }
  return { filas, quitadas: filas.filter((f) => f.op === "-").length, anadidas: filas.filter((f) => f.op === "+").length };
}
