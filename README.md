# Samra Web

**Samra** is a browser-based port of [Samra](https://github.com/antoinevanlaeys/Samra), a macOS-inspired application for exploring Apple asset catalogs. This project brings its asset-catalog workflow to the web using **Swift and Rust compiled to WebAssembly**.

🌐 **Live app:** https://sspeth000.github.io/samraweb/

## Features

- **Open Apple asset catalogs** — load a local `.car` file directly in the browser.
- **Browse renditions** — inspect the assets and rendition information contained in a catalog.
- **Preview assets** — view supported image, document, and color previews.
- **Download renditions** — save an individual supported rendition.
- **Export a catalog** — package supported extracted files into a ZIP archive.
- **Compare catalogs** — select two `.car` files and inspect their differences.
- **Responsive interface** — a macOS-inspired layout adapted for desktop, tablet, and mobile screens.

The exact files available for preview or export depend on the rendition formats supported by the parser. Unsupported entries may be skipped during export.

## Privacy

Samra Web processes the selected catalog locally in your browser. The file's bytes are passed to the Rust WebAssembly parser; the application does not upload the catalog to a server.

## How it works

Samra Web is split into three main pieces:

| Component | Responsibility |
| --- | --- |
| **Swift** | Builds the application interface and manages the browser-side workflow through JavaScriptKit. |
| **Rust + WebAssembly** | Parses Apple `.car` archives, inspects renditions, prepares previews and downloads, plans exports, and compares catalogs. |
| **JavaScript bridge** | Connects the Swift interface to the Rust parser and handles browser features such as file input, previews, clipboard operations, and ZIP downloads. |

The Rust parser is based on the [CarParser](https://github.com/skytoup/car-parser) project. See [`build/rust/README.md`](build/rust/README.md) for details about the Rust adapter and its source mapping.

## Use it

1. Open the [Samra Web app](https://sspeth000.github.io/samraweb/).
2. Choose **Open Assets File** and select a local `.car` file.
3. Browse the catalog and select a rendition to inspect its preview and information.
4. Use the available download or export actions to save supported assets.
5. Choose **Diff Catalogs** to compare two asset catalogs.

No account or server-side file upload is required.

## Project structure

```text
.
├── index.html                 # Browser entry point and startup sequence
├── site.webmanifest           # Web app metadata
├── web/
│   ├── samra-bridge.js        # Swift-to-Rust/browser integration
│   ├── assets/                # App icons and web assets
│   └── wasm/
│       ├── index.bundle.js    # Generated Swift WebAssembly application
│       ├── SamraWeb.wasm      # Generated Swift WebAssembly module
│       └── car-parser/        # Generated Rust parser package
├── build/
│   ├── swift/                 # Swift application source and package
│   ├── rust/                  # Rust asset-catalog adapter
│   └── typescript/            # Generated type declarations
└── .github/
    └── workflows/
        └── deploy-wasm.yml    # Build, publish, and deploy workflow
```

Generated WebAssembly files and declarations are build outputs. The source projects live under `build/swift` and `build/rust`.

## Build

The repository's GitHub Actions workflow builds and deploys the web application when changes are pushed to `main`. It tests and formats the Rust crate, builds the Rust parser for WebAssembly, builds the Swift WebAssembly application, assembles the browser assets, and deploys the result to GitHub Pages.

### Rust parser

Requirements: Rust, the `wasm32-unknown-unknown` target, and `wasm-pack`.

From `build/rust`:

```sh
rustup target add wasm32-unknown-unknown
cargo install wasm-pack --locked
wasm-pack build . --target web --release --out-dir pkg --no-opt
```

### Swift application

The Swift package is in `build/swift` and uses Swift 6.4.4 with the matching WebAssembly SDK in the deployment workflow.

```sh
cd build/swift
swift package --swift-sdk swift-6.4.4-RELEASE_wasm js -c release
```

The deployment workflow performs the remaining bundling and asset-assembly steps. See [`.github/workflows/deploy-wasm.yml`](.github/workflows/deploy-wasm.yml) for the complete build process.

## Credits

- **Original Samra:** [Antoine (formerly known as Serena)](https://github.com/antoinevanlaeys)
- **Web port:** Sebastian
- **Rust asset-catalog parser:** [CarParser](https://github.com/skytoup/car-parser)

Samra Web is an independent browser port. Refer to the source projects and their licenses for the applicable licensing terms.
