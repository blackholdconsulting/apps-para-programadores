/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
const LINEA = /^(\S+) \S+ (.*?) \[([^\]]+)\] "((?:[^"\\]|\\.)*)" (\d{3}) (\d+|-)(?: "((?:[^"\\]|\\.)*)" "((?:[^"\\]|\\.)*)")?/;
const SEÑALES = [
  ["Busca archivos con claves o copias", /\/\.(env|git|aws|ssh|svn)\b|\/(wp-config\.php\.|[^/]*\.(sql|bak|old)(\.gz)?$)/i],
  ["Intenta salir de la carpeta", /(\.\.(\/|\\|%2f|%5c)|%2e%2e)/i],
  ["Prueba una inyección SQL", /(union(\s|%20|\+)+(all(\s|%20|\+)+)?select|information_schema|sleep\(\d|('|%27)(\s|%20|\+)*or(\s|%20|\+)+\S+=)/i],
  ["Prueba a insertar un script", /(<|%3c)script|onerror(=|%3d)|javascript(:|%3a)/i],
  ["Busca paneles de administración", /\/(phpmyadmin|pma|adminer|manager\/html|xmlrpc\.php)/i],
  ["Prueba a ejecutar órdenes", /(cgi-bin.*(sh|%3b)|\/etc\/passwd|\$\{jndi:|%24%7bjndi|wget(\s|%20|\+)http)/i],
];
const top = (m, n = 10) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n);
const suma = (m, k) => m.set(k, (m.get(k) ?? 0) + 1);

/** Resume un registro de accesos de Apache o Nginx en formato común o combinado. */
export function analizar(texto) {
  const r = { total: 0, ilegibles: 0, bytes: 0 }, estados = new Map(), e5 = new Map(), e4 = new Map(), ips = new Map(), horas = new Map(), señales = new Map(), entradas = new Map();
  for (const l of texto.split(/\r?\n/)) {
    if (!l.trim()) continue;
    const m = LINEA.exec(l);
    if (!m) { r.ilegibles++; continue; }
    const [, ip, , fecha, peticion, estado, bytes] = m, [metodo, ruta = ""] = peticion.split(" "), limpia = `${metodo} ${ruta.split("?")[0]}`;
    r.total++; r.bytes += Number(bytes) || 0;
    suma(estados, estado); suma(ips, ip); suma(horas, fecha.slice(0, 14));
    if (estado[0] === "5") suma(e5, `${estado} ${limpia}`);
    if (estado[0] === "4") suma(e4, `${estado} ${limpia}`);
    if (metodo === "POST" && /\/(wp-login\.php|login|signin|entrar)\b/i.test(ruta)) suma(entradas, ip);
    for (const [n, re] of SEÑALES) if (re.test(ruta)) {
      const s = señales.get(n) ?? { nombre: n, veces: 0, ips: new Set(), ejemplo: ruta.slice(0, 160), servidas: 0 };
      s.veces++; s.ips.add(ip); if (estado[0] === "2") { if (!s.servidas) s.ejemplo = ruta.slice(0, 160); s.servidas++; } señales.set(n, s);
    }
  }
  for (const [ip, n] of entradas) if (n >= 10) señales.set("Entradas " + ip, { nombre: "Muchos intentos de iniciar sesión", veces: n, ips: new Set([ip]), ejemplo: ip, servidas: 0 });
  return { ...r, estados: [...estados].sort(), errores5: top(e5), errores4: top(e4), ips: top(ips), horas: [...horas], señales: [...señales.values()].map((s) => ({ ...s, ips: s.ips.size })).sort((a, b) => b.servidas - a.servidas || b.veces - a.veces) };
}

/** Quita el final de cada IP para poder compartir el resumen. */
export const ocultarIp = (ip) => (ip.includes(":") ? ip.split(":").slice(0, 3).join(":") + "::" : ip.replace(/\.\d+$/, ".0"));
