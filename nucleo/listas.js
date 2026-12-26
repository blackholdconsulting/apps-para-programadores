/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
import * as v from "./validadores.js";

export const TIPOS = {
  nif: ["NIF, DNI o NIE", v.validarNif], cif: ["CIF", v.validarCif], iban: ["IBAN", v.validarIban], nss: ["Seguridad Social", v.validarNss],
  cups: ["CUPS", v.validarCups], catastro: ["Referencia catastral", v.validarReferenciaCatastral], matricula: ["Matrícula", v.validarMatricula],
  telefono: ["Teléfono", (x) => v.normalizarTelefono(x) !== null],
};

const limpiar = (x, tipo) => (tipo === "telefono" ? v.normalizarTelefono(x)?.e164 : null) ?? x.toUpperCase().replace(/[\s./-]/g, "");

/** Revisa un valor por línea. Con tipo "auto" busca el primer formato en el que encaja. */
export function revisar(texto, tipo = "auto") {
  const vistos = new Map();
  return texto.split(/\r?\n/).map((l, i) => ({ linea: i + 1, valor: l.trim().replace(/^"|"$/g, "") })).filter((x) => x.valor).map((x) => {
    const t = tipo === "auto" ? Object.keys(TIPOS).find((k) => TIPOS[k][1](x.valor)) : tipo;
    const valido = Boolean(t && TIPOS[t][1](x.valor));
    const limpio = limpiar(x.valor, valido ? t : null);
    const repite = vistos.get(limpio) ?? null;
    if (!repite) vistos.set(limpio, x.linea);
    return { ...x, tipo: valido ? TIPOS[t][0] : "", valido, limpio, repite };
  });
}
