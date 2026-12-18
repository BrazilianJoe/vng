# VNG · Voxel Network Graphics

**VNG is the delivery format for [PNGvoxel](https://github.com/BrazilianJoe/pngvoxel) models.** Its goal is to send the same model in as few bytes as possible, especially on the web. Convert the editable PNG sheet to VNG, then serve it with Brotli compression.

![The mushroom cottage with its eleven header bytes, raw size and Brotli size](assets/hero.png)

The [cottage](examples/cottage.pngvoxel) takes **3,980 bytes as PNGvoxel** and **3,176 bytes as [VNG served with Brotli](DELIVERY.md)**. Both preserve all 73,960 cells, the 23-color palette and the pivot.

[Draft v1 specification](SPEC.md) · [Reference codec](vng.mjs) · [Example assets](examples/) · [HTTP delivery](DELIVERY.md) · [PNGvoxel authoring](https://github.com/BrazilianJoe/pngvoxel)

## Why convert PNGvoxel to VNG?

You can serve PNGvoxel directly. When download size matters, the [converter](https://github.com/BrazilianJoe/pngvoxel#try-it) takes the same voxel indices out of the image tiles and writes them in a continuous grid. Long stretches of air and repeated colors give Brotli patterns it can compress efficiently. Raw VNG is often larger than the PNG sheet, so compare the compressed response sizes for your models.

When a web server sends VNG with `Content-Encoding: br`, the browser decompresses the response automatically. The VNG reader can then validate the file and expose the grid directly from the downloaded buffer. From there a game can share one asset across instances, build a surface mesh, or upload the indices to a 3D texture.

```text
  11 bytes            4 bytes per color            1 byte per voxel
┌──────────────────┬────────────────────────────┬──────────────────────────┐
│ VNG · v1 · shape │ RGBA palette               │  X → rows → slices       │
│ pivot · count    │ slots 1…255                │  0 means empty space     │
└──────────────────┴────────────────────────────┴──────────────────────────┘
```

One file holds one brick, from 1 × 1 × 1 to 64 × 64 × 64. Width, height and depth are independent. The pivot and palette travel with the model. No manifest is required.

## Try it in a minute

Clone [BrazilianJoe/vng](https://github.com/BrazilianJoe/vng) and run these commands from its root with Node.js 24. There are no dependencies to install.

```sh
node --test vng.test.mjs
node measure.mjs
node precompress.mjs examples/torch.vng
```

The last command produces a verified `examples/torch.vng.br` sidecar. Keep the original `.vng` file. The [delivery guide](DELIVERY.md) explains how to serve both at a single URL.

### Browser or worker

Serve this directory locally and use the following in a JavaScript module at the site root. The [glass example](examples/glass.vng) contains two blue colors with different opacity.

```js
import { readVng, writeVng } from "./vng.mjs";

const response = await fetch("./examples/glass.vng");
if (!response.ok) throw Error("HTTP " + response.status);
const brick = readVng(new Uint8Array(await response.arrayBuffer()));

const { w, h, origin: [x, y, z], indices, palette } = brick;
const slot = indices[x + w * (y + h * z)];
const rgba = slot === 0
  ? [0, 0, 0, 0]
  : Array.from(palette.subarray(4 * (slot - 1), 4 * slot));

console.log(rgba); // [32, 160, 240, 255] at the pivot
console.log(writeVng(brick).length); // 27
```

`readVng(bytes)` accepts a `Uint8Array`, validates every index and returns `{ w, h, d, origin, palette, indices }`. The last two fields are views into the input. Use `Uint8Array.from(view)` if you need a private copy. `writeVng(brick)` validates the model and returns a new `Uint8Array`. Both functions throw on invalid input.

## What does it cost to send?

[Brotli](DELIVERY.md) compresses repeated byte patterns for transport. VNG stores one byte even for an empty cell, so serving uncompressed VNG can be expensive. On these fixtures the repetitive grid compressed well.

| Sample | PNGvoxel | Raw VNG | VNG over Brotli |
|---|---:|---:|---:|
| [Torch](examples/torch.vng) | 183 B | 260 B | 116 B |
| [Mushroom cottage](examples/cottage.vng) | 3,980 B | 74,063 B | 3,176 B |
| [Dungeon](examples/dungeon.vng) | 4,263 B | 262,235 B | 2,286 B |
| **All 12 opaque examples** | **21,669 B** | **651,270 B** | **15,707 B** |

The compressed VNG bodies saved **5,962 bytes (27.51%)** compared with the original PNGvoxel files in this collection. [Reproduce the measurement](measure.mjs) with `node measure.mjs`. It uses one independent quality-11 stream per file, excluding HTTP headers and the separate glass conformance vector. Reference run on Node.js 24.11.1 with Brotli 1.1.0. Actual results depend on content and encoder settings. For example, compressing the 27-byte glass vector produces 31 bytes.

## Choosing a representation

- **Drawing and editing** — start with [PNGvoxel and its two-way converter](https://github.com/BrazilianJoe/pngvoxel). Both formats preserve the same indices and origin.
- **Browser delivery** — use VNG when an engine wants direct cell access and the host can serve compressed responses. Check the deployed bytes. PNGvoxel also works as a standalone asset.
- **Large scenes** — split models into bricks. Scene layout, instancing, animation, collision and rendering belong to the application.

VNG v1 is a draft. The [specification](SPEC.md) and [conformance tests](vng.test.mjs) define the current interoperability target.

## License

The [MIT License](LICENSE) covers the entire repository, including the specification, code, examples and artwork. You can use them in commercial products. Keep the copyright and permission notice with copies or substantial portions.
