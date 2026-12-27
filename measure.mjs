import { readdirSync, readFileSync } from "node:fs";
import { encodeBrotli } from "./precompress.mjs";

const dir = new URL("./examples/", import.meta.url);
const names = readdirSync(dir)
  .filter((name) => name.endsWith(".vng") && name !== "glass.vng")
  .sort();
const rows = names.map((name) => {
  const asset = name.slice(0, -4);
  const pngvoxel = readFileSync(new URL(asset + ".pngvoxel", dir)).length;
  const raw = readFileSync(new URL(name, dir));
  const br = encodeBrotli(raw).length;
  return { asset, pngvoxel, vng: raw.length, br, saved: pngvoxel - br };
});
const total = { asset: "Total" };
for (const key of ["pngvoxel", "vng", "br", "saved"])
  total[key] = rows.reduce((acc, row) => acc + row[key], 0);

const bytes = (n) => n.toLocaleString("en-US") + " B";
const percent = (row) => (100 * row.saved / row.pngvoxel).toFixed(2) + "%";
const settings = `Node.js ${process.version}, Brotli ${process.versions.brotli}, quality 11`;
const glass = readFileSync(new URL("glass.vng", dir));

if (process.argv.includes("--markdown")) {
  console.log("# VNG delivery benchmark\n");
  console.log(`Across **${rows.length} models**, Brotli-compressed VNG saves **${bytes(total.saved)} (${percent(total)})** compared with the original PNGvoxel files. The percentage uses the totals, so large files carry more weight.\n`);
  console.log("| Model | PNGvoxel | Raw VNG | Brotli VNG | Saved | Reduction |");
  console.log("|---|---:|---:|---:|---:|---:|");
  for (const row of [...rows, total]) {
    const name = row === total ? "**Total**" :
      `${row.asset} ([source](examples/${row.asset}.pngvoxel) · [VNG](examples/${row.asset}.vng))`;
    console.log(`| ${name} | ${bytes(row.pngvoxel)} | ${bytes(row.vng)} | ${bytes(row.br)} | ${bytes(row.saved)} | ${percent(row)} |`);
  }
  console.log("\n## Method\n");
  console.log(`${settings}, other encoder settings at Node defaults. Each model gets an independent stream. The encoder checks that decoding restores the original VNG bytes. The baseline uses each PNGvoxel file as stored. Measurements exclude HTTP headers, packaging and GPU memory. See [HTTP delivery](DELIVERY.md) to check actual response sizes.\n`);
  console.log(`The [glass conformance vector](examples/glass.vng) is measured separately. Brotli takes ${bytes(encodeBrotli(glass).length)} for its ${bytes(glass.length)} payload. The precompressor keeps the smaller representation.\n`);
  console.log("Run `node measure.mjs` for the console table or `node measure.mjs --markdown` to reproduce this report.");
} else {
  console.log(settings);
  console.table([...rows, total].map(row => ({ ...row, reduction: percent(row) })));
  console.log("Savings vs PNGvoxel", percent(total));
}
