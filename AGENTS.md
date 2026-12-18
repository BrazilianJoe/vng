# Working on VNG

This repository contains the Voxel Network Graphics v1 draft, a browser and Node reference module, and offline delivery tools. Start with [SPEC.md](SPEC.md). Keep application rendering policy, game-specific metadata, bundles and transport negotiation separate from the file format.

## Compatibility

- Preserve the 11-byte header, X-fastest index order, explicit in-bounds cell-center origin and independent 1…64 dimensions.
- Keep air implicit. Preserve unused and duplicate colors, translucent RGBA and interior cells. Reject malformed input before returning views.
- Keep `vng.mjs` usable in a browser and a worker without Node imports, dependencies or a build step. Keep compression in the offline tooling.
- Any incompatible encoding needs a new version, documented migration and explicit reader dispatch. Never silently reinterpret a v1 fixture.

## Checks

From the repository root with Node.js 24, run

```sh
node --test vng.test.mjs
node measure.mjs
```

For changes to bytes or validation, add a positive or rejection vector and check all shipped pairs against the converter in [PNGvoxel](https://github.com/BrazilianJoe/pngvoxel). Convert to a fresh temporary path and compare VNG bytes. Preserve the glass conformance vector. For precompression changes, test fresh output, no-overwrite behavior and an input too small to benefit. Keep generated sidecars out of version control.

When reporting measurements, include the asset set, units, compressor parameters and software versions. Distinguish raw file bytes from encoded response bytes and GPU memory. Review README links, commands and tables after changes.
