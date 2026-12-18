# Voxel Network Graphics · v1 draft

**Status** · Proposed interchange format for a single colored voxel brick. The file extension is `.vng`. This document defines the decoded file bytes. Uppercase **MUST**, **MUST NOT** and **SHOULD** identify requirements, prohibitions and recommendations.

## 1. Binary layout

Offsets are zero-based. All fields and samples are unsigned octets. Writers MUST emit the fields below in order with no padding, embedded compression, checksum, optional fields or trailing data. A reader MUST reject a violation of this layout or the constraints below.

| Byte offset | Byte count | Contents |
|---|---:|---|
| 0 | 3 | ASCII `VNG`, hexadecimal `56 4E 47` |
| 3 | 1 | Version, hexadecimal `01` |
| 4 | 3 | Width W, height H, depth D |
| 7 | 3 | Origin Ox, Oy, Oz |
| 10 | 1 | N, the number of stored colors, 0 through 255 |
| 11 | 4N | Ordered RGBA entries for slots 1 through N |
| 11 + 4N | W × H × D | Dense array of cell indices |

The exact file length MUST equal `11 + 4N + W × H × D`. Valid lengths run from 12 to 263,175 bytes inclusive. Implementations SHOULD use at least 32-bit arithmetic for lengths and offsets.

## 2. Coordinates and placement

W, H and D MUST each be in 1…64 inclusive. Each axis is independent. Cell coordinates begin at zero. In the matching slice sheet, +X points right, +Y down and +Z moves upward from the bottom XY slice. X varies fastest, then Y, then Z. For an in-bounds cell the offsets are

```text
array index = x + W × (y + H × z)
file offset = 11 + 4N + array index
```

The origin MUST be present, with `Ox < W`, `Oy < H` and `Oz < D`. It specifies the **center** of a cell, which may be air. Relative to the pivot the center of cell (x,y,z) is (x−Ox,y−Oy,z−Oz) in voxel units. Faces are half a unit from the cell center. An editor may default to (floor(W/2),floor(H/2),0). Any change of basis SHOULD transform the pivot and geometry together. World position, rotation and scale are external.

## 3. Color and occupancy

Slot 0 is implicit air with RGBA (0,0,0,0). Writers MUST NOT serialize it as a palette entry. For slot i in 1…N, read red, green, blue and alpha at offset `11 + 4 × (i−1)`. The RGB bytes use sRGB with straight, unassociated color. Alpha is linear opacity, 1…254 for translucent colors and 255 for opaque. A stored alpha of 0 is invalid even in an unused slot.

Every index MUST be in 0…N. Any nonzero index is occupied. When N is 0 every index MUST be zero. The palette may contain unused entries, duplicate RGBA entries or identical RGB triples with different alpha. Lossless converters MUST preserve entry count, slot order, component bytes, origin, dimensions and every cell including hidden interior cells. A GPU lookup table indexed directly by the grid needs an extra transparent entry at slot 0.

## 4. Reader requirements

1. Require the complete 11-byte header, exact magic and version. Reject unknown versions.
2. Check dimensions and origin. Compute the required length and reject truncation or excess bytes.
3. Reject stored zero alpha and indices beyond N before exposing the model.

The file contains no integrity check. Applications handling untrusted data SHOULD bound the input stream before buffering, including a limit of 263,175 bytes on the decoded body. Validate transport integrity separately. Future incompatible layouts require a new version byte. No scene manifest can override the fields within a v1 brick.

Transport compression is optional. With HTTP content coding, the byte offsets and length above apply **after** decoding all content codings. See [HTTP delivery](DELIVERY.md).

## 5. Conformance vectors

### Empty brick · 12 bytes

One cell with no stored colors, pivot (0,0,0).

```text
56 4E 47 01  01 01 01  00 00 00  00  00
```

### Blue glass · 27 bytes

[glass.vng](examples/glass.vng) and [glass.pngvoxel](examples/glass.pngvoxel) describe a 2 × 2 × 2 model with origin (1,0,0). The palette stores translucent blue and opaque blue. The pivot uses slot 2.

```text
56 4E 47 01  02 02 02  01 00 00  02
20 A0 F0 80  20 A0 F0 FF
00 02 02 00  01 01 01 01

Z = 0     Z = 1
0 2       1 1
2 0       1 1
```

Changing byte 14 to `00` or byte 26 to `03` MUST cause rejection. The [reference tests](vng.test.mjs) include both cases.
