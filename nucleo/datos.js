/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
import { cccAIban, provinciaDeCodigoPostal } from "./validadores.js";

const NOMBRES = ["Lucía", "Martín", "Sofía", "Hugo", "Carmen", "Mateo", "Paula", "Daniel", "Alba", "Pablo", "Noa", "Álvaro", "Elena", "Adrián", "Marta", "Diego", "Irene", "Iván", "Sara", "Xoán", "Nerea", "Jordi", "Ainhoa", "Íñigo"];
const APELLIDOS = ["García", "Fernández", "López", "Martínez", "Sánchez", "Pérez", "Gómez", "Ruiz", "Díaz", "Moreno", "Muñoz", "Álvarez", "Romero", "Navarro", "Torres", "Domínguez", "Vázquez", "Ramos", "Gil", "Castro", "Ortiz", "Iglesias", "Núñez", "Ibáñez"];
const EMPRESAS = ["Talleres", "Distribuciones", "Reformas", "Suministros", "Servicios", "Logística", "Panadería", "Estudio"];
const LETRAS = "TRWAGMYFPDXBNJZSQVHLCKE";

export const CAMPOS = {
  nombre: "Nombre", apellidos: "Apellidos", nif: "NIF", email: "Correo", telefono: "Teléfono", fecha_nacimiento: "Fecha de nacimiento",
  codigo_postal: "Código postal", provincia: "Provincia", iban: "IBAN", empresa: "Empresa", cif: "CIF", matricula: "Matrícula",
};

/** Generador de números con semilla: la misma semilla da siempre los mismos datos. */
function azar(semilla) {
  let h = 2166136261;
  for (const c of String(semilla)) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function dcCuenta(cifras) {
  const pesos = [1, 2, 4, 8, 5, 10, 9, 7, 3, 6];
  const r = 11 - ([...cifras.padStart(10, "0")].reduce((s, c, i) => s + c * pesos[i], 0) % 11);
  return r === 11 ? 0 : r === 10 ? 1 : r;
}

function controlCif(cifras) {
  const suma = [...cifras].reduce((s, c, i) => {
    const n = i % 2 ? Number(c) : c * 2;
    return s + Math.floor(n / 10) + (n % 10);
  }, 0);
  return (10 - (suma % 10)) % 10;
}

const sinTildes = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function generar(cuantos, campos = Object.keys(CAMPOS), semilla = "blackhold") {
  const r = azar(semilla);
  const entre = (a, b) => a + Math.floor(r() * (b - a + 1));
  const uno = (l) => l[Math.floor(r() * l.length)];
  const cifras = (n) => Array.from({ length: n }, () => entre(0, 9)).join("");
  return Array.from({ length: cuantos }, (_, i) => {
    const nombre = uno(NOMBRES), a1 = uno(APELLIDOS), a2 = uno(APELLIDOS);
    const dni = String(entre(90000000, 99999999));
    const cuenta = cifras(10);
    const cp = String(entre(1, 52)).padStart(2, "0") + String(entre(1, 999)).padStart(3, "0");
    const sociedad = String(entre(1, 52)).padStart(2, "0") + cifras(5);
    const fecha = new Date(Date.UTC(entre(1950, 2005), 0, entre(1, 365)));
    const fila = {
      nombre, apellidos: `${a1} ${a2}`, nif: dni + LETRAS[dni % 23],
      email: `${sinTildes(nombre)}.${sinTildes(a1)}${i + 1}@example.com`,
      telefono: "+346" + cifras(8), fecha_nacimiento: fecha.toISOString().slice(0, 10),
      codigo_postal: cp, provincia: provinciaDeCodigoPostal(cp),
      // La entidad 0000 evita que la cuenta apunte a un banco real.
      iban: cccAIban(`00000000${dcCuenta("00000000")}${dcCuenta(cuenta)}${cuenta}`),
      empresa: `${uno(EMPRESAS)} ${a1} de Prueba SL`, cif: `B${sociedad}${controlCif(sociedad)}`,
      matricula: cifras(4) + Array.from({ length: 3 }, () => uno([..."BCDFGHJKLMNPRSTVWXYZ"])).join(""),
    };
    return Object.fromEntries(campos.map((c) => [c, fila[c]]));
  });
}

export function aSql(filas, tabla = "clientes") {
  if (!/^[A-Za-z_]\w*$/.test(tabla)) throw new Error("El nombre de la tabla solo puede llevar letras, números y guiones bajos");
  if (!filas.length) return "";
  const cols = Object.keys(filas[0]);
  const v = (x) => (x == null ? "NULL" : `'${String(x).replaceAll("'", "''")}'`);
  return `INSERT INTO ${tabla} (${cols.join(", ")}) VALUES\n` + filas.map((f) => `  (${cols.map((c) => v(f[c])).join(", ")})`).join(",\n") + ";";
}
