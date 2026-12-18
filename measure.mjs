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

console.log("Node", process.version, "Brotli", process.versions.brotli, "quality 11");
console.table([...rows, total]);
console.log("Savings vs PNGvoxel", ((100 * total.saved) / total.pngvoxel).toFixed(2) + "%");
