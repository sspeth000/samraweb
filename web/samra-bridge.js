// Browser boundary between Samra's Swift UI and the Rust .car parser.
// The archive stays local: File bytes are passed directly to WebAssembly.
export function installSamraBridge(parser) {
  let archive = null;
  let assetsById = new Map();
  let currentPreviewURL = null;
  let currentPreviewExports = null;
  let thumbnailCache = new Map();
  let archiveFileName = "Samra.car";
  let previewRequestSequence = 0;
  let openRequestSequence = 0;
  let currentPreviewAssetId = null;

  const clearPreview = () => {
    if (currentPreviewURL?.startsWith("blob:")) URL.revokeObjectURL(currentPreviewURL);
    currentPreviewURL = null;
    currentPreviewExports = null;
    currentPreviewAssetId = null;
  };

  const asBytes = (value) => {
    if (value instanceof Uint8Array) return value;
    if (value instanceof ArrayBuffer) return new Uint8Array(value);
    if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
    if (Array.isArray(value)) return Uint8Array.from(value);
    throw new Error("The parser returned an unsupported byte buffer.");
  };
  const safeFileName = (value, fallback = "rendition.bin") => {
    const name = String(value || fallback).replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").trim();
    return name || fallback;
  };
  const triggerBlobDownload = (blob, fileName) => {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = safeFileName(fileName);
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };
  const triggerDownload = (bytes, mimeType, fileName) => {
    const blob = new Blob([asBytes(bytes)], { type: mimeType || "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = safeFileName(fileName);
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };
  const crc32 = (bytes) => {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      crc ^= bytes[i];
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
    return (crc ^ 0xffffffff) >>> 0;
  };
  const write16 = (view, offset, value) => view.setUint16(offset, value, true);
  const write32 = (view, offset, value) => view.setUint32(offset, value >>> 0, true);
  const makeZip = (files) => {
    const encoder = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;
    for (const file of files) {
      const name = encoder.encode(file.path);
      const bytes = asBytes(file.bytes);
      if (bytes.length > 0xffffffff || offset > 0xffffffff) throw new Error("This catalog is too large for a standard ZIP archive.");
      const checksum = crc32(bytes);
      const local = new Uint8Array(30 + name.length);
      const lv = new DataView(local.buffer);
      write32(lv, 0, 0x04034b50); write16(lv, 4, 20); write16(lv, 6, 0x0800);
      write16(lv, 8, 0); write16(lv, 10, 0); write16(lv, 12, 0x21);
      write32(lv, 14, checksum); write32(lv, 18, bytes.length); write32(lv, 22, bytes.length);
      write16(lv, 26, name.length); write16(lv, 28, 0); local.set(name, 30);
      localParts.push(local, bytes);
      const central = new Uint8Array(46 + name.length);
      const cv = new DataView(central.buffer);
      write32(cv, 0, 0x02014b50); write16(cv, 4, 20); write16(cv, 6, 20);
      write16(cv, 8, 0x0800); write16(cv, 10, 0); write16(cv, 12, 0); write16(cv, 14, 0x21);
      write32(cv, 16, checksum); write32(cv, 20, bytes.length); write32(cv, 24, bytes.length);
      write16(cv, 28, name.length); write16(cv, 30, 0); write16(cv, 32, 0);
      write16(cv, 34, 0); write16(cv, 36, 0); write32(cv, 38, 0); write32(cv, 42, offset);
      central.set(name, 46); centralParts.push(central);
      offset += local.length + bytes.length;
    }
    if (files.length > 0xffff || offset > 0xffffffff) throw new Error("This catalog exceeds standard ZIP archive limits.");
    const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
    const end = new Uint8Array(22);
    const ev = new DataView(end.buffer);
    write32(ev, 0, 0x06054b50); write16(ev, 4, 0); write16(ev, 6, 0);
    write16(ev, 8, files.length); write16(ev, 10, files.length);
    write32(ev, 12, centralSize); write32(ev, 16, offset); write16(ev, 20, 0);
    return new Blob([...localParts, ...centralParts, end], { type: "application/zip" });
  };

  const report = (callback, value) => {
    if (typeof callback === "function") callback(JSON.stringify(value));
  };
  const fail = (callback, error) => {
    const message = error instanceof Error ? (error.stack || error.message) : String(error);
    if (typeof callback === "function") callback(message);
  };

  globalThis.SamraBrowser = {
    async openFile(file, onSuccess, onError) {
      const requestId = ++openRequestSequence;
      previewRequestSequence++;
      try {
        if (!file) throw new Error("No .car file was selected.");
        if (!parser?.SamraArchive?.fromBytes) {
          throw new Error("The Rust asset-catalog parser is not available.");
        }

        clearPreview();
        for (const cached of thumbnailCache.values()) {
          if (cached?.url?.startsWith("blob:")) URL.revokeObjectURL(cached.url);
        }
        thumbnailCache.clear();
        const bytes = new Uint8Array(await file.arrayBuffer());
        if (requestId !== openRequestSequence) return;
        const loadedArchive = parser.SamraArchive.fromBytes(bytes);
        const documentInfo = loadedArchive.documentInfo();
        const assets = loadedArchive.listAssets();
        const entries = loadedArchive.listEntrySummaries();
        const entriesById = new Map(entries.map((entry) => [entry.id, entry]));

        archive = loadedArchive;
        archiveFileName = file.name || "Samra.car";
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

    async compareFiles(leftFile, rightFile, onSuccess, onError) {
      try {
        if (!leftFile || !rightFile) throw new Error("Choose both asset catalogs before starting the comparison.");
        if (!parser?.SamraArchive?.fromBytes) throw new Error("The Rust asset-catalog parser is not available.");

        const [leftBytes, rightBytes] = await Promise.all([
          leftFile.arrayBuffer(),
          rightFile.arrayBuffer(),
        ]);
        const leftArchive = parser.SamraArchive.fromBytes(new Uint8Array(leftBytes));
        const rightArchive = parser.SamraArchive.fromBytes(new Uint8Array(rightBytes));
        if (typeof leftArchive.diffAgainst !== "function") {
          throw new Error("This parser build does not include catalog comparison. Reload Samra to update it.");
        }

        const diff = leftArchive.diffAgainst(rightArchive);
        report(onSuccess, {
          leftFileName: leftFile.name || "Left catalog",
          rightFileName: rightFile.name || "Right catalog",
          ...diff,
        });
      } catch (error) {
        fail(onError, error);
      }
    },

    downloadEntry(entryId, onSuccess, onError) {
      try {
        if (!archive) throw new Error("Open an asset catalog first.");
        const payload = archive.getDownloadPayload(entryId);
        triggerDownload(payload.bytes, payload.mime_type, payload.suggested_file_name || ("rendition." + (payload.suggested_extension || "bin")));
        report(onSuccess, { fileName: payload.suggested_file_name, mimeType: payload.mime_type, preservesOriginalFormat: payload.preserves_original_format });
      } catch (error) { fail(onError, error); }
    },

    exportAll(onSuccess, onError) {
      try {
        if (!archive) throw new Error("Open an asset catalog first.");
        const plan = archive.planExport();
        const jobs = Array.isArray(plan.jobs) ? plan.jobs : [];
        if (jobs.length === 0) throw new Error("There are no supported files to export from this catalog.");
        const files = jobs.map((job) => {
          const payload = archive.getExportPayload(job.id);
          return { path: payload.relative_path, bytes: payload.bytes };
        });
        const zip = makeZip(files);
        const baseName = archiveFileName.replace(/\.car$/i, "") || "Samra";
        const url = URL.createObjectURL(zip);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = safeFileName(baseName + "-export.zip");
        anchor.style.display = "none";
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
        report(onSuccess, { fileCount: files.length, skippedCount: Array.isArray(plan.skipped) ? plan.skipped.length : 0, canonicalCoalesced: plan.canonical_coalesced || 0 });
      } catch (error) { fail(onError, error); }
    },

    async copyName(name, onSuccess, onError) {
      try {
        if (!navigator.clipboard?.writeText) throw new Error("Clipboard text access is unavailable in this browser context.");
        await navigator.clipboard.writeText(String(name || ""));
        report(onSuccess, { copied: "name" });
      } catch (error) { fail(onError, error); }
    },

    copyPreviewImage(onSuccess, onError) {
      try {
        const png = currentPreviewExports?.png;
        if (!png) throw new Error("The selected image preview could not be prepared for copying.");
        if (!navigator.clipboard?.write || typeof ClipboardItem === "undefined") {
          throw new Error("This Safari version does not support copying image data. Try updating Safari.");
        }
        // Start the clipboard write inside the original tap. Safari may reject it
        // if clipboard.write is delayed until after asynchronous image decoding.
        const write = navigator.clipboard.write([
          new ClipboardItem({ "image/png": png }),
        ]);
        write.then(
          () => report(onSuccess, { copied: "image" }),
          (error) => fail(onError, error),
        );
      } catch (error) { fail(onError, error); }
    },

    savePreviewAs(format, fileName, onSuccess, onError) {
      try {
        const isJPEG = String(format).toLowerCase() === "jpeg";
        const blob = isJPEG ? currentPreviewExports?.jpeg : currentPreviewExports?.png;
        if (!blob) throw new Error("The selected image preview could not be prepared for export.");
        const mime = isJPEG ? "image/jpeg" : "image/png";
        const name = safeFileName(fileName || ("rendition." + (isJPEG ? "jpg" : "png")));

        // iOS Safari may preview image/* Blob URLs and surface its share UI
        // instead of treating them as downloads. Keep the real file extension,
        // but serve the bytes as a generic binary download like an attachment.
        const downloadBlob = new Blob([blob], { type: "application/octet-stream" });
        triggerBlobDownload(downloadBlob, name);
        report(onSuccess, { format: mime, fileName: name, method: "download" });
      } catch (error) { fail(onError, error); }
    },

    thumbnail(assetId, onSuccess, onError) {
      try {
        if (!archive) throw new Error("Open an asset catalog first.");
        const asset = assetsById.get(assetId);
        if (!asset) throw new Error("The selected rendition could not be found.");
        if (thumbnailCache.has(assetId)) {
          report(onSuccess, thumbnailCache.get(assetId));
          return;
        }

        let result = { kind: "none" };
        if (asset.legacy_entry_id) {
          const payload = archive.getDisplayPayload(asset.legacy_entry_id);
          if (payload.preview_strategy === "img-binary" || payload.preview_strategy === "document") {
            const blob = new Blob([asBytes(payload.bytes)], { type: payload.mime_type || "application/octet-stream" });
            result = { kind: "image", url: URL.createObjectURL(blob) };
          } else if (payload.preview_strategy === "canvas-rgba") {
            const canvas = document.createElement("canvas");
            canvas.width = payload.width;
            canvas.height = payload.height;
            const context = canvas.getContext("2d");
            if (!context) throw new Error("The browser could not create a thumbnail.");
            context.putImageData(new ImageData(new Uint8ClampedArray(payload.rgba), payload.width, payload.height), 0, 0);
            result = { kind: "image", url: canvas.toDataURL("image/png") };
          } else if (payload.preview_strategy === "color-swatch") {
            result = { kind: "color", cssColor: payload.css_color || "transparent" };
          }
        }
        thumbnailCache.set(assetId, result);
        report(onSuccess, result);
      } catch (error) { fail(onError, error); }
    },

    async preview(assetId, onSuccess, onError) {
      try {
        if (!archive) throw new Error("Open an asset catalog first.");
        const asset = assetsById.get(assetId);
        if (!asset) throw new Error("The selected rendition could not be found.");

        const requestId = ++previewRequestSequence;
        currentPreviewAssetId = assetId;
        clearPreview();
        currentPreviewAssetId = assetId;
        let localPreviewURL = null;
        const rendition = archive.getRenditionInfo({ assetId });
        let preview = { kind: "none", message: "No preview is available for this rendition." };

        if (asset.legacy_entry_id) {
          const payload = archive.getDisplayPayload(asset.legacy_entry_id);

          if (payload.preview_strategy === "img-binary" || payload.preview_strategy === "document") {
            localPreviewURL = URL.createObjectURL(
              new Blob([payload.bytes], { type: payload.mime_type || "application/octet-stream" }),
            );
            currentPreviewURL = localPreviewURL;
            preview = {
              kind: payload.preview_strategy === "document" ? "document" : "image",
              url: localPreviewURL,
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
            localPreviewURL = canvas.toDataURL("image/png");
            currentPreviewURL = localPreviewURL;
            preview = { kind: "image", url: localPreviewURL, mimeType: "image/png" };
          } else if (payload.preview_strategy === "color-swatch") {
            preview = { kind: "color", cssColor: payload.css_color, colorSpace: payload.color_space };
          } else if (payload.preview_strategy === "download-only") {
            preview = { kind: "none", message: "This rendition has data, but no browser preview is available." };
          }
        }

        if (preview.kind === "image" && localPreviewURL) {
          try {
            const source = await fetch(localPreviewURL);
            if (!source.ok) throw new Error("Preview image could not be read.");
            const sourceBlob = await source.blob();
            if (requestId !== previewRequestSequence || assetId !== currentPreviewAssetId) {
              if (localPreviewURL?.startsWith("blob:")) URL.revokeObjectURL(localPreviewURL);
              return;
            }
            const image = new Image();
            const temporaryURL = URL.createObjectURL(sourceBlob);
            image.src = temporaryURL;
            try { await image.decode(); } finally { URL.revokeObjectURL(temporaryURL); }
            const canvas = document.createElement("canvas");
            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;
            const context = canvas.getContext("2d");
            if (!context) throw new Error("Canvas image export is unavailable.");
            context.drawImage(image, 0, 0);
            const encode = (mime, quality) => new Promise((resolve, reject) => {
              canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error(mime + " encoding failed.")), mime, quality);
            });
            const [png, jpeg] = await Promise.all([
              encode("image/png"),
              encode("image/jpeg", 0.96),
            ]);
            if (requestId !== previewRequestSequence || assetId !== currentPreviewAssetId) {
              if (localPreviewURL?.startsWith("blob:")) URL.revokeObjectURL(localPreviewURL);
              return;
            }
            currentPreviewExports = { png, jpeg };
          } catch (exportError) {
            console.warn("Samra image export preparation failed:", exportError);
          }
        }

        if (requestId !== previewRequestSequence || assetId !== currentPreviewAssetId) {
          if (localPreviewURL?.startsWith("blob:")) URL.revokeObjectURL(localPreviewURL);
          return;
        }
        report(onSuccess, { asset, rendition, preview });
      } catch (error) {
        fail(onError, error);
      }
    },
  };
}
