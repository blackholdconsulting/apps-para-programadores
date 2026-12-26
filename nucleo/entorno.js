/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
const SECRETO = /secret|password|passwd|private|token|service_role|api_?key|contrase/i;
const PUBLICO = /^(NEXT_PUBLIC_|VITE_|REACT_APP_|NUXT_PUBLIC_|PUBLIC_|EXPO_PUBLIC_|GATSBY_)/;

export function leerEnv(texto) {
  const vars = new Map(), avisos = [];
  const lineas = texto.replace(/^\ufeff/, "").split(/\r?\n/);
  for (let i = 0; i < lineas.length; i++) {
    const l = lineas[i], n = i + 1, pon = (nivel, titulo, arreglo) => avisos.push({ nivel, titulo: `Línea ${n}: ${titulo}`, arreglo });
    if (!l.trim() || l.trim().startsWith("#")) continue;
    const m = /^\s*(?:export\s+)?([^=\s]+)(\s*)=(\s*)(.*)$/.exec(l);
    if (!m) { pon("grave", "no tiene la forma NOMBRE=valor", "Corrígela o ponle # delante si es un comentario."); continue; }
    let [, k, e1, e2, v] = m;
    if (!/^[A-Za-z_]\w*$/.test(k)) pon("mejora", `el nombre «${k}» lleva caracteres poco habituales`, "Usa letras, números y guiones bajos, sin empezar por número.");
    if (e1 || (e2 && v)) pon("mejora", `hay espacios junto al = de ${k}`, "Algunos programas, como Docker o la consola, no los aceptan.");
    const c = v[0];
    if (/["'`]/.test(c ?? "")) {
      while (v.indexOf(c, 1) < 0 && i + 1 < lineas.length) v += "\n" + lineas[++i];
      const f = v.indexOf(c, 1);
      if (f < 0) { pon("grave", `las comillas de ${k} no se cierran`, "Se tragará las líneas siguientes. Añade la comilla final."); i = n - 1; v = lineas[i].slice(lineas[i].indexOf(c) + 1); } else v = v.slice(1, f);
    } else {
      if (/\s#/.test(v)) pon("nota", `lo que va detrás de # en ${k} puede tomarse como comentario`, "Si forma parte del valor, ponlo entre comillas.");
      v = v.replace(/\s+#.*$/, "").trim();
      if (/\s/.test(v)) pon("mejora", `${k} tiene espacios y no lleva comillas`, "Ponlo entre comillas para que se lea igual en todas partes.");
    }
    if (vars.has(k)) pon("grave", `${k} está repetida`, `Ya aparece en la línea ${vars.get(k).linea}. Según el programa vale una u otra: deja solo una.`);
    vars.set(k, { valor: v, linea: n });
  }
  return { vars, avisos };
}

/** Compara el .env con su ejemplo. Los avisos nombran variables, nunca muestran valores. */
export function revisarEnv(env, ejemplo = "") {
  const a = leerEnv(env), b = leerEnv(ejemplo), av = [...a.avisos], pon = (nivel, titulo, arreglo) => av.push({ nivel, titulo, arreglo });
  for (const [k, { valor }] of a.vars) {
    if (!valor && !(b.vars.has(k) && !ejemplo)) pon("mejora", `${k} está vacía`, "Rellénala o bórrala si ya no se usa.");
    if (/^(changeme|change_me|your[_-].*|tu[_-].*|xxx+|todo|<.*>|cambia.*)$/i.test(valor)) pon("grave", `${k} conserva el valor de ejemplo`, "Pon el valor real.");
    if (PUBLICO.test(k) && SECRETO.test(k.replace(PUBLICO, "")) && !/publi|publish|anon|site_?key/i.test(k.replace(PUBLICO, ""))) pon("grave", `${k} parece secreta y se publica en el navegador`, "Ese prefijo copia el valor en el JavaScript de la web. Quita el prefijo, úsala solo en el servidor y cambia la clave si ya se publicó.");
  }
  if (ejemplo.trim()) {
    for (const k of b.vars.keys()) if (!a.vars.has(k)) pon("grave", `Falta ${k}`, "Está en el ejemplo y no en tu .env. Es una causa habitual de «en mi equipo funciona».");
    for (const k of a.vars.keys()) if (!b.vars.has(k)) pon("nota", `${k} no está en el ejemplo`, "Añádela sin su valor para que el resto del equipo sepa que hace falta.");
    for (const [k, { valor }] of b.vars) if (SECRETO.test(k) && valor.length >= 16 && !/ejemplo|example|change|your|xxx|<|cambia/i.test(valor)) pon("grave", `El ejemplo podría llevar una clave real en ${k}`, "Ese archivo suele subirse al repositorio. Borra el valor y cambia la clave si es real.");
  }
  const orden = { grave: 0, mejora: 1, nota: 2 };
  return { total: a.vars.size, avisos: av.sort((x, y) => orden[x.nivel] - orden[y.nivel]) };
}

export const crearEjemplo = (env) => [...leerEnv(env).vars.keys()].map((k) => `${k}=`).join("\n");
