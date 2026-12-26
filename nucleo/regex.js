/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
/** Busca todas las coincidencias. Se ejecuta en un proceso aparte para poder cortarla si se eterniza. */
export function buscar(patron, marcas, texto, reemplazo = null, tope = 1000) {
  const re = new RegExp(patron, marcas.includes("g") ? marcas : marcas + "g");
  const coincidencias = [];
  let total = 0;
  for (const m of texto.matchAll(re)) {
    total++;
    if (coincidencias.length < tope) coincidencias.push({ inicio: m.index, texto: m[0], grupos: m.slice(1).map((g) => g ?? null), nombres: m.groups ? { ...m.groups } : null });
    if (!marcas.includes("g")) break;
  }
  return { total, coincidencias, resultado: reemplazo === null ? null : texto.replace(new RegExp(patron, marcas), reemplazo) };
}
