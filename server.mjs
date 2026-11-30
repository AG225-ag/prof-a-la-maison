import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(root, "public");
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || (process.env.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1");
const mime = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png" };
let cachedModel = null;
let modelExpires = 0;

function json(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "same-origin", "Content-Security-Policy": "default-src 'self'; connect-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; base-uri 'none'; frame-ancestors 'none'" });
  res.end(JSON.stringify(data));
}
function short(value, max = 600) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
async function readBody(req) {
  let raw = "";
  for await (const part of req) { raw += part; if (raw.length > 24000) throw Object.assign(new Error("La demande est trop longue."), { status: 413 }); }
  try { return JSON.parse(raw || "{}"); } catch { throw Object.assign(new Error("La demande n’est pas au bon format."), { status: 400 }); }
}
function platform() {
  const url = process.env.MANUS_API_URL;
  const key = process.env.MANUS_API_KEY;
  if (!url || !key) throw new Error("Le service d’IA Manus n’est pas configuré pour ce projet.");
  return { url: url.replace(/\/+$/, ""), key };
}
async function modelId(url, key) {
  if (cachedModel && modelExpires > Date.now()) return cachedModel;
  const response = await fetch(`${url}/v1/models`, { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error("Le catalogue IA est momentanément inaccessible.");
  const data = await response.json();
  const models = Array.isArray(data?.data) ? data.data : Array.isArray(data?.models) ? data.models : [];
  const id = models.find((item) => typeof item?.id === "string" && item.id.trim())?.id;
  if (!id) throw new Error("Aucun modèle IA n’est disponible pour le moment.");
  cachedModel = id; modelExpires = Date.now() + 600000; return id;
}
function systemPrompt({ subject, lesson, grade, mode }) {
  const common = `Tu es Prof à la Maison, un professeur particulier bienveillant, patient et rigoureux. Réponds toujours en français simple. Niveau scolaire de l’élève : ${grade || "non précisé"}. Matière : ${subject}. Titre de la leçon saisi par l’élève : « ${lesson} ». Tu ne connais que ce titre, pas le cahier, le manuel, le pays ou les consignes de son professeur. Ne prétends pas avoir vu le cours et ne présente pas une supposition comme un fait du cours. Explique les idées généralement liées à ce titre, indique l’ambiguïté si elle compte et demande une précision quand utile. Décompose les explications en étapes, ajoute un exemple concret et vérifie la compréhension sans jugement. N’invente pas de progrès. Markdown simple.`;
  if (mode === "quiz") return `${common}\nMode quiz : propose cinq questions progressives sans afficher immédiatement le corrigé. Invite l’élève à répondre une par une, puis corrige avec explications.`;
  if (mode === "fiche") return `${common}\nMode fiche : rédige une fiche concise avec les sections « À retenir », « Explication simple », « Exemple », « Erreur fréquente » et « Pour vérifier ». Signale qu’elle est générale car tu ne disposes que du titre.`;
  if (mode === "exercise") return `${common}\nMode entraînement : propose un exercice, un indice progressif et une correction expliquée, mais ne dévoile pas d’emblée la réponse. Laisse d’abord l’élève essayer.`;
  return common;
}
async function tutor(req, res) {
  try {
    const body = await readBody(req);
    const subject = short(body.subject, 100), lesson = short(body.lesson, 180), grade = short(body.grade, 80);
    const mode = ["chat", "quiz", "fiche", "exercise"].includes(body.mode) ? body.mode : "chat";
    const text = short(body.text, 3000);
    if (!subject || !lesson) return json(res, 400, { error: "Choisis une matière et une leçon pour commencer." });
    if (mode === "chat" && !text) return json(res, 400, { error: "Écris d’abord ta question." });
    const history = Array.isArray(body.history) ? body.history.slice(-12).filter((m) => ["user", "assistant"].includes(m?.role)).map((m) => ({ role: m.role, content: short(m.content, 2000) })).filter((m) => m.content) : [];
    const { url, key } = platform();
    const model = await modelId(url, key);
    const prompt = mode === "quiz" ? "Prépare un quiz sur cette leçon; commence par les questions sans réponses." : mode === "fiche" ? "Prépare une fiche de révision courte pour cette leçon." : mode === "exercise" ? "Donne un exercice progressif avec indice, et attends ma tentative avant le corrigé." : text;
    const messages = [{ role: "system", content: systemPrompt({ subject, lesson, grade, mode }) }, ...history];
    if (mode !== "chat" || history.at(-1)?.role !== "user" || history.at(-1)?.content !== text) messages.push({ role: "user", content: prompt });
    const response = await fetch(`${url}/v1/chat/completions`, { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ model, messages }), signal: AbortSignal.timeout(45000) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || result?.error) return json(res, 502, { error: "Le professeur IA n’a pas pu répondre. Réessaie dans un instant." });
    const answer = result?.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) return json(res, 502, { error: "La réponse du professeur était vide. Tu peux réessayer." });
    return json(res, 200, { answer: answer.trim() });
  } catch (error) {
    const status = error.status || 502;
    return json(res, status, { error: status === 400 || status === 413 ? error.message : "Le professeur IA est momentanément indisponible. Tu peux réessayer." });
  }
}
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  if (req.method === "GET" && url.pathname === "/api/health") return json(res, 200, { ok: true, service: "prof-a-la-maison" });
  if (req.method === "POST" && url.pathname === "/api/tutor") return tutor(req, res);
  if (url.pathname.startsWith("/api/")) return json(res, 404, { error: "Route introuvable." });
  if (req.method !== "GET" && req.method !== "HEAD") return json(res, 405, { error: "Méthode non autorisée." });
  let requested;
  try { requested = decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname); } catch { return json(res, 400, { error: "Chemin invalide." }); }
  const file = path.resolve(publicDir, `.${requested}`);
  if (!file.startsWith(`${publicDir}${path.sep}`)) return json(res, 403, { error: "Accès refusé." });
  try {
    const info = await stat(file); if (!info.isFile()) throw new Error("Not a file");
    const content = await readFile(file);
    res.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream", "X-Content-Type-Options": "nosniff", "Cache-Control": "no-cache" });
    res.end(req.method === "HEAD" ? undefined : content);
  } catch { res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }); res.end("Page introuvable."); }
});
server.listen(port, host, () => console.log(`Prof à la Maison disponible sur http://${host}:${port}`));
server.on("error", (error) => { console.error("Échec du serveur :", error.message); process.exitCode = 1; });
