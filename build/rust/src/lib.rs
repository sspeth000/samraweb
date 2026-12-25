//! Samra's browser-side asset catalog adapter.
//!
//! The original macOS app delegates .car decoding to AssetCatalogWrapper.
//! This crate provides the equivalent boundary for the browser build, backed
//! by the pure-Rust CarParser implementation. UI and document workflow remain
//! in Samra's Swift application.

use car_wasm::{
    ArchiveRuntime,
    api_types::{DecodeOptionsInput, TargetInput, VariantQueryInput},
};
use serde::Serialize;
use serde_json::Value;
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub struct SamraArchive {
    archive: ArchiveRuntime,
}

#[wasm_bindgen]
impl SamraArchive {
    /// Parse a local .car file supplied by the browser's File API.
    #[wasm_bindgen(js_name = fromBytes)]
    pub fn from_bytes(bytes: Box<[u8]>) -> Result<SamraArchive, JsValue> {
        let archive =
            ArchiveRuntime::load(bytes.into_vec()).map_err(|error| error.to_js_value())?;
        Ok(Self { archive })
    }

    /// Archive-level metadata, equivalent to the document information held
    /// by Samra's AssetCatalogInput.
    #[wasm_bindgen(js_name = documentInfo)]
    pub fn document_info(&self) -> Result<JsValue, JsValue> {
        to_js(&self.archive.document_info())
    }

    /// Every catalog facet/rendition, including non-image and unsupported
    /// rendition types. This is the source for Samra's rendition browser.
    #[wasm_bindgen(js_name = listAssets)]
    pub fn list_assets(&self) -> Result<JsValue, JsValue> {
        to_js(&self.archive.list_assets())
    }

    #[wasm_bindgen(js_name = listFacets)]
    pub fn list_facets(&self) -> Result<JsValue, JsValue> {
        to_js(&self.archive.list_facets())
    }

    #[wasm_bindgen(js_name = getAssetInfo)]
    pub fn get_asset_info(&self, asset_id: &str) -> Result<JsValue, JsValue> {
        let result = self
            .archive
            .get_asset_info(asset_id)
            .map_err(|error| error.to_js_value())?;
        to_js(&result)
    }

    #[wasm_bindgen(js_name = variantsFor)]
    pub fn variants_for(&self, asset_id: &str) -> Result<JsValue, JsValue> {
        let result = self
            .archive
            .variants_for(asset_id)
            .map_err(|error| error.to_js_value())?;
        to_js(&result)
    }

    #[wasm_bindgen(js_name = variantsForName)]
    pub fn variants_for_name(&self, name: &str) -> Result<JsValue, JsValue> {
        to_js(&self.archive.variants_for_name(name))
    }

    #[wasm_bindgen(js_name = bestVariantForName)]
    pub fn best_variant_for_name(&self, name: &str, query: JsValue) -> Result<JsValue, JsValue> {
        let query: VariantQueryInput = from_js_or_default(query)?;
        let result = self
            .archive
            .best_variant_for_name(name, query)
            .map_err(|error| error.to_js_value())?;
        to_js(&result)
    }

    /// Detailed rendition metadata, including TLV values and resolved
    /// InternalReference information used by the original rendition inspector.
    #[wasm_bindgen(js_name = getRenditionInfo)]
    pub fn get_rendition_info(&self, target: JsValue) -> Result<JsValue, JsValue> {
        let target: TargetInput = from_js(target)?;
        let result = self
            .archive
            .get_rendition_info(target)
            .map_err(|error| error.to_js_value())?;
        to_js(&result)
    }

    #[wasm_bindgen(js_name = renditionInfos)]
    pub fn rendition_infos(&self) -> Result<JsValue, JsValue> {
        to_js(&self.archive.rendition_infos())
    }

    #[wasm_bindgen(js_name = getRenditionRaw)]
    pub fn get_rendition_raw(&self, target: JsValue) -> Result<JsValue, JsValue> {
        let target: TargetInput = from_js(target)?;
        let result = self
            .archive
            .get_rendition_raw(target)
            .map_err(|error| error.to_js_value())?;
        to_js(&result)
    }

    #[wasm_bindgen(js_name = sourceBytes)]
    pub fn source_bytes(&self, target: JsValue) -> Result<JsValue, JsValue> {
        let target: TargetInput = from_js(target)?;
        let result = self
            .archive
            .source_bytes(target)
            .map_err(|error| error.to_js_value())?;
        to_js(&result)
    }

