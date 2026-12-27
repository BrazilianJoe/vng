# VNG delivery benchmark

Across **23 models**, Brotli-compressed VNG saves **11,477 B (29.30%)** compared with the original PNGvoxel files. The percentage uses the totals, so large files carry more weight.

| Model | PNGvoxel | Raw VNG | Brotli VNG | Saved | Reduction |
|---|---:|---:|---:|---:|---:|
| castle ([source](examples/castle.pngvoxel) · [VNG](examples/castle.vng)) | 5,207 B | 171,423 B | 3,359 B | 1,848 B | 35.49% |
| cottage ([source](examples/cottage.pngvoxel) · [VNG](examples/cottage.vng)) | 3,980 B | 74,063 B | 3,176 B | 804 B | 20.20% |
| dungeon ([source](examples/dungeon.pngvoxel) · [VNG](examples/dungeon.vng)) | 4,263 B | 262,235 B | 2,286 B | 1,977 B | 46.38% |
| elixir ([source](examples/elixir.pngvoxel) · [VNG](examples/elixir.vng)) | 275 B | 1,850 B | 217 B | 58 B | 21.09% |
| fairy-cottage ([source](examples/fairy-cottage.pngvoxel) · [VNG](examples/fairy-cottage.vng)) | 4,400 B | 96,911 B | 3,464 B | 936 B | 21.27% |
| fairy-moon ([source](examples/fairy-moon.pngvoxel) · [VNG](examples/fairy-moon.vng)) | 276 B | 697 B | 180 B | 96 B | 34.78% |
| fairy-poppy ([source](examples/fairy-poppy.pngvoxel) · [VNG](examples/fairy-poppy.vng)) | 272 B | 701 B | 193 B | 79 B | 29.04% |
| frost-blade ([source](examples/frost-blade.pngvoxel) · [VNG](examples/frost-blade.vng)) | 213 B | 1,799 B | 135 B | 78 B | 36.62% |
| gate ([source](examples/gate.pngvoxel) · [VNG](examples/gate.vng)) | 304 B | 5,135 B | 222 B | 82 B | 26.97% |
| pine ([source](examples/pine.pngvoxel) · [VNG](examples/pine.vng)) | 1,494 B | 29,191 B | 1,118 B | 376 B | 25.17% |
| pixie-moon ([source](examples/pixie-moon.pngvoxel) · [VNG](examples/pixie-moon.vng)) | 196 B | 201 B | 105 B | 91 B | 46.43% |
| pixie-poppy ([source](examples/pixie-poppy.pngvoxel) · [VNG](examples/pixie-poppy.vng)) | 196 B | 201 B | 113 B | 83 B | 42.35% |
| roadster ([source](examples/roadster.pngvoxel) · [VNG](examples/roadster.vng)) | 411 B | 15,523 B | 324 B | 87 B | 21.17% |
| skeleton ([source](examples/skeleton.pngvoxel) · [VNG](examples/skeleton.vng)) | 361 B | 1,155 B | 248 B | 113 B | 31.30% |
| soldier ([source](examples/soldier.pngvoxel) · [VNG](examples/soldier.vng)) | 2,760 B | 117,377 B | 1,493 B | 1,267 B | 45.91% |
| sun-coin ([source](examples/sun-coin.pngvoxel) · [VNG](examples/sun-coin.vng)) | 164 B | 185 B | 93 B | 71 B | 43.29% |
| torch ([source](examples/torch.pngvoxel) · [VNG](examples/torch.vng)) | 183 B | 260 B | 116 B | 67 B | 36.61% |
| tower ([source](examples/tower.pngvoxel) · [VNG](examples/tower.vng)) | 3,133 B | 68,223 B | 2,285 B | 848 B | 27.07% |
| treasure ([source](examples/treasure.pngvoxel) · [VNG](examples/treasure.vng)) | 216 B | 3,059 B | 145 B | 71 B | 32.87% |
| warrior ([source](examples/warrior.pngvoxel) · [VNG](examples/warrior.vng)) | 363 B | 1,759 B | 290 B | 73 B | 20.11% |
| watchtower ([source](examples/watchtower.pngvoxel) · [VNG](examples/watchtower.vng)) | 2,957 B | 61,315 B | 2,294 B | 663 B | 22.42% |
| wizard ([source](examples/wizard.pngvoxel) · [VNG](examples/wizard.vng)) | 333 B | 1,137 B | 252 B | 81 B | 24.32% |
| woodland ([source](examples/woodland.pngvoxel) · [VNG](examples/woodland.vng)) | 7,209 B | 196,655 B | 5,581 B | 1,628 B | 22.58% |
| **Total** | 39,166 B | 1,111,055 B | 27,689 B | 11,477 B | 29.30% |

## Method

Node.js v24.11.1, Brotli 1.1.0, quality 11, other encoder settings at Node defaults. Each model gets an independent stream. The encoder checks that decoding restores the original VNG bytes. The baseline uses each PNGvoxel file as stored. Measurements exclude HTTP headers, packaging and GPU memory. See [HTTP delivery](DELIVERY.md) to check actual response sizes.

The [glass conformance vector](examples/glass.vng) is measured separately. Brotli takes 31 B for its 27 B payload. The precompressor keeps the smaller representation.

Run `node measure.mjs` for the console table or `node measure.mjs --markdown` to reproduce this report.
