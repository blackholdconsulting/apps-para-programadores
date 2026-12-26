/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { createHmac, createHash } from "node:crypto";
import { revisarCsp, crearCsp, SERVICIOS } from "../nucleo/csp.js";
import { revisarCabeceras, configurar, RECOMENDADAS, puntuar, PUNTOS } from "../nucleo/cabeceras.js";
import { buscarSecretos, limpiarSecretos } from "../nucleo/secretos.js";
import { revisarCors, codigoCors } from "../nucleo/cors.js";
import { analizar, ocultarIp } from "../nucleo/registros.js";
import { revisarEnv, leerEnv, crearEjemplo } from "../nucleo/entorno.js";
import { huellas, compararHuella, revisarWebhook } from "../nucleo/firmas.js";
const T = (l, n) => l.filter((x) => !n || x.nivel === n).map((x) => x.titulo).join(" | ");

test("csp", () => {
  for (const s of [[], Object.keys(SERVICIOS), ["stripe"]]) assert.equal(T(revisarCsp(crearCsp(s, "api.ejemplo.es"))), "", s.join());
  assert.match(T(revisarCsp("default-src * 'unsafe-inline'"), "grave"), /unsafe-inline.*acepta \*/);
  assert.match(T(revisarCsp("script-src self")), /self va sin comillas/);
  assert.match(T(revisarCsp("scrip-src 'self'")), /no es una directiva.*No limita/);
  assert.match(T(revisarCsp("script-src 'self'; script-src 'none'")), /dos veces/);
  assert.equal(T(revisarCsp("script-src 'nonce-abc' 'strict-dynamic' https: 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'")), "");
  assert.match(T(revisarCsp("Content-Security-Policy: default-src 'none' https://a.es")), /'none' va con otros/);
  assert.throws(() => crearCsp([], "javascript:alert(1)"));
});
test("cabeceras", () => {
  const r = revisarCabeceras("HTTP/2 301\nserver: x\n\nHTTP/2 200\nserver: nginx/1.18\nset-cookie: PHPSESSID=1; path=/\nset-cookie: a=1; Secure; HttpOnly; SameSite=Lax\nset-cookie: b=1; SameSite=None");
  assert.equal(r.estado, 200); assert.equal(r.faltan.length, 5);
  assert.match(T(r.avisos, "grave"), /Strict-Transport.*PHPSESSID.*«b» será rechazada/);
  assert.match(T(r.avisos, "nota"), /nginx\/1\.18/); assert.match(T(r.avisos, "bien"), /«a»/);
  const b = revisarCabeceras(Object.entries(RECOMENDADAS).map((x) => x.join(": ")).join("\n") + "\ncontent-security-policy: " + crearCsp());
  assert.equal(b.faltan.length, 0);
  for (const s of ["nginx", "apache", "express", "wordpress"]) assert.match(configurar(r.faltan, s), /Strict-Transport-Security/);
  assert.throws(() => revisarCabeceras("hola"));
  assert.equal(Object.values(PUNTOS).reduce((a, x) => a + x[1], 0), 100);
  const todo = Object.entries(RECOMENDADAS).map((x) => x.join(": ")).join("\n").replace("frame-ancestors 'self'", crearCsp());
  assert.deepEqual([puntuar(todo).nota, puntuar(todo).total, puntuar(todo, false).nota], ["A+", 100, "F"]);
  assert.deepEqual([puntuar("server: x").nota, puntuar("server: x").total], ["F", 10]);
  assert.equal(puntuar(todo + "\nset-cookie: a=1").total, 90);
});
test("secretos: encuentra claves y no muestra su valor", () => {
  const A = "A".repeat(4) + "b1C2d3E4f5G6h7I8j9K0l1M2n3O4p5Q6"; // Claves inventadas, montadas por partes
  const casos = { "Clave de acceso de AWS": "AK" + "IA" + "ABCDEFGH12345678", "Token de GitHub": "gh" + "p_" + A, "Clave secreta de Stripe": "sk" + "_live_" + A, "Token de Slack": "xo" + "xb-1234567890-abcdef", "Clave de Google": "AI" + "za" + (A + A).slice(0, 35), "Clave de un servicio de IA": "sk" + "-proj-" + A, "Token de npm": "np" + "m_" + A };
  for (const [t, c] of Object.entries(casos)) { const r = buscarSecretos(`uno\nclave = "${c}"`); assert.deepEqual([r.length, r[0]?.tipo, r[0]?.linea], [1, t, 2], t); assert.ok(!JSON.stringify(r).includes(c)); assert.ok(!limpiarSecretos(`x ${c} y`).includes(c)); }
  const f = (t) => buscarSecretos(t).map((x) => x.tipo.split(" ")[0]);
  assert.deepEqual(f("postgres://ana:s3creta9@db/x"), ["Contraseña"]); assert.equal(limpiarSecretos("postgres://ana:s3creta9@db/x"), "postgres://ana:[CLAVE_OCULTA]@db/x");
  assert.deepEqual(f('$db = ["password" => "Gato.Rojo.88"];'), ["Contraseña"]); assert.deepEqual(f("DB_PASSWORD=Gato.Rojo.8812"), ["Contraseña"]);
  for (const x of ["const token = req.headers.authorization", "password: process.env.DB_PASSWORD_1", 'password = "changeme123"', "API_KEY=your_api_key_123", "token = await crearToken()", 'apiKey: "${API_KEY_2}"', "http://localhost:3000/a@b"]) assert.deepEqual(f(x), [], x);
  assert.deepEqual(f("-----BEGIN RSA " + "PRIVATE KEY-----\nabc\n-----END RSA " + "PRIVATE KEY-----"), ["Clave"]);
  const t0 = Date.now(); buscarSecretos("password".repeat(50000)); buscarSecretos("a".repeat(400000)); buscarSecretos("://a:".repeat(60000)); assert.ok(Date.now() - t0 < 3000);
});
test("cors", () => {
  const b = { pagina: "https://web.es/x", destino: "https://api.web.es/v1" }, g = (o) => T(revisarCors({ ...b, ...o }).avisos, "grave");
  assert.equal(revisarCors({ ...b, destino: "https://web.es/api" }).mismo, true);
  assert.match(g({ respuesta: "content-type: a/b" }), /Falta Access-Control-Allow-Origin/);
  assert.equal(g({ respuesta: "access-control-allow-origin: *" }), "");
  assert.match(g({ respuesta: "access-control-allow-origin: *", credenciales: true }), /usa \*.*Falta Access-Control-Allow-Credentials/);
  assert.match(g({ respuesta: "access-control-allow-origin: https://www.web.es" }), /permite «https:\/\/www\.web\.es»/);
  assert.match(g({ respuesta: "access-control-allow-origin: https://web.es\naccess-control-allow-origin: https://web.es" }), /varios orígenes/);
  assert.match(g({ destino: "http://api.web.es", respuesta: "access-control-allow-origin: *" }), /HTTPS/);
  const p = revisarCors({ ...b, metodo: "DELETE", cabeceras: "Authorization: Bearer x\nContent-Type: application/json", previa: "HTTP/1.1 401\naccess-control-allow-origin: https://web.es\naccess-control-allow-headers: *", respuesta: "access-control-allow-origin: https://web.es" });
  assert.equal(p.previa, true); assert.match(T(p.avisos, "grave"), /OPTIONS responde 401.*DELETE no está.*authorization no está/); assert.doesNotMatch(T(p.avisos, "grave"), /content-type/);
  assert.equal(revisarCors({ ...b, metodo: "POST", cabeceras: "Content-Type: text/plain" }).previa, false);
  assert.equal(revisarCors({ ...b, metodo: "POST", cabeceras: "Content-Type, X-Api" }).especiales.length, 2);
  for (const s of ["express", "nginx", "php"]) assert.match(codigoCors(p, s), /https:\/\/web\.es/);
  assert.throws(() => revisarCors({ ...b, pagina: "web.es" }), /página/);
});
test("registros", () => {
  const l = (ip, m, r, e, h = "10") => `${ip} - - [26/Dec/2026:${h}:00:01 +0100] "${m} ${r} HTTP/1.1" ${e} 512 "-" "Mozilla \\"x\\""`;
  const r = analizar([l("1.1.1.1", "GET", "/a?x=1", 500), l("1.1.1.1", "GET", "/a?x=2", 500), l("2.2.2.2", "GET", "/.env", 200), l("2.2.2.2", "GET", "/?id=1%27%20OR%201=1", 404), "basura", "", ...Array(12).fill(l("3.3.3.3", "POST", "/wp-login.php", 200, "11"))].join("\n"));
  assert.deepEqual([r.total, r.ilegibles, r.errores5[0]], [16, 1, ["500 GET /a", 2]]);
  assert.deepEqual(r.señales.map((s) => [s.nombre, s.servidas]), [["Busca archivos con claves o copias", 1], ["Muchos intentos de iniciar sesión", 0], ["Prueba una inyección SQL", 0]]);
  assert.deepEqual(r.horas, [["26/Dec/2026:10", 4], ["26/Dec/2026:11", 12]]); assert.equal(ocultarIp("1.2.3.4"), "1.2.3.0");
});
test("env", () => {
  const r = revisarEnv("A=1\nA=2\nB = x\nC=hola mundo\nVACIA=\nNEXT_PUBLIC_API_SECRET=abc\nNEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk\nmal\nEXTRA=1\nD=changeme", "A=\nFALTA=\nJWT_SECRET=a8f7d6s5a8f7d6s5a8f7");
  const g = T(r.avisos, "grave");
  for (const x of [/A está repetida/, /Falta FALTA/, /NEXT_PUBLIC_API_SECRET parece secreta/, /Línea 8/, /clave real en JWT_SECRET/, /D conserva/]) assert.match(g, x);
  assert.doesNotMatch(g, /PUBLISHABLE/); assert.match(T(r.avisos, "nota"), /EXTRA no está/); assert.ok(!JSON.stringify(r).includes("a8f7d6"));
  const m = leerEnv('K="una\ndos"\nZ=1 # nota\nexport Q=\'a#b\'\nN="sin cerrar\nM=2').vars;
  assert.deepEqual([m.get("K").valor, m.get("Z").valor, m.get("Q").valor, m.get("M").valor], ["una\ndos", "1", "a#b", "2"]); assert.equal(crearEjemplo("A=1\nB=2"), "A=\nB=");
});
test("huellas y webhooks", async () => {
  const h = await huellas("hola"); assert.equal(h[1].sri, "sha384-" + createHash("sha384").update("hola").digest("base64"));
  assert.equal(compararHuella(h, h[0].hex.toUpperCase() + "  archivo.zip").nombre, "SHA-256"); assert.equal(compararHuella(h, "abc"), null);
  const s = (c, k = "clave", e = "hex") => createHmac("sha256", k).update(c).digest(e), j = '{"a":"á/b","n":[1,2]}', w = (o) => revisarWebhook({ formato: "github", clave: "clave", cuerpo: j, ...o });
  assert.equal((await w({ firma: "sha256=" + s(j) })).ok, true); assert.equal((await w({ firma: "X-Hub-Signature-256: sha256=" + s(j) })).ok, true);
  assert.equal((await w({ formato: "shopify", firma: s(j, "clave", "base64") })).ok, true);
  const st = await w({ formato: "stripe", firma: `t=1000,v1=${s("1000." + j)}` }); assert.ok(st.ok && /5 minutos/.test(st.nota));
  for (const [cuerpo, re] of [[JSON.stringify(JSON.parse(j), null, 2), /una sola línea/], [j + "\n", /de más/]]) { const r = await w({ cuerpo, firma: "sha256=" + s(j) }); assert.equal(r.ok, false); assert.match(r.causa, re); }
  for (const [orig, re] of [['{"a": "á/b", "n": [1, 2]}', /tras comas/], ['{"a":"á\\/b","n":[1,2]}', /barras/], ['{"a":"\\u00e1/b","n":[1,2]}', /tildes/], [j + "\n", /perdido/]]) assert.match((await w({ firma: "sha256=" + s(orig) })).causa, re);
  assert.match((await w({ clave: " clave", firma: "sha256=" + s(j) })).causa, /espacios/); assert.match((await w({ clave: '"clave"', firma: "sha256=" + s(j) })).causa, /comillas/);
  assert.equal((await w({ firma: "sha256=" + "0".repeat(64) })).causa, null); await assert.rejects(w({ firma: "sha1=abc" }));
});
