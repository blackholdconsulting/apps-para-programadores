# apps-para-programadores

Dieciséis herramientas en español para encontrar fallos, revisar la seguridad y trabajar con datos. Cada una es un solo archivo HTML: se abre en el navegador, sin instalar nada y sin conexión.

**[Usarlas en la web](https://www.blackholdconsulting.com/codigo/apps/)**

## Seguridad

| App | Para qué sirve |
| --- | --- |
| [Analizador de cabeceras de seguridad](https://www.blackholdconsulting.com/codigo/apps/cabeceras-seguridad/) | Escribe la dirección de una web y te decimos qué protecciones le faltan, con una nota de A+ a F y el código para añadirlas. |
| [Revisar y crear una política CSP](https://www.blackholdconsulting.com/codigo/apps/politica-csp/) | Encuentra errores y puntos débiles en tu Content-Security-Policy, y crea una nueva según los servicios que usa tu web. |
| [Buscar claves y contraseñas en el código](https://www.blackholdconsulting.com/codigo/apps/buscar-claves/) | Pega código, un archivo .env o un registro y encuentra claves antes de compartirlo. También te da una copia con las claves tapadas. |
| [Comprobar la huella de un archivo](https://www.blackholdconsulting.com/codigo/apps/huella-archivos/) | Calcula la huella SHA-256, SHA-384 y SHA-512 de un archivo, compárala con la original y crea el código de integridad de un script. |

## Arreglar fallos

| App | Para qué sirve |
| --- | --- |
| [Arreglar errores de CORS](https://www.blackholdconsulting.com/codigo/apps/errores-cors/) | Pega las cabeceras y averigua por qué el navegador bloquea tu petición. Te da la configuración para Express, PHP o Nginx. |
| [Comprobar la firma de un webhook](https://www.blackholdconsulting.com/codigo/apps/firma-webhooks/) | Averigua por qué no coincide la firma de un webhook de GitHub, Meta, Stripe, Shopify u otro servicio con HMAC SHA-256. |
| [Analizar registros de Apache y Nginx](https://www.blackholdconsulting.com/codigo/apps/analizar-registros/) | Resume un registro de accesos: qué páginas dan error, quién hace más peticiones y qué intentos de ataque aparecen. |
| [Revisar un archivo .env](https://www.blackholdconsulting.com/codigo/apps/revisar-env/) | Encuentra variables que faltan, repetidas o mal escritas, y claves secretas que acabarían en el navegador. |

## Trabajar con datos

| App | Para qué sirve |
| --- | --- |
| [Generador de datos de prueba españoles](https://www.blackholdconsulting.com/codigo/apps/datos-prueba/) | Crea hasta 10.000 personas y empresas inventadas con NIF, IBAN, CIF o matrícula bien formados, en JSON, CSV o SQL. |
| [Validar listas de NIF, CIF e IBAN](https://www.blackholdconsulting.com/codigo/apps/validar-listas/) | Pega una columna de Excel y revisa miles de NIF, CIF, IBAN, teléfonos o CUPS de una vez, con los repetidos marcados. |
| [Convertir CSV a JSON y JSON a CSV](https://www.blackholdconsulting.com/codigo/apps/csv-json/) | Convierte archivos de Excel en español sin perder ceros a la izquierda ni confundir los decimales. |
| [Comparar dos textos](https://www.blackholdconsulting.com/codigo/apps/comparar-textos/) | Encuentra qué cambió entre dos versiones de un archivo de configuración, un contrato o un trozo de código. |

## Escribir y revisar código

| App | Para qué sirve |
| --- | --- |
| [Explicar expresiones cron en español](https://www.blackholdconsulting.com/codigo/apps/cron-espanol/) | Escribe una expresión cron y lee en español cuándo se ejecuta, con las próximas fechas. |
| [Probar expresiones regulares](https://www.blackholdconsulting.com/codigo/apps/probar-regex/) | Escribe una expresión y mira al momento qué encuentra, qué captura cada grupo y cómo queda el texto al sustituir. |
| [Leer un token JWT](https://www.blackholdconsulting.com/codigo/apps/leer-jwt/) | Mira qué contiene un token JWT, cuándo caduca y qué problemas de seguridad tiene, sin enviarlo a ningún servidor. |
| [Comprobar el contraste de dos colores](https://www.blackholdconsulting.com/codigo/apps/contraste-colores/) | Comprueba si un texto se lee bien sobre su fondo según WCAG, y consigue el tono más cercano que cumple. |

## Usarlas sin conexión

Descarga el archivo que quieras de [`dist/`](dist) y ábrelo con el navegador. Los datos que pegues no salen de tu equipo.

El analizador de cabeceras es distinto en la web: allí puedes escribir una dirección, porque nuestro servidor lee las cabeceras por ti. En la versión descargada las pegas tú.

## Usar solo la lógica

Las funciones de `nucleo/` no dependen de la interfaz ni de otras librerías:

```js
import { explicar, proximas } from "./nucleo/cron.js";

explicar("0 9 * * 1-5"); // "A las 09:00, de lunes a viernes."
```

## Trabajar en el proyecto

```bash
npm install
npm test
npm run construir   # vuelve a crear dist/
```

- `nucleo/`: la lógica de cada app
- `interfaz/`: lo que se ve en pantalla
- `textos.txt`: títulos y explicaciones
- `pruebas/`: comprobaciones automáticas

## Límites

Son una ayuda para revisar, no una auditoría. Que una herramienta no encuentre nada no demuestra que no haya un problema. Si abres una incidencia, usa ejemplos inventados: nunca claves, tokens ni datos de personas reales.

## Licencia y autoría

© 2026 [BlackHold Consulting](https://www.blackholdconsulting.com/). Licencia MIT.

Puedes usar, cambiar y vender productos que incluyan este código. A cambio, la licencia obliga a conservar el aviso de autoría de cada archivo y el texto de `LICENSE` en todas las copias o partes sustanciales.
