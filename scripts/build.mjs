import { build } from "esbuild";
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const dist = new URL("../dist/", import.meta.url);

await rm(dist, { recursive: true, force: true });
await mkdir(new URL("assets/", dist), { recursive: true });
await mkdir(new URL("resume/", dist), { recursive: true });

await Promise.all([
  copyFile(new URL("config.js", root), new URL("config.js", dist)),
  copyFile(new URL("styles.css", root), new URL("styles.css", dist)),
  copyFile(new URL("og-image.png", root), new URL("og-image.png", dist)),
  copyFile(new URL("resume/Lawal-Abdullateef-Resume.pdf", root), new URL("resume/Lawal-Abdullateef-Resume.pdf", dist)),
]);

await build({
  entryPoints: [new URL("src/main.jsx", root).pathname],
  bundle: true,
  minify: true,
  sourcemap: true,
  target: ["es2020"],
  outfile: new URL("assets/app.js", dist).pathname,
  jsx: "automatic",
});

// /assets/ is served with a one-year immutable cache, so version the script URL by content.
const hash = createHash("sha256").update(await readFile(new URL("assets/app.js", dist))).digest("hex").slice(0, 10);
const html = await readFile(new URL("index.html", root), "utf8");
await writeFile(new URL("index.html", dist), html.replace("/assets/app.js", `/assets/app.js?v=${hash}`));
