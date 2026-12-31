// Assembles dist-standalone (built by `vite build --config vite.standalone.config.ts`)
// into one offline HTML file with every image inlined as a data URI.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist-standalone");
const assetsDir = process.env.STANDALONE_ASSETS || "/tmp/assets";
const out = process.env.STANDALONE_OUT || path.join(root, "solohero-standalone.html");

const mime = { ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml" };
const dataUri = (file) => `data:${mime[path.extname(file)]};base64,${fs.readFileSync(path.join(assetsDir, file)).toString("base64")}`;
const publicDataUri = (file) => `data:${mime[path.extname(file)]};base64,${fs.readFileSync(path.join(root, "client", "public", file)).toString("base64")}`;

let html = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const js = fs.readFileSync(path.join(dist, "app.js"), "utf8").replace(/<\/script/gi, "<\\/script");
const css = fs.readFileSync(path.join(dist, "app.css"), "utf8");

html = html
  .replace(/<script type="module"[^>]*src="\.\/app\.js"><\/script>/, "")
  .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>\n${css}\n</style>`)
  .replace(/\s*<script src="\/api\/platform\/config\.js"><\/script>/, "")
  // Use a function replacer: minified JS contains `$&`, `$'`, `$1`… which would be
  // interpreted as replacement patterns otherwise.
  .replace(/(<div id="root"><\/div>)/, (m) => `${m}\n    <script type="module">\n${js}\n</script>`);

const storageRefs = new Set([...html.matchAll(/\/manus-storage\/public\/([A-Za-z0-9_.-]+\.(?:webp|png|jpe?g|svg))/g)].map((m) => m[1]));
// Template-literal URLs (`${base}/tut-....webp`) only contain the file part after the shared base,
// so the shared base literal is emptied and each file part is replaced with its data URI.
html = html.split("`/manus-storage/public`").join("``");
const allAssets = fs.readdirSync(assetsDir).filter((f) => mime[path.extname(f)]);
for (const name of allAssets) storageRefs.add(name);
for (const name of storageRefs) {
  if (!fs.existsSync(path.join(assetsDir, name))) throw new Error(`Missing asset ${name}`);
  html = html.split(`/manus-storage/public/${name}`).join(dataUri(name));
  html = html.split(`}/${name}`).join(`}${dataUri(name)}`);
}
for (const match of html.matchAll(/\/images\/([A-Za-z0-9_.-]+\.(?:webp|png|jpe?g|svg))/g)) {
  const ref = match[0];
  const file = match[1];
  const source = path.join(root, "client", "public", "images", file);
  if (!fs.existsSync(source)) throw new Error(`Missing public asset ${file}`);
  html = html.split(ref).join(publicDataUri(`images/${file}`));
}
const left = html.match(/\/manus-storage\/(?!public[`"'\s,;)])[^"' )`]+/g);
if (left) throw new Error(`Unresolved storage refs: ${[...new Set(left)].slice(0, 5).join(", ")}`);

fs.writeFileSync(out, html);
console.log(`wrote ${out} (${(Buffer.byteLength(html) / 1024 / 1024).toFixed(2)} MB, ${storageRefs.size} images inlined)`);