    #[wasm_bindgen(js_name = decodeData)]
    pub fn decode_data(&self, target: JsValue, options: JsValue) -> Result<JsValue, JsValue> {
        let target: TargetInput = from_js(target)?;
        let options: DecodeOptionsInput = from_js_or_default(options)?;
        let result = self
            .archive
            .decode_data(target, options)
            .map_err(|error| error.to_js_value())?;
        to_js(&result)
    }

    #[wasm_bindgen(js_name = rgbaBytes)]
    pub fn rgba_bytes(&self, target: JsValue, options: JsValue) -> Result<JsValue, JsValue> {
        let target: TargetInput = from_js(target)?;
        let options: DecodeOptionsInput = from_js_or_default(options)?;
        let result = self
            .archive
            .rgba_bytes(target, options)
            .map_err(|error| error.to_js_value())?;
        to_js(&result)
    }

    #[wasm_bindgen(js_name = pngBytes)]
    pub fn png_bytes(&self, target: JsValue, options: JsValue) -> Result<JsValue, JsValue> {
        let target: TargetInput = from_js(target)?;
        let options: DecodeOptionsInput = from_js_or_default(options)?;
        let result = self
            .archive
            .png_bytes(target, options)
            .map_err(|error| error.to_js_value())?;
        to_js(&result)
    }

    /// Original Samra export workflow: expose a safe export plan first,
    /// then request the bytes for individual planned outputs.
    #[wasm_bindgen(js_name = planExport)]
    pub fn plan_export(&self) -> Result<JsValue, JsValue> {
        to_js(&self.archive.plan_export())
    }

    #[wasm_bindgen(js_name = getExportPayload)]
    pub fn get_export_payload(&self, job_id: &str) -> Result<JsValue, JsValue> {
        let result = self
            .archive
            .get_export_payload(job_id)
            .map_err(|error| error.to_js_value())?;
        to_js(&result)
    }

    #[wasm_bindgen(js_name = diagnostics)]
    pub fn diagnostics(&self) -> Result<JsValue, JsValue> {
        to_js(&self.archive.diagnostics())
    }

    #[wasm_bindgen(js_name = diagnosticsSummary)]
    pub fn diagnostics_summary(&self) -> Result<JsValue, JsValue> {
        to_js(&self.archive.diagnostics_summary())
    }

    #[wasm_bindgen(js_name = archiveMetadata)]
    pub fn archive_metadata(&self) -> Result<JsValue, JsValue> {
        to_js(&self.archive.archive_metadata())
    }

    #[wasm_bindgen(js_name = listEntrySummaries)]
    pub fn list_entry_summaries(&self) -> Result<JsValue, JsValue> {
        to_js(&self.archive.list_entry_summaries())
    }

    #[wasm_bindgen(js_name = getDisplayPayload)]
    pub fn get_display_payload(&self, entry_id: &str) -> Result<JsValue, JsValue> {
        let result = self
            .archive
            .get_display_payload(entry_id)
            .map_err(|error| error.to_js_value())?;
        to_js(&result)
    }

    #[wasm_bindgen(js_name = getDownloadPayload)]
    pub fn get_download_payload(&self, entry_id: &str) -> Result<JsValue, JsValue> {
        let result = self
            .archive
            .get_download_payload(entry_id)
            .map_err(|error| error.to_js_value())?;
        to_js(&result)
    }

    #[wasm_bindgen(js_name = getThumbnailPayload)]
    pub fn get_thumbnail_payload(
        &self,
        entry_id: &str,
        max_dimension: Option<u32>,
    ) -> Result<JsValue, JsValue> {
        let result = self
            .archive
            .get_thumbnail_payload(entry_id, max_dimension)
            .map_err(|error| error.to_js_value())?;
        to_js(&result)
    }

