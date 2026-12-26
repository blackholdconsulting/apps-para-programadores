/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
/** Lee un CSV con comillas, saltos de línea dentro de celdas y separador detectado. */
export function leerCsv(texto, separador) {
  const t = texto.replace(/^\ufeff/, "");
  const sep = separador || detectarSeparador(t);
  const filas = [];
  let fila = [], celda = "", dentro = false, cerrada = false;
  const cerrarCelda = () => { fila.push(celda); celda = ""; cerrada = false; };
  const cerrarFila = () => { cerrarCelda(); if (fila.length > 1 || fila[0] !== "") filas.push(fila); fila = []; };
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (dentro) {
      if (c !== '"') celda += c;
      else if (t[i + 1] === '"') { celda += '"'; i++; }
      else { dentro = false; cerrada = true; }
    } else if (c === '"' && celda === "" && !cerrada) dentro = true;
    else if (c === sep) cerrarCelda();
    else if (c === "\n" || c === "\r") { if (c === "\r" && t[i + 1] === "\n") i++; cerrarFila(); }
    else celda += c;
  }
  if (dentro) throw new Error("Hay unas comillas sin cerrar");
  if (celda !== "" || fila.length) cerrarFila();
  return filas;
}

export function detectarSeparador(t) {
  const cuenta = { ";": 0, ",": 0, "\t": 0, "|": 0 };
  let dentro = false;
  for (const c of t) {
    if (c === '"') dentro = !dentro;
    else if (!dentro && c === "\n") break;
    else if (!dentro && c in cuenta) cuenta[c]++;
  }
  const [sep, n] = Object.entries(cuenta).sort((a, b) => b[1] - a[1])[0];
  return n ? sep : ";";
}

/** Convierte en número solo lo que no pierde información: 007 y los números de más de 15 cifras siguen siendo texto. */
function valor(x, coma) {
  const t = x.trim();
  if (/^(true|false)$/i.test(t)) return t.toLowerCase() === "true";
  const n = coma && /^-?(\d{1,3}(\.\d{3})+|\d+)(,\d+)?$/.test(t) ? t.replaceAll(".", "").replace(",", ".") : t;
  if (/^-?(0|[1-9]\d*)(\.\d+)?$/.test(n) && n.replace(/\D/g, "").length <= 15) return Number(n);
  return x;
}

export function csvAJson(texto, { separador, convertir = true, coma = true } = {}) {
  const [cab, ...filas] = leerCsv(texto, separador);
  if (!cab) return [];
  const usados = new Map();
  const nombres = cab.map((c, i) => {
    const base = c.trim() || `columna_${i + 1}`, n = (usados.get(base) ?? 0) + 1;
    usados.set(base, n);
    return n > 1 ? `${base}_${n}` : base;
  });
  return filas.map((f, i) => {
    if (f.length > nombres.length) throw new Error(`El registro ${i + 1} tiene ${f.length} celdas y la cabecera ${nombres.length}`);
    return Object.fromEntries(nombres.map((n, k) => [n, convertir ? valor(f[k] ?? "", coma) : f[k] ?? ""]));
  });
}

export function jsonACsv(datos, { separador = ";", coma = true, seguro = false } = {}) {
  const lista = Array.isArray(datos) ? datos : [datos];
  if (!lista.every((x) => x && typeof x === "object" && !Array.isArray(x))) throw new Error("Hace falta una lista de objetos, por ejemplo [{\"nombre\": \"Ana\"}]");
  const cols = [...new Set(lista.flatMap(Object.keys))];
  const celda = (x) => {
    let t = x == null ? "" : typeof x === "object" ? JSON.stringify(x) : String(x);
    if (typeof x === "number" && coma) t = t.replace(".", ",");
    // Excel ejecuta como fórmula lo que empieza por estos signos.
    if (seguro && typeof x === "string" && /^[=+\-@\t\r]/.test(t)) t = "'" + t;
    return /["\r\n]/.test(t) || t.includes(separador) ? `"${t.replaceAll('"', '""')}"` : t;
  };
  return [cols.map(celda), ...lista.map((f) => cols.map((c) => celda(Object.hasOwn(f, c) ? f[c] : null)))].map((f) => f.join(separador)).join("\r\n");
}
