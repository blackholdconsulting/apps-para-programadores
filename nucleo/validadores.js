/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
/** Valida un DNI, un NIE o un NIF especial (K, L, M). */
export function validarNif(valor) {
  const nif = String(valor ?? "").toUpperCase().replace(/[\s.-]/g, "");
  const partes = /^([XYZKLM]?)(\d{7,8})([A-Z])$/.exec(nif);
  if (!partes || nif.length !== 9) return false;
  const [, prefijo, cifras, letra] = partes;
  const inicio = { X: "0", Y: "1", Z: "2" }[prefijo] ?? "";
  return "TRWAGMYFPDXBNJZSQVHLCKE"[Number(inicio + cifras) % 23] === letra;
}

/** Valida el NIF de una empresa o entidad, el antiguo CIF. */
export function validarCif(valor) {
  const cif = String(valor ?? "").toUpperCase().replace(/[\s.-]/g, "");
  if (!/^[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J]$/.test(cif)) return false;
  let suma = 0;
  for (let i = 1; i <= 7; i++) {
    const n = Number(cif[i]);
    suma += i % 2 ? Math.floor((n * 2) / 10) + ((n * 2) % 10) : n;
  }
  const cifra = (10 - (suma % 10)) % 10;
  const letra = "JABCDEFGHI"[cifra];
  if ("ABEH".includes(cif[0])) return cif[8] === String(cifra);
  if ("NPQRSW".includes(cif[0])) return cif[8] === letra;
  return cif[8] === String(cifra) || cif[8] === letra;
}

/** Valida un IBAN de cualquier país. En los españoles exige además 24 caracteres. */
export function validarIban(valor) {
  const iban = String(valor ?? "").toUpperCase().replace(/[\s-]/g, "");
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) return false;
  if (iban.startsWith("ES") && !/^ES\d{22}$/.test(iban)) return false;
  let resto = 0;
  for (const c of iban.slice(4) + iban.slice(0, 4)) {
    // A vale 10, B vale 11… Se calcula por partes: el número entero no cabe en un Number.
    const n = parseInt(c, 36);
    resto = (resto * (n > 9 ? 100 : 10) + n) % 97;
  }
  return resto === 1;
}

/** Convierte una cuenta española de 20 cifras (CCC) en su IBAN. Devuelve null si no es válida. */
export function cccAIban(valor) {
  const ccc = String(valor ?? "").replace(/[\s-]/g, "");
  if (!/^\d{20}$/.test(ccc)) return null;
  const control = (cifras) => {
    const pesos = [1, 2, 4, 8, 5, 10, 9, 7, 3, 6];
    const n = 11 - ([...cifras].reduce((s, c, i) => s + Number(c) * pesos[i], 0) % 11);
    return n === 10 ? "1" : n === 11 ? "0" : String(n);
  };
  if (control("00" + ccc.slice(0, 8)) + control(ccc.slice(10)) !== ccc.slice(8, 10)) return null;
  let resto = 0;
  for (const c of ccc + "142800") resto = (resto * 10 + Number(c)) % 97; // ES00
  return "ES" + String(98 - resto).padStart(2, "0") + ccc;
}

/** Valida un número de la Seguridad Social de persona: 12 cifras. */
export function validarNss(valor) {
  const nss = String(valor ?? "").replace(/[\s/-]/g, "");
  if (!/^\d{12}$/.test(nss)) return false;
  const provincia = Number(nss.slice(0, 2));
  const numero = Number(nss.slice(2, 10));
  // Si el número es menor de diez millones, su primer cero no cuenta.
  const base = numero < 10000000 ? provincia * 10000000 + numero : provincia * 100000000 + numero;
  return base % 97 === Number(nss.slice(10));
}

/** Valida un CUPS de luz o gas, con o sin los dos caracteres finales. */
export function validarCups(valor) {
  const cups = String(valor ?? "").toUpperCase().replace(/[\s-]/g, "");
  if (!/^ES\d{16}[A-Z]{2}(\d[A-Z])?$/.test(cups)) return false;
  let resto = 0;
  for (const c of cups.slice(2, 18)) resto = (resto * 10 + Number(c)) % 529; // 16 cifras no caben en un Number
  const letras = "TRWAGMYFPDXBNJZSQVHLCKE";
  return cups.slice(18, 20) === letras[Math.floor(resto / 23)] + letras[resto % 23];
}

