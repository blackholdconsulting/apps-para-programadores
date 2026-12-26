/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
import { readFileSync, readdirSync } from "node:fs";
const faltan = ["nucleo/", "interfaz/", "pruebas/", "dist/"].flatMap((c) => readdirSync(c).filter((n) => /\.(m?js|html)$/.test(n)).map((n) => c + n)).filter((a) => !readFileSync(a, "utf8").slice(0, 400).includes("(c) 2026 BlackHold Consulting"));
if (faltan.length) { console.error("Falta el aviso de autoría en: " + faltan.join(", ")); process.exit(1); }
console.log("Todos los archivos conservan el aviso de autoría");
