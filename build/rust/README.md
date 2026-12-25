# Samra Rust asset-catalog bridge

This crate is the browser-side equivalent of the original macOS app's
`AssetCatalogWrapper` boundary. It does not replace Samra's Swift application
or its UI. Swift remains responsible for the app workflow; this Rust/WASM
module owns Apple `.car` parsing, rendition inspection, decoding, diagnostics,
export planning, and catalog comparison.

## Source mapping

| Original Samra component | Browser implementation |
| --- | --- |
| `AssetCatalogInput.init(fileURL:)` | `SamraArchive.fromBytes()` |
| `RenditionCollection` | `listAssets()`, `listFacets()`, `renditionInfos()` |
| `RenditionInformationView` | `getRenditionInfo()`, `decodeData()`, `pngBytes()` |
| `RenditionListViewController` | `listAssets()`, `listEntrySummaries()`, `getDisplayPayload()` |
| `extractutil/main.swift` | `planExport()`, `getExportPayload()` |
| `AssetCatalogDiffSelectionViewController` | `diffAgainst()` |

The parser is pinned to the MIT-licensed
[CarParser](https://github.com/skytoup/car-parser) revision
`207252c8cef506d2108fc73820a3f7c7fb1a157e`. Its pure-Rust implementation is
compiled to WebAssembly; the browser reads local file bytes and never uploads
the archive.

## Build

From this directory:

```sh
rustup target add wasm32-unknown-unknown
cargo install wasm-pack --locked
wasm-pack build . --target web --release --out-dir pkg --no-opt
```

The generated JavaScript/WASM package is a build artifact. Keep source code in
`build/rust`, generated declarations in `build/typescript`, and deployable
browser assets in `web/wasm/car-parser`.
