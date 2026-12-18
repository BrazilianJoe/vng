# Serving VNG with Brotli

[Brotli](https://www.rfc-editor.org/rfc/rfc7932.html) is a lossless compressor. Empty space and repeated colors in a VNG grid often produce repeated byte sequences that compress well. HTTP calls this content coding `br`. A browser that negotiated Brotli decodes the response before the page reads its body. The same [VNG parser](vng.mjs) works for both compressed and uncompressed responses.

## Build once

From the repository root with Node.js 24, run

```sh
node precompress.mjs examples/torch.vng examples/cottage.vng
```

The tool validates each file, compresses at quality 11, verifies the result by decompressing it, and writes a sibling `.vng.br` only when smaller. It refuses to overwrite existing outputs. Use a fresh staging directory for each build to avoid stale variants. Keep the original `.vng` available.

## Serve one public URL

For a request to `/models/torch.vng`, use HTTP [content negotiation](https://www.rfc-editor.org/rfc/rfc9110.html#section-12.5.3). Honor the client's encoding preferences, including `br;q=0` which excludes Brotli. When sending the precompressed file, the response includes

```http
Content-Type: application/octet-stream
Content-Encoding: br
Vary: Accept-Encoding
```

For clients accepting identity, send the original VNG bytes without a Content-Encoding header and keep `Vary: Accept-Encoding` on the negotiated URL. If setting Content-Length, use the size of the selected body on the wire. Use different strong ETags for distinct encoded variants. Avoid a second compression pass on the sidecar.

A host with automatic compression can instead accept just the raw file. Check its behavior for small responses and binary media types. Merely uploading a file ending in `.br` does not guarantee correct headers. Without Content-Encoding, [Fetch](https://fetch.spec.whatwg.org/#concept-http-network-fetch) will hand the compressed bytes to the application and VNG validation will fail.

## Verify the deployed bytes

In a new temporary directory, replace the URL with your deployed route. The first request inspects headers and the second asks curl to decode what it receives.

```sh
url=https://example.org/models/torch.vng
curl -fsS -D - -o /dev/null -H 'Accept-Encoding: br' "$url"
curl -fsS --compressed -H 'Accept-Encoding: br' "$url" -o decoded.vng
curl -fsS -H 'Accept-Encoding: identity' "$url" -o identity.vng
cmp decoded.vng identity.vng
```

Use curl with Brotli support. For Brotli delivery, confirm the first response includes `Content-Encoding: br`. A successful comparison by itself could also mean the server sent identity twice. Compare the decoded result with your original file as well.
