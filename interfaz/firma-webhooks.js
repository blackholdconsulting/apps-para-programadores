/*!
 * apps-para-programadores | (c) 2026 BlackHold Consulting | Licencia MIT
 * https://www.blackholdconsulting.com/codigo/apps/
 * La licencia obliga a conservar este aviso en todas las copias.
 */
import { $, val, alCambiar, estado, avisos, area, campo, elige, copiables, salida, ESTADO } from "./base.js";
import { revisarWebhook, FORMATOS } from "../nucleo/firmas.js";
const NODE = { github: ['req.get("x-hub-signature-256")', "`sha256=${h.digest(\"hex\")}`"], shopify: ['req.get("x-shopify-hmac-sha256")', 'h.digest("base64")'], hex: ['req.get("x-signature")', 'h.digest("hex")'] };
const codigo = (f) => f === "stripe" ? `import express from "express";\nimport Stripe from "stripe";\nconst stripe = new Stripe(process.env.STRIPE_KEY);\n\n// express.raw conserva los bytes originales\napp.post("/webhook", express.raw({ type: "application/json" }), (req, res) => {\n  let aviso;\n  try {\n    aviso = stripe.webhooks.constructEvent(req.body, req.get("stripe-signature"), process.env.WEBHOOK_SECRET);\n  } catch {\n    return res.sendStatus(400);\n  }\n  res.sendStatus(200);\n});` : `import express from "express";\nimport { createHmac, timingSafeEqual } from "node:crypto";\n\n// express.raw conserva los bytes originales\napp.post("/webhook", express.raw({ type: "*/*" }), (req, res) => {\n  const h = createHmac("sha256", process.env.WEBHOOK_SECRET).update(req.body);\n  const buena = Buffer.from(${NODE[f][1]});\n  const recibida = Buffer.from(${NODE[f][0]} ?? "");\n  if (buena.length !== recibida.length || !timingSafeEqual(buena, recibida)) return res.sendStatus(401);\n  const aviso = JSON.parse(req.body);\n  res.sendStatus(200);\n});`;
export const html = `<div class="f2"><div>${elige("for", "Quién lo envía", FORMATOS)}${campo("cla", "Clave secreta del webhook", "clave-de-ejemplo", 'class="mono"')}${campo("fir", "Firma recibida", "sha256=395cf14bd871a49bbe9a797daa9fa0ec67fcd9477e9b4585cbf95d84d131ef21", 'class="mono"')}</div>${area("cue", "Cuerpo recibido, tal como llegó", '{\n  "pedido": 125,\n  "estado": "pagado"\n}', 9)}</div>${ESTADO}<ul class="avisos" data-avisos></ul>${salida("fw-s", "Cómo comprobarla en Node con Express")}`;
export function iniciar(r) {
  copiables(r);
  alCambiar(r, async () => {
    const A = $(r, "[data-avisos]"); A.replaceChildren(); $(r, "#fw-s").textContent = codigo(val(r, "for"));
    const x = await revisarWebhook({ formato: val(r, "for"), clave: val(r, "cla"), firma: val(r, "fir"), cuerpo: val(r, "cue") });
    estado(r, x.ok ? "La firma es correcta." : "La firma no coincide.", !x.ok);
    avisos(A, [...(x.ok ? [] : [x.causa ? { nivel: "grave", titulo: "Hemos encontrado la causa", arreglo: x.causa } : { nivel: "mejora", titulo: "No es ninguno de los fallos habituales", arreglo: "Comprueba que la clave es la de este webhook y de este entorno, y que has copiado el cuerpo original, no el que muestra tu programa después de leerlo." }]), ...(x.nota ? [{ nivel: "nota", titulo: "La hora no encaja", arreglo: x.nota }] : [])]);
  });
}