/** Valida una referencia catastral de 20 caracteres. */
export function validarReferenciaCatastral(valor) {
  const ref = String(valor ?? "").toUpperCase().normalize("NFC").replace(/[\s-]/g, "");
  if (!/^[0-9A-ZÑ]{18}[A-Z]{2}$/.test(ref)) return false;
  const letras = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ";
  const pesos = [13, 15, 12, 5, 4, 17, 9, 21, 3, 7, 1];
  const control = (texto) => {
    const suma = [...texto].reduce((s, c, i) => s + pesos[i] * (/\d/.test(c) ? Number(c) : letras.indexOf(c) + 1), 0);
    return "MQWERTYUIOPASDFGHJKLBZX"[suma % 23];
  };
  const cargo = ref.slice(14, 18);
  return control(ref.slice(0, 7) + cargo) + control(ref.slice(7, 14) + cargo) === ref.slice(18);
}

/** Comprueba el formato de una matrícula española ordinaria actual: 1234 BCD. */
export function validarMatricula(valor) {
  const matricula = String(valor ?? "").toUpperCase().replace(/[\s-]/g, "");
  return /^\d{4}[BCDFGHJKLMNPRSTVWXYZ]{3}$/.test(matricula);
}

const PROVINCIAS = [
  "Araba/Álava", "Albacete", "Alicante/Alacant", "Almería", "Ávila", "Badajoz", "Illes Balears",
  "Barcelona", "Burgos", "Cáceres", "Cádiz", "Castellón/Castelló", "Ciudad Real", "Córdoba",
  "A Coruña", "Cuenca", "Girona", "Granada", "Guadalajara", "Gipuzkoa", "Huelva", "Huesca", "Jaén",
  "León", "Lleida", "La Rioja", "Lugo", "Madrid", "Málaga", "Murcia", "Navarra", "Ourense",
  "Asturias", "Palencia", "Las Palmas", "Pontevedra", "Salamanca", "Santa Cruz de Tenerife",
  "Cantabria", "Segovia", "Sevilla", "Soria", "Tarragona", "Teruel", "Toledo", "Valencia/València",
  "Valladolid", "Bizkaia", "Zamora", "Zaragoza", "Ceuta", "Melilla",
];

/** Devuelve la provincia de un código postal español, o null si no existe. */
export function provinciaDeCodigoPostal(valor) {
  const cp = String(valor ?? "").trim();
  if (!/^\d{5}$/.test(cp)) return null;
  return PROVINCIAS[Number(cp.slice(0, 2)) - 1] ?? null;
}

/** Normaliza un teléfono español. Devuelve { e164, tipo } o null. */
export function normalizarTelefono(valor) {
  const cifras = String(valor ?? "").replace(/[\s().-]/g, "").replace(/^(\+34|0034)/, "");
  if (!/^[6-9]\d{8}$/.test(cifras)) return null;
  const movil = /^(6|7[1-9])/.test(cifras);
  const especial = /^(70|80|90)/.test(cifras);
  return { e164: "+34" + cifras, tipo: movil ? "movil" : especial ? "especial" : "fijo" };
}

/** Pasa un importe escrito a la española ("1.234,56 €") a céntimos. Devuelve null si es ambiguo o no es válido. */
export function importeACentimos(texto) {
  const limpio = String(texto ?? "").replace(/[\s€]/g, "").replace("−", "-");
  const partes = /^(-?)(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?$/.exec(limpio);
  if (!partes) return null;
  const centimos = Number(partes[2].replaceAll(".", "")) * 100 + Number((partes[3] ?? "").padEnd(2, "0"));
  return partes[1] && centimos ? -centimos : centimos;
}

/** Escribe unos céntimos como importe español: 123456 pasa a "1.234,56 €". */
export function centimosAImporte(centimos) {
  const n = Math.abs(centimos);
  const euros = String(Math.floor(n / 100)).replace(/\B(?=(\d{3})+$)/g, ".");
  return `${centimos < 0 ? "-" : ""}${euros},${String(n % 100).padStart(2, "0")}\u00a0€`;
}

