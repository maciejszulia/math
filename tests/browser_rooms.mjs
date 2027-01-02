// Run: node tests/browser_rooms.mjs SITE      SITE is the folder that tools/build_site.py wrote; CHROME names the browser.
// A child opens every room of the game by its tab alone. Each room must show its books, a phone can install the game, and nothing may break.
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp" };
const server = createServer(async (q, r) => {
  const path = normalize(decodeURIComponent(new URL(q.url, "http://x").pathname)), file = path.endsWith("/") ? path + "index.html" : path;
  try { const body = await readFile(join(process.argv[2], file)); r.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body); } catch { r.writeHead(404).end(); }
}).listen(0, "127.0.0.1");
await new Promise(f => server.once("listening", f));

const profile = await mkdtemp(join(tmpdir(), "rooms-"));
const chrome = spawn(process.env.CHROME ?? "chromium", ["--headless=new", "--no-sandbox", "--disable-gpu", "--mute-audio", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const debug = await new Promise((f, bad) => { let s = ""; chrome.on("error", bad); chrome.stderr.on("data", d => { const m = (s += d).match(/ws:\/\/([^/]+)\//); if (m) f(m[1]); }); });
const page = (await (await fetch(`http://${debug}/json`)).json()).find(x => x.type === "page"), sock = new WebSocket(page.webSocketDebuggerUrl);
await new Promise(f => { sock.onopen = f; });
const wait = new Map(), errors = [];
let id = 0;
sock.onmessage = e => { const m = JSON.parse(e.data); if (m.id) wait.get(m.id)?.(m); else if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); };
const send = (method, params = {}) => new Promise(f => { wait.set(++id, f); sock.send(JSON.stringify({ id, method, params })); });
const run = async code => (await send("Runtime.evaluate", { expression: `(async () => { ${code} })()`, awaitPromise: true, returnByValue: true })).result.result.value;

await send("Runtime.enable");
const bad = [];
for (const address of ["gra/", "en/gra/"]) {
  await send("Page.navigate", { url: `http://127.0.0.1:${server.address().port}/${address}` });
  const rooms = await run(`for (let i = 0; i < 100 && !document.querySelector("[role=tab]"); i++) await new Promise(f => setTimeout(f, 100)); return [...document.querySelectorAll("[role=tab]")].map(x => x.id.slice(4))`) ?? [];
  if (rooms.length < 20) bad.push(`${address}: ${rooms.length} rooms`);
  for (const room of rooms) {
    const books = await run(`document.querySelector("#tab-${room}").click(); const p = document.querySelector("#panel-${room}"), n = () => p.querySelectorAll(".books a").length; for (let i = 0; i < 30 && !n(); i++) await new Promise(f => setTimeout(f, 100)); return n()`);
    if (!books) bad.push(`${address}#${room}: no books`);
  }
  const app = (await send("Page.getAppManifest")).result, no = (await send("Page.getInstallabilityErrors")).result.installabilityErrors;
  if (!app.url || app.errors.length || no.length) bad.push(`${address}: a phone cannot install the game ${JSON.stringify([app.errors, no])}`);
  console.log(`ok   ${address} ${rooms.length} rooms opened`);
}
sock.close(); chrome.kill(); server.close();
await new Promise(f => chrome.once("exit", f));
await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
for (const x of new Set([...bad, ...errors.map(s => s.split("\n").slice(0, 2).join(" "))])) console.log("FAIL", x);
process.exit(bad.length || errors.length ? 1 : 0);