    /// Compare rendition identity and content. A stable identity is the facet,
    /// rendition name, and CoreUI key tuple. Matching identities are then checked
    /// for metadata and source-payload changes instead of being blindly counted
    /// as unchanged by name alone.
    #[wasm_bindgen(js_name = diffAgainst)]
    pub fn diff_against(&self, other: &SamraArchive) -> Result<JsValue, JsValue> {
        let left = self.archive.list_assets();
        let right = other.archive.list_assets();
        let right_values = right.iter().map(to_json).collect::<Result<Vec<_>, _>>()?;
        let left_values = left.iter().map(to_json).collect::<Result<Vec<_>, _>>()?;
        let mut right_used = vec![false; right.len()];
        let mut added = Vec::new();
        let mut changed = Vec::new();
        let mut unchanged = 0usize;

        for (left_index, left_asset) in left.iter().enumerate() {
            let matched = right.iter().enumerate().find(|(index, item)| {
                !right_used[*index]
                    && item.facet_name == left_asset.facet_name
                    && item.rendition_name == left_asset.rendition_name
                    && item.key_values == left_asset.key_values
            });

            if let Some((right_index, right_asset)) = matched {
                right_used[right_index] = true;
                let mut before = right_values[right_index].clone();
                let mut after = left_values[left_index].clone();

                // Runtime row IDs and legacy entry IDs are positional. They are
                // not rendition content and can change when catalog ordering changes.
                for snapshot in [&mut before, &mut after] {
                    if let Some(object) = snapshot.as_object_mut() {
                        object.remove("id");
                        object.remove("legacy_entry_id");
                    }
                }

                let left_target = TargetInput {
                    asset_id: Some(left_asset.id.clone()),
                    key_values: None,
                };
                let right_target = TargetInput {
                    asset_id: Some(right_asset.id.clone()),
                    key_values: None,
                };
                let left_payload = self.archive.source_bytes(left_target).ok();
                let right_payload = other.archive.source_bytes(right_target).ok();
                let payload_changed = payload_changed(
                    left_payload.as_ref().map(|payload| payload.0.as_slice()),
                    right_payload.as_ref().map(|payload| payload.0.as_slice()),
                );

                if before != after || payload_changed {
                    let changed_fields = changed_field_names(&before, &after);
                    changed.push(RenditionChange {
                        before: right_values[right_index].clone(),
                        after: left_values[left_index].clone(),
                        changed_fields,
                        payload_changed,
                    });
                } else {
                    unchanged += 1;
                }
            } else {
                added.push(left_values[left_index].clone());
            }
        }

        let removed = right_values
            .into_iter()
            .enumerate()
            .filter_map(|(index, asset)| (!right_used[index]).then_some(asset))
            .collect::<Vec<_>>();

        to_js(&CatalogDiff {
            added,
            removed,
            changed,
            unchanged,
            left_count: left.len(),
            right_count: right.len(),
        })
    }
}

fn changed_field_names(before: &Value, after: &Value) -> Vec<String> {
    let mut names = Vec::new();
    let before_object = before.as_object();
    let after_object = after.as_object();
    if let (Some(before_object), Some(after_object)) = (before_object, after_object) {
        for key in before_object.keys().chain(after_object.keys()) {
            if names.contains(key) {
                continue;
            }
            if before_object.get(key) != after_object.get(key) {
                names.push(key.clone());
            }
        }
    }
    names.sort();
    names
}

fn payload_changed(left: Option<&[u8]>, right: Option<&[u8]>) -> bool {
    match (left, right) {
        (Some(left), Some(right)) => left != right,
        _ => false,
    }
}

#[cfg(test)]
mod tests {
    use super::{changed_field_names, payload_changed};
    use serde_json::json;

    #[test]
    fn detects_changed_metadata_fields() {
        let before = json!({"width": 100, "height": 100});
        let after = json!({"width": 200, "height": 100});

        assert_eq!(changed_field_names(&before, &after), vec!["width"]);
    }

    #[test]
    fn compares_available_payload_bytes() {
        assert!(payload_changed(Some(b"before"), Some(b"after")));
        assert!(!payload_changed(Some(b"same"), Some(b"same")));
        assert!(!payload_changed(None, Some(b"unsupported")));
        assert!(!payload_changed(Some(b"unsupported"), None));
        assert!(!payload_changed(None, None));
    }
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct RenditionChange {
    before: Value,
    after: Value,
    changed_fields: Vec<String>,
    payload_changed: bool,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct CatalogDiff {
    added: Vec<Value>,
    removed: Vec<Value>,
    changed: Vec<RenditionChange>,
    unchanged: usize,
    left_count: usize,
    right_count: usize,
}

fn to_json<T: Serialize>(value: &T) -> Result<Value, JsValue> {
    serde_json::to_value(value)
        .map_err(|error| JsValue::from_str(&format!("Unable to serialize rendition: {error}")))
}

fn to_js<T: Serialize>(value: &T) -> Result<JsValue, JsValue> {
    value
        .serialize(
            &serde_wasm_bindgen::Serializer::new()
                .serialize_maps_as_objects(true)
                .serialize_missing_as_null(true),
        )
        .map_err(|error| JsValue::from_str(&format!("Unable to serialize catalog data: {error}")))
}

fn from_js<T: serde::de::DeserializeOwned>(value: JsValue) -> Result<T, JsValue> {
    serde_wasm_bindgen::from_value(value)
        .map_err(|error| JsValue::from_str(&format!("Invalid parser argument: {error}")))
}

fn from_js_or_default<T: serde::de::DeserializeOwned + Default>(
    value: JsValue,
) -> Result<T, JsValue> {
    if value.is_undefined() || value.is_null() {
        Ok(T::default())
    } else {
        from_js(value)
    }
}
