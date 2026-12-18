import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { brotliDecompressSync } from "node:zlib";
import { encodeBrotli } from "./precompress.mjs";
import { readVng, writeVng } from "./vng.mjs";

const dir = new URL("./examples/", import.meta.url);
const glass = Uint8Array.from([
  0x56, 0x4e, 0x47, 1, 2, 2, 2, 1, 0, 0, 2,
  32, 160, 240, 128, 32, 160, 240, 255,
  0, 2, 2, 0, 1, 1, 1, 1,
]);
const empty = Uint8Array.of(86, 78, 71, 1, 1, 1, 1, 0, 0, 0, 0, 0);

test("glass vector and nonzero byte offset", () => {
  assert.deepEqual(new Uint8Array(readFileSync(new URL("glass.vng", dir))), glass);
  const data = Uint8Array.of(13, ...glass, 42).subarray(1, -1);
  const grid = readVng(data);
  assert.deepEqual(grid.origin, [1, 0, 0]);
  assert.deepEqual([...grid.palette], [32, 160, 240, 128, 32, 160, 240, 255]);
  assert.deepEqual([...grid.indices], [0, 2, 2, 0, 1, 1, 1, 1]);
  assert.equal(grid.indices.buffer, data.buffer);
  assert.equal(grid.palette.buffer, data.buffer);
  assert.deepEqual(writeVng(grid), glass);
});

test("all air, duplicate and unused colors, translucent and maximum brick", () => {
  assert.deepEqual(writeVng(readVng(empty)), empty);
  const grid = {
    w: 64, h: 64, d: 64,
    origin: [63, 63, 63],
    palette: new Uint8Array(255 * 4).fill(1),
    indices: new Uint8Array(64 ** 3),
  };
  grid.indices[0] = 255;
  const bytes = writeVng(grid);
  assert.equal(bytes.length, 263175);
  assert.deepEqual(readVng(bytes), grid);
});

test("malformed input is rejected, including by the precompressor", () => {
  for (const change of [
    [0, 0], [1, 0], [2, 0], [3, 2], [4, 0], [5, 65], [6, 0],
    [7, 2], [8, 2], [9, 2], [10, 1], [14, 0], [18, 0], [26, 3],
  ]) {
    const bad = glass.slice();
    bad[change[0]] = change[1];
    assert.throws(() => readVng(bad));
    assert.throws(() => encodeBrotli(bad));
  }
  for (let i = 0; i < glass.length; i++)
    assert.throws(() => readVng(glass.slice(0, i)));
  assert.throws(() => readVng(Uint8Array.of(...glass, 0)));
  assert.throws(() => readVng(empty.buffer));
  assert.throws(() => readVng(empty.with(-1, 1)));
});

test("invalid grids cannot be serialized", () => {
  for (const patch of [
    { w: 65 }, { d: 0 }, { h: 1.5 },
    { origin: [0, 0] }, { origin: [0, 0, -1] }, { origin: [1, 0, 0] },
    { palette: new Uint8Array(3) }, { palette: new Uint8Array(1024).fill(1) },
    { palette: new Uint8Array(4) }, { indices: [] },
    { indices: Uint8Array.of(1) }, { indices: Uint8Array.of(0, 0) },
  ]) assert.throws(() => writeVng({ ...readVng(empty), ...patch }));
});

test("every fixture survives serialization and Brotli byte for byte", () => {
  for (const file of readdirSync(dir).filter((name) => name.endsWith(".vng"))) {
    const raw = readFileSync(new URL(file, dir));
    assert.deepEqual(writeVng(readVng(raw)), new Uint8Array(raw));
    assert.deepEqual(brotliDecompressSync(encodeBrotli(raw)), raw);
  }
});
