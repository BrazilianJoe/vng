import { readFileSync, writeFileSync } from "node:fs";
import { brotliCompressSync, brotliDecompressSync, constants } from "node:zlib";
import { pathToFileURL } from "node:url";
import { readVng } from "./vng.mjs";

// Quality 11 trades build time for smaller static assets.
export function encodeBrotli(bytes) {
  readVng(bytes);
  const compressed = brotliCompressSync(bytes, {
    params: { [constants.BROTLI_PARAM_QUALITY]: 11 },
  });
  if (!brotliDecompressSync(compressed).equals(bytes))
    throw Error("Brotli round trip failed");
  return compressed;
}

function main(files) {
  if (!files.length) throw Error("Usage: node precompress.mjs FILE.vng [...]");
  for (const file of files) {
    if (!file.endsWith(".vng")) throw Error("Expected a .vng path");
    const bytes = readFileSync(file);
    const compressed = encodeBrotli(bytes);
    if (compressed.length >= bytes.length) {
      console.log(file, "kept original, Brotli would increase size");
      continue;
    }
    writeFileSync(file + ".br", compressed, { flag: "wx" });
    console.log(file + ".br", bytes.length, "->", compressed.length, "bytes");
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
