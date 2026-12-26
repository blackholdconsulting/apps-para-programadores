/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
export function leerColor(texto) {
  const t = texto.trim().toLowerCase();
  let m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/.exec(t);
  if (m) { const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1]; return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); }
  m = /^rgb\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})\s*\)$/.exec(t);
  if (m) { const c = m.slice(1).map(Number); if (c.every((n) => n < 256)) return c; }
  return null;
}
export const aHex = (c) => "#" + c.map((n) => n.toString(16).padStart(2, "0")).join("").toUpperCase();

/** Fórmulas de luminancia y contraste de WCAG 2. */
export function luminancia(c) {
  const [r, g, b] = c.map((n) => { const s = n / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contraste(a, b) {
  const [x, y] = [luminancia(a), luminancia(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
export function niveles(r) {
  return [["Texto normal", "AA", 4.5], ["Texto grande", "AA", 3], ["Iconos y bordes de controles", "AA", 3], ["Texto normal", "AAA", 7], ["Texto grande", "AAA", 4.5]].map(([uso, nivel, minimo]) => ({ uso, nivel, minimo, pasa: r >= minimo }));
}
/** Acerca el color del texto al negro o al blanco lo justo para llegar al contraste pedido. */
export function sugerir(texto, fondo, minimo = 4.5) {
  if (contraste(texto, fondo) >= minimo) return texto;
  let mejor = null;
  for (const hacia of [0, 255]) for (let k = 1; k <= 200; k++) {
    const c = texto.map((n) => Math.round(n + ((hacia - n) * k) / 200));
    if (contraste(c, fondo) >= minimo) { if (!mejor || k < mejor.k) mejor = { k, c }; break; }
  }
  return mejor?.c ?? null;
}
