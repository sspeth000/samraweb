// Browser boundary between Samra's Swift UI and the Rust .car parser.
// The archive stays local: File bytes are passed directly to WebAssembly.
export function installSamraBridge(parser) {
  let archive = null;
  let assetsById = new Map();
  let currentPreviewURL = null;

  const report = (callback, value) => {
    if (typeof callback === "function") callback(JSON.stringify(value));
  };
  const fail = (callback, error) => {
    const message = error instanceof Error ? (error.stack || error.message) : String(error);
    if (typeof callback === "function") callback(message);
  };

  globalThis.SamraBrowser = {
    async openFile(file, onSuccess, onError) {
      try {
        if (!file) throw new Error("No .car file was selected.");
        if (!parser?.SamraArchive?.fromBytes) {
          throw new Error("The Rust asset-catalog parser is not available.");
        }

        const bytes = new Uint8Array(await file.arrayBuffer());
        const loadedArchive = parser.SamraArchive.fromBytes(bytes);
        const documentInfo = loadedArchive.documentInfo();
        const assets = loadedArchive.listAssets();
        const entries = loadedArchive.listEntrySummaries();
        const entriesById = new Map(entries.map((entry) => [entry.id, entry]));

        archive = loadedArchive;
        assetsById = new Map(assets.map((asset) => [asset.id, {
          ...asset,
          entry: asset.legacy_entry_id ? (entriesById.get(asset.legacy_entry_id) || null) : null,
        }]));

        report(onSuccess, {
          fileName: file.name || "Untitled.car",
          fileSize: file.size || bytes.byteLength,
          documentInfo,
          assets: Array.from(assetsById.values()),
        });
      } catch (error) {
        fail(onError, error);
      }
    },

    preview(assetId, onSuccess, onError) {
      try {
        if (!archive) throw new Error("Open an asset catalog first.");
        const asset = assetsById.get(assetId);
        if (!asset) throw new Error("The selected rendition could not be found.");

        const rendition = archive.getRenditionInfo({ assetId });
        let preview = { kind: "none", message: "No preview is available for this rendition." };

        if (asset.legacy_entry_id) {
          const payload = archive.getDisplayPayload(asset.legacy_entry_id);

          if (payload.preview_strategy === "img-binary" || payload.preview_strategy === "document") {
            if (currentPreviewURL) URL.revokeObjectURL(currentPreviewURL);
            currentPreviewURL = URL.createObjectURL(
              new Blob([payload.bytes], { type: payload.mime_type || "application/octet-stream" }),
            );
            preview = {
              kind: payload.preview_strategy === "document" ? "document" : "image",
              url: currentPreviewURL,
              mimeType: payload.mime_type,
            };
          } else if (payload.preview_strategy === "canvas-rgba") {
            const canvas = document.createElement("canvas");
            canvas.width = payload.width;
            canvas.height = payload.height;
            const context = canvas.getContext("2d");
            if (!context) throw new Error("The browser could not create an image preview.");
            context.putImageData(
              new ImageData(new Uint8ClampedArray(payload.rgba), payload.width, payload.height),
              0,
              0,
            );
            preview = { kind: "image", url: canvas.toDataURL("image/png"), mimeType: "image/png" };
          } else if (payload.preview_strategy === "color-swatch") {
            preview = { kind: "color", cssColor: payload.css_color, colorSpace: payload.color_space };
          } else if (payload.preview_strategy === "download-only") {
            preview = { kind: "none", message: "This rendition has data, but no browser preview is available." };
          }
        }

        report(onSuccess, { asset, rendition, preview });
      } catch (error) {
        fail(onError, error);
      }
    },
  };
}
