/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
process.env.TZ = "Europe/Madrid";
import test from "node:test";
import assert from "node:assert/strict";
import * as v from "../nucleo/validadores.js";
import { generar, aSql, CAMPOS } from "../nucleo/datos.js";
import { leerCsv, csvAJson, jsonACsv } from "../nucleo/csv.js";
import { revisar } from "../nucleo/listas.js";
import { explicar, proximas, leerCron } from "../nucleo/cron.js";
import { leerJwt } from "../nucleo/jwt.js";
import { buscar } from "../nucleo/regex.js";
import { comparar, diferencias } from "../nucleo/comparar.js";
import { contraste, leerColor, aHex, niveles, sugerir } from "../nucleo/contraste.js";

test("datos: todos los identificadores pasan su validador y la semilla se repite", () => {
  const d = generar(2000, undefined, "x");
  for (const f of d) {
    assert.ok(v.validarNif(f.nif) && v.validarCif(f.cif) && v.validarIban(f.iban) && v.validarMatricula(f.matricula) && v.normalizarTelefono(f.telefono) && f.provincia, JSON.stringify(f));
    assert.match(f.iban, /^ES\d\d0000/);
    assert.match(f.email, /^[a-z.]+\d+@example\.com$/);
  }
  assert.deepEqual(generar(5, undefined, "x"), d.slice(0, 5));
  assert.notDeepEqual(generar(5, undefined, "y"), d.slice(0, 5));
  assert.deepEqual(Object.keys(generar(1, ["nif", "iban"])[0]), ["nif", "iban"]);
  assert.equal(Object.keys(d[0]).length, Object.keys(CAMPOS).length);
  assert.equal(aSql([{ a: "O'Neill", b: null }], "t"), "INSERT INTO t (a, b) VALUES\n  ('O''Neill', NULL);");
  assert.throws(() => aSql([{ a: 1 }], "t; DROP"));
});
test("csv: comillas, saltos, ceros, decimales y vuelta", () => {
  assert.deepEqual(leerCsv('\ufeffa;b\r\n"x;1";"di ""hola""\nya"\r\n\r\n'), [["a", "b"], ["x;1", 'di "hola"\nya']]);
  assert.deepEqual(csvAJson("cp;precio;ok;n\n01001;1.234,5;true;12345678901234567"), [{ cp: "01001", precio: 1234.5, ok: true, n: "12345678901234567" }]);
  assert.deepEqual(csvAJson("a,b\n1.5,2", { coma: false }), [{ a: 1.5, b: 2 }]);
  assert.deepEqual(csvAJson("a;a;\n1;2;3"), [{ a: 1, a_2: 2, columna_3: 3 }]);
  assert.throws(() => leerCsv('a\n"b'), /comillas/);
  assert.throws(() => csvAJson("a\n1;2", { separador: ";" }), /registro 1/);
  assert.equal(jsonACsv([{ a: 1.5, b: "x;y" }, { c: { z: 1 } }]), 'a;b;c\r\n1,5;"x;y";\r\n;;"{""z"":1}"');
  assert.equal(jsonACsv([{ a: "=1+1" }], { seguro: true }), "a\r\n'=1+1");
  const f = generar(50); assert.deepEqual(csvAJson(jsonACsv(f), { convertir: false }), f);
  assert.throws(() => jsonACsv([1]));
});
test("listas: tipo automático, repetidos y limpieza", () => {
  const r = revisar("12345678Z\n12.345.678-z\n\nA58818501\nES91 2100 0418 4502 0005 1332\nnada\n644 925 436");
  assert.deepEqual(r.map((x) => [x.linea, x.tipo, x.valido, x.repite]), [[1, "NIF, DNI o NIE", true, null], [2, "NIF, DNI o NIE", true, 1], [4, "CIF", true, null], [5, "IBAN", true, null], [6, "", false, null], [7, "Teléfono", true, null]]);
  assert.equal(r[5].limpio, "+34644925436");
  assert.equal(revisar("12345678Z", "cif")[0].valido, false);
});
test("cron: explicación", () => {
  const c = {
    "0 9 * * 1-5": "A las 09:00, de lunes a viernes.", "*/15 * * * *": "Cada 15 minutos, todos los días.", "0 * * * *": "Cada hora, en punto, todos los días.",
    "30 1 1 * *": "A la 01:30, el día 1 de cada mes.", "* * * * *": "Cada minuto, todos los días.", "@daily": "A las 00:00, todos los días.", "0 8,20 * * *": "A las 08:00 y 20:00, todos los días.",
    "0 0 1,15 * 5": "A las 00:00, los días 1 y 15 de cada mes y también los viernes.", "0 0 25 12 *": "A las 00:00, el día 25, en diciembre.", "*/10 9-17 * * SAT,SUN": "Cada 10 minutos, desde las 09:00 hasta las 17:59, los sábados y domingos.",
    "5 */2 * * *": "En el minuto 5, cada 2 horas, todos los días.", "0 9 * * 7": "A las 09:00, los domingos.",
  };
  for (const [k, t] of Object.entries(c)) assert.equal(explicar(k), t, k);
  for (const x of ["", "* * * *", "60 * * * *", "5-1 * * * *", "*/0 * * * *", "a * * * *", "* * 0 * *", "@reboot", "@x", "1- * * * *", "*-5 * * * *"]) assert.throws(() => leerCron(x), Error, x);
});
test("cron: próximas ejecuciones", () => {
  const l = (e, n, d) => proximas(e, n, new Date(d)).map((x) => new Date(x - x.getTimezoneOffset() * 6e4).toISOString().slice(0, 16));
  assert.deepEqual(l("0 9 * * 1-5", 3, "2026-12-26T12:00"), ["2026-12-28T09:00", "2026-12-29T09:00", "2026-12-30T09:00"]);
  assert.deepEqual(l("0 0 13 * 5", 3, "2026-12-26T12:00"), ["2027-01-01T00:00", "2027-01-08T00:00", "2027-01-13T00:00"]);
  assert.deepEqual(l("0 0 29 2 *", 2, "2026-12-26T12:00"), ["2028-02-29T00:00", "2032-02-29T00:00"]);
  assert.deepEqual(l("30 2 * * *", 2, "2027-03-27T12:00"), ["2027-03-29T02:30", "2027-03-30T02:30"]); // El 28 no existen las 2:30
  assert.deepEqual(l("0 0 31 2 *", 1, "2026-01-01T00:00"), []);
});
test("jwt", () => {
  const b = (o) => Buffer.from(JSON.stringify(o)).toString("base64url"), t = (h, p, f = "x") => `${b(h)}.${b(p)}.${f}`, ahora = 1.8e12;
  const r = leerJwt("Bearer " + t({ alg: "HS256" }, { sub: "Íñigo €", exp: 1800000001 }), ahora);
  assert.equal(r.datos.sub, "Íñigo €"); assert.equal(r.estado, "vigente"); assert.deepEqual(r.avisos, []);
  assert.equal(leerJwt(t({ alg: "RS256" }, { exp: 1800000000 }), ahora).estado, "caducado");
  assert.equal(leerJwt(t({ alg: "RS256" }, { nbf: 1900000000 }), ahora).estado, "todavía no válido");
  assert.equal(leerJwt(t({ alg: "none" }, { exp: 1.8e12, password: "a" }, ""), ahora).avisos.length, 3);
  for (const x of ["", "a.b", "a.b.c.d.e", "@@.b.c", `${b([1])}.${b({})}.x`]) assert.throws(() => leerJwt(x));
});
test("regex", () => {
  const r = buscar("(?<d>\\d{2})/(\\d{2})", "g", "01/02 y 03/04", "$2-$1");
  assert.equal(r.total, 2); assert.deepEqual(r.coincidencias[1], { inicio: 8, texto: "03/04", grupos: ["03", "04"], nombres: { d: "03" } }); assert.equal(r.resultado, "02-01 y 04-03");
  assert.equal(buscar("a", "", "aaa", "b").resultado, "baa"); assert.equal(buscar("a", "", "aaa").total, 1); assert.equal(buscar("", "g", "ab").total, 3);
  assert.throws(() => buscar("(", "g", ""));
});
test("comparar", () => {
  const r = comparar("a\nprecio 10 euros\nc", "a\nprecio 12 euros\nc\nd");
  assert.deepEqual([r.quitadas, r.anadidas], [2 - 1, 2]);
  assert.deepEqual(r.filas.find((f) => f.op === "+").partes.filter((p) => p[0]), [[true, "12"]]);
  assert.equal(comparar("A  b", "a b", { espacios: true, mayusculas: true }).anadidas, 0);
  assert.equal(comparar("a\r\nb", "a\nb").anadidas, 0);
  assert.equal(comparar("", "x").quitadas, 0);
  for (let k = 0; k < 500; k++) { // Aplicar las diferencias siempre reconstruye los dos textos
    const g = () => Array.from({ length: Math.random() * 12 | 0 }, () => "abc"[Math.random() * 3 | 0]), a = g(), b = g(), d = diferencias(a, b);
    assert.deepEqual(d.filter((o) => o[0] !== "+").map((o) => o[1]), a); assert.deepEqual(d.filter((o) => o[0] !== "-").map((o) => o[2]), b);
  }
});
test("contraste", () => {
  assert.equal(contraste([0, 0, 0], [255, 255, 255]), 21);
  assert.equal(contraste(leerColor("#767676"), leerColor("fff")).toFixed(2), "4.54");
  assert.deepEqual(leerColor("rgb(1, 2, 3)"), [1, 2, 3]); assert.equal(leerColor("rgb(300,0,0)"), null); assert.equal(leerColor("#12"), null); assert.equal(aHex([255, 0, 10]), "#FF000A");
  assert.equal(niveles(4.5).filter((n) => n.pasa).length, 4);
  for (let k = 0; k < 500; k++) { const c = () => [0, 0, 0].map(() => Math.random() * 256 | 0), f = c(), s = sugerir(c(), f); assert.ok(s && contraste(s, f) >= 4.5); }
});
