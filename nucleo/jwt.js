/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
const NOMBRES = { iss: "Emisor", sub: "Sujeto", aud: "Destinatario", exp: "Caduca", nbf: "Válido desde", iat: "Emitido", jti: "Identificador", scope: "Permisos", azp: "Aplicación autorizada" };

function parte(t, cual) {
  if (!/^[\w-]+$/.test(t)) throw new Error(`La ${cual} tiene caracteres que no son de base64url`);
  try {
    const bin = atob(t.replaceAll("-", "+").replaceAll("_", "/"));
    const x = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
    if (!x || typeof x !== "object" || Array.isArray(x)) throw 0;
    return x;
  } catch {
    throw new Error(`La ${cual} no contiene un JSON válido`);
  }
}

/** Lee un JWT. No comprueba la firma: eso lo tiene que hacer tu servidor con la clave. */
export function leerJwt(texto, ahora = Date.now()) {
  const t = texto.trim().replace(/^Bearer\s+/i, ""), p = t.split(".");
  if (p.length === 5) throw new Error("Es un token cifrado (JWE) y no se puede leer sin la clave");
  if (p.length !== 3) throw new Error(`Un JWT firmado tiene 3 partes separadas por puntos y aquí hay ${t ? p.length : 0}`);
  const cabecera = parte(p[0], "cabecera"), datos = parte(p[1], "carga"), avisos = [];
  const fecha = (k) => (typeof datos[k] === "number" ? datos[k] * 1000 : null);
  if (String(cabecera.alg).toLowerCase() === "none" || !p[2]) avisos.push("No lleva firma. Cualquiera puede cambiar su contenido: tu servidor debe rechazarlo.");
  for (const k of ["exp", "nbf", "iat"]) {
    if (k in datos && typeof datos[k] !== "number") avisos.push(`«${k}» debería ser un número de segundos.`);
    else if (fecha(k) > 1e14) avisos.push(`«${k}» parece estar en milisegundos. El estándar usa segundos.`);
  }
  if (!("exp" in datos)) avisos.push("No tiene fecha de caducidad.");
  const sensibles = Object.keys(datos).filter((k) => /pass|contrase|secret|clave|tarjeta|card/i.test(k));
  if (sensibles.length) avisos.push(`Parece llevar datos secretos (${sensibles.join(", ")}). La carga no va cifrada: la puede leer cualquiera que tenga el token.`);
  const estado = fecha("exp") !== null && fecha("exp") <= ahora ? "caducado" : fecha("nbf") > ahora ? "todavía no válido" : "vigente";
  return { cabecera, datos, avisos, estado, campos: Object.entries(datos).map(([k, v]) => ({ clave: k, nombre: NOMBRES[k] ?? "", valor: v, fecha: ["exp", "nbf", "iat"].includes(k) ? fecha(k) : null })) };
}
