# VNG · Voxel Network Graphics

**VNG is the delivery format for [PNGvoxel](https://github.com/BrazilianJoe/pngvoxel) models.** Its goal is to send the same model in as few bytes as possible, especially on the web. Convert the editable PNG sheet to VNG, then serve it with Brotli compression.

![Brotli compresses the 171,423-byte VNG castle to 3,359 bytes for transfer. The browser restores the original bytes and the castle is reconstructed layer by layer.](assets/castle-delivery.gif)

The [castle](examples/castle.pngvoxel) takes **5,207 bytes as PNGvoxel** and **3,359 bytes as [VNG served with Brotli](DELIVERY.md)**. That’s a **35.49% smaller download**. The browser decompresses the response and gives the game the original [171,423-byte VNG file](examples/castle.vng), byte for byte.

[View the still illustration and VNG header](assets/hero.png)

[Draft v1 specification](SPEC.md) · [Reference codec](vng.mjs) · [Example assets](examples/) · [HTTP delivery](DELIVERY.md) · [PNGvoxel authoring](https://github.com/BrazilianJoe/pngvoxel)

## But, why?

I’d already built [PNGvoxel](https://github.com/BrazilianJoe/pngvoxel) for my tiny browser games. I could draw a whole castle in Aseprite and send it to the browser in about 5 KB. Then I asked myself, “Is that as good as it gets? Can I make it even smaller?”

The sprite sheet makes it easy for me to edit the model, but the game just needs the voxels. So I tried lining them up in the order the game reads them and letting Brotli compress the result. That shaved another 1,848 bytes off the castle’s download without losing a single voxel.

## How it works

You can serve PNGvoxel directly. When download size matters, the [converter](https://github.com/BrazilianJoe/pngvoxel#delivery) takes the same voxel indices out of the image tiles and writes them in a continuous grid. Long stretches of air and repeated colors give Brotli patterns it can compress efficiently. Raw VNG is often larger than the PNG sheet, so compare the compressed response sizes for your models.

After download, the VNG reader validates the file and exposes the grid directly from the decoded buffer. From there a game can share one asset across instances, build a surface mesh, or upload the indices to a 3D texture.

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

## WTF is Brotli?

[Brotli](https://www.rfc-editor.org/rfc/rfc7932.html) is lossless compression for bytes. Think of it like a zip file your browser unpacks automatically. VNG uses one byte for every cell, even empty air. Brotli can describe a long run of empty cells in very few bytes.

Take the castle. Its raw VNG file is **171,423 bytes**. With quality-11 Brotli, only **3,359 bytes** of model data cross the network. The browser gives your game all **171,423 original bytes**, ready for `readVng()`.

1. The browser advertises `br` in `Accept-Encoding`.
2. The server sends the compressed body with `Content-Encoding: br`.
3. Your code calls `fetch("castle.vng")` as usual. The browser handles decompression.

**Will my host do this?** [Vercel](https://vercel.com/kb/guide/vercel-vs-railway) supports automatic Brotli. [Apache](https://httpd.apache.org/docs/2.4/en/mod/mod_brotli.html) and [NGINX](https://docs.nginx.com/nginx/admin-guide/installing-nginx/installing-nginx-plus/) have Brotli modules. [Caddy](https://caddyserver.com/docs/caddyfile/directives/file_server) can serve precompressed files. Check the actual `.vng` response in your browser’s Network tab for `Content-Encoding: br`. Host rules for file size and media type can affect the result. [See how to precompress and verify delivery](DELIVERY.md).

## What does it cost to send?

![Castle, tower, soldier and skeleton rendered from the voxel files](assets/medieval.png)

| Sample | PNGvoxel | Raw VNG | VNG over Brotli | Reduction vs PNGvoxel |
|---|---:|---:|---:|---:|
| [Torch](examples/torch.vng) | 183 B | 260 B | 116 B | 36.61% |
| Castle ([PNGvoxel](examples/castle.pngvoxel) · [VNG](examples/castle.vng)) | 5,207 B | 171,423 B | 3,359 B | 35.49% |
| Tower ([PNGvoxel](examples/tower.pngvoxel) · [VNG](examples/tower.vng)) | 3,133 B | 68,223 B | 2,285 B | 27.07% |
| Soldier ([PNGvoxel](examples/soldier.pngvoxel) · [VNG](examples/soldier.vng)) | 2,760 B | 117,377 B | 1,493 B | 45.91% |
| Skeleton ([PNGvoxel](examples/skeleton.pngvoxel) · [VNG](examples/skeleton.vng)) | 3,590 B | 156,319 B | 2,653 B | 26.10% |
| [Dungeon](examples/dungeon.vng) | 4,263 B | 262,235 B | 2,286 B | 46.38% |
| **All 16 opaque examples** | **36,359 B** | **1,164,612 B** | **25,497 B** | **29.87%** |

The compressed VNG bodies saved **10,862 bytes (29.87%)** compared with the original PNGvoxel files in this collection. [Reproduce the measurement](measure.mjs) with `node measure.mjs`. It uses one independent quality-11 stream per file, excluding HTTP headers and the separate glass conformance vector. Reference run on Node.js 24.11.1 with Brotli 1.1.0. Actual results depend on content and encoder settings. For example, compressing the 27-byte glass vector produces 31 bytes.

## Choosing a representation

- **Drawing and editing** — start with [PNGvoxel and its two-way converter](https://github.com/BrazilianJoe/pngvoxel). Both formats preserve the same indices and origin.
- **Browser delivery** — use VNG when an engine wants direct cell access and the host can serve compressed responses. Check the deployed bytes. PNGvoxel also works as a standalone asset.
- **Large scenes** — split models into bricks. Scene layout, instancing, animation, collision and rendering belong to the application.

VNG v1 is a draft. The [specification](SPEC.md) and [conformance tests](vng.test.mjs) define the current interoperability target.

## License

The [MIT License](LICENSE) covers the entire repository, including the specification, code, examples and artwork. You can use them in commercial products. Keep the copyright and permission notice with copies or substantial portions.
