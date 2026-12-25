/* tslint:disable */
/* eslint-disable */
/** Browser API data. Binary fields are Uint8Array and tags retain their raw values. */
export type TargetInput = { assetId: string; keyValues?: never } | { keyValues: number[]; assetId?: never };
export type OrientationInput = "ignore" | "apply-exif";
export interface DecodeOptionsInput { maxOutputBytes?: number; orientationPolicy?: OrientationInput }
export interface VariantQueryInput { scale?: number; idiom?: number; displayGamut?: number; appearance?: number; localization?: number; horizontalSizeClass?: number; verticalSizeClass?: number }
export interface NamedTag<T = number> { name: string; tag: T }
export interface AttributeInfo {
    name: NamedTag<number>;
    value: number;
}
export interface AttributesInfo {
    scale: number | null;
    idiom: number | null;
    display_gamut: number | null;
    appearance: number | null;
    localization: number | null;
    horizontal_size_class: number | null;
    vertical_size_class: number | null;
    all: (AttributeInfo)[];
    unknown: (AttributeInfo)[];
}
export interface RectInfo {
    x: number;
    y: number;
    width: number;
    height: number;
}
export interface MetricInfo {
    width: number;
    height: number;
}
export interface MetricsInfo {
    top_right_inset: MetricInfo;
    bottom_left_inset: MetricInfo;
    image_size: MetricInfo;
}
export interface ReferenceInfo {
    x: number;
    y: number;
    width: number;
    height: number;
    layout: number;
    key_byte_len: number;
}
export interface UnknownTlvInfo {
    tag: number;
    byte_len: number;
}
export interface MetadataInfo {
    slices: (RectInfo)[];
    metrics: MetricsInfo | null;
    uti: string | null;
    exif_orientation: NamedTag | null;
    bytes_per_row: number | null;
    reference: ReferenceInfo | null;
    unknown: (UnknownTlvInfo)[];
}
export interface FlagsInfo {
    is_header_flagged_fpo: boolean;
    is_excluded_from_contrast_filter: boolean;
    is_vector_based: boolean;
    is_opaque: boolean;
    bitmap_encoding: number;
    opt_out_of_thinning: boolean;
    is_flippable: boolean;
    is_tintable: boolean;
    preserved_vector_representation: boolean;
}
export interface PayloadInfo {
    rendition_name: string;
    kind: AssetKind;
    payload_kind: PayloadKind;
    width: number;
    height: number;
    scale: number;
    layout: NamedTag;
    encoding: NamedTag<[number, number, number, number]>;
    color_model: NamedTag;
    compression: NamedTag | null;
    key_values: (number)[];
    effective_layout: number;
    crops: (RectInfo)[];
}
export interface AssetInfo {
    id: string;
    facet_name: string;
    rendition_name: string;
    kind: AssetKind;
    payload_kind: PayloadKind;
    width: number;
    height: number;
    scale: number;
    layout: NamedTag;
    encoding: NamedTag<[number, number, number, number]>;
    color_model: NamedTag;
    compression: NamedTag | null;
    attributes: AttributesInfo;
    metadata: MetadataInfo;
    variant_count: number;
    resolved_payload: PayloadInfo | null;
    key_values: (number)[];
    rendition_kind: RenditionKind;
    flags: FlagsInfo;
    legacy_entry_id: string | null;
}
export interface VariantInfo {
    asset_id: string;
    facet_name: string;
    rendition_name: string;
    kind: AssetKind;
    payload_kind: PayloadKind;
    width: number;
    height: number;
    scale: number;
    layout: NamedTag;
    encoding: NamedTag<[number, number, number, number]>;
    compression: NamedTag | null;
    attributes: AttributesInfo;
    key_values: (number)[];
}
export interface ItemInfo {
    attributes: AttributesInfo;
    rendition_name: string;
    width: number;
    height: number;
    scale: number;
    layout: NamedTag;
    encoding: NamedTag<[number, number, number, number]>;
    color_model: NamedTag;
    compression: NamedTag | null;
    rendition_kind: RenditionKind;
    flags: FlagsInfo;
    metadata: MetadataInfo;
    key_values: (number)[];
    payload_byte_len: number;
}
export interface ResolvedInfo {
    source: ItemInfo;
    effective_layout: number;
    crops: (RectInfo)[];
}
export interface RenditionDetails {
    asset_ids: (string)[];
    facet_names: (string)[];
    logical: ItemInfo;
    resolved: ResolvedInfo | null;
    reference_error: ReferenceErrorInfo | null;
    stable_view: StableRenditionInfo | null;
}
export interface DiagnosticEntryInfo {
    facet_name: string;
    rendition_name: string;
    key_values: (number)[];
    width: number;
    height: number;
    scale: number;
    layout: NamedTag;
    encoding: NamedTag<[number, number, number, number]>;
    color_model: NamedTag;
    rendition_kind: RenditionKind;
    compression: NamedTag | null;
    asset_kind: AssetKind;
    tlv: MetadataInfo;
    issues: (DiagnosticIssueInfo)[];
}
export interface DiagnosticsTotalsInfo {
    facets: number;
    entries: number;
    supported_outputs: number;
    unsupported_outputs: number;
    internal_references: number;
    unresolved_references: number;
    unknown_renditions: number;
    unknown_tlvs: number;
}
export interface DiagnosticsInfo {
    totals: DiagnosticsTotalsInfo;
    entries: (DiagnosticEntryInfo)[];
}
export interface MultisizeEntryInfo {
    width: number;
    height: number;
    index: number;
    idiom: NamedTag<number>;
}
export interface RgbaBytes {
    width: number;
    height: number;
    rgba: Uint8Array;
}
export interface PngBytes {
    width: number;
    height: number;
    bytes: Uint8Array;
}
export interface ExportJobInfo {
    id: string;
    relative_path: string;
    format: ExportFormat;
    logical_facet_name: string;
    logical_key_values: (number)[];
    payload_key_values: (number)[];
    output_identity: OutputIdentityInfo;
    crops: (RectInfo)[];
}
export interface OutputIdentityInfo {
    kind: "canonical-source-output" | "variant-output";
    facet_name: string;
    key_values: (number)[];
}
export interface ExportSkipInfo {
    facet_name: string;
    rendition_name: string;
    reason: "unsupported-payload" | "unsafe-facet-path" | "unsafe-file-name";
}
export interface ExportPlanInfo {
    jobs: (ExportJobInfo)[];
    skipped: (ExportSkipInfo)[];
    canonical_coalesced: number;
}
export interface ExportPayload {
    relative_path: string;
    format: ExportFormat;
    mime_type: string;
    bytes: Uint8Array;
}
export interface ArchiveHeaderInfo {
    coreui_version: number;
    storage_version: number;
    storage_timestamp: number;
    rendition_count: number;
    main_version_string: string;
    version_string: string;
    uuid: [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number];
    associated_checksumag: number;
    schema_version: number;
    color_space: NamedTag;
    key_semantics: number;
}
export interface ExtendedMetadataInfo {
    thinning_args: string;
    deployment_platform_version: string;
    deployment_platform: string;
    authoring_tool: string;
}
export interface AppearanceKeyInfo {
    name: string;
    bytes: Uint8Array;
}
export interface KeyFormatInfo {
    version: number;
    max_count: number;
    attribute_types: (NamedTag<number>)[];
}
export interface ArchiveMetadataInfo {
    header: ArchiveHeaderInfo;
    extended_metadata: ExtendedMetadataInfo;
    appearance_keys: (AppearanceKeyInfo)[];
    key_format: KeyFormatInfo;
}
export interface FacetInfo {
    name: string;
    x: number;
    y: number;
    attributes: (AttributeInfo)[];
    asset_ids: (string)[];
}
export interface BitmapListInfo {
    bitmap_count: number;
    zero: number;
    rendition_length: number;
}
export interface CsiMetadataInfo {
    modification_time: number;
    layout_type: NamedTag;
    name: string;
}
export interface RenditionRaw {
    version: number;
    flags: FlagsInfo;
    width: number;
    height: number;
    scale_factor: number;
    encoding: NamedTag<[number, number, number, number]>;
    color_model: NamedTag;
    metadata: CsiMetadataInfo;
    tlv_length: number;
    bitmap_list: BitmapListInfo;
    tlv_data: (RawTlvInfo)[];
    rendition: RawPayloadInfo | null;
    attributes: (AttributeInfo)[];
    key_values: (number)[];
}
export interface ChunkHeaderInfo {
    tag: [number, number, number, number];
    arg2: number;
    arg3: number;
    height: number;
    raw_len: number;
}
export interface ChunkInfo {
    part_header: ChunkHeaderInfo | null;
    raw_data: Uint8Array;
}
export type ReferenceErrorInfo =
| { kind: "not-internal-reference" | "missing-reference-tlv" }
| { kind: "malformed-key"; byte_len: number }
| { kind: "unknown-attribute"; attr_id: number }
| { kind: "target-not-found" | "cycle"; key_values: number[] }
| { kind: "depth-limit"; max_depth: number };
export type DiagnosticIssueInfo =
| { kind: "unsupported-layout" | "unsupported-compression"; value: NamedTag }
| { kind: "unsupported-rendition-kind"; value: string }
| { kind: "unsupported-encoding"; value: NamedTag<[number, number, number, number]> }
| { kind: "unknown-rendition"; tag: [number, number, number, number]; byte_len: number }
| { kind: "unknown-tlv"; tag: number; byte_len: number }
| { kind: "unresolved-reference"; error: ReferenceErrorInfo };
export type DecodedData =
| { kind: "color"; color_space: NamedTag; components: number[] }
| { kind: "image" | "raw-data"; data: Uint8Array }
| { kind: "multisize-image-set"; entries: MultisizeEntryInfo[] };
export interface StableRenditionInfo {
    Name: string; RenditionName: string; Width: number; Height: number; Scale: number;
    Layout: string; Encoding: string; ColorModel: string; Opaque: boolean;
    VectorBased: boolean; Flippable: boolean; Tintable: boolean; AssetType: string;
    Compression?: string; Idiom?: string | number; AttributeScale?: number;
    Element?: number; Part?: number; State?: number; Layer?: number; Value?: number;
    Direction?: number; DisplayGamut?: number; Subtype?: number;
    HorizontalSizeClass?: number; VerticalSizeClass?: number; DeploymentTarget?: number;
    ThemeAppearance?: number; GlyphWeight?: number; GlyphSize?: number;
}

export type EntryKind = "image" | "document" | "raw-data" | "color";

export type PreviewStrategy =
| "img-binary"
| "canvas-rgba"
| "document"
| "download-only"
| "color-swatch";

export type DownloadStrategy = "original" | "png" | "none";

export type SelectionReason =
| "original-browser-binary"
| "decoded-raster"
| "download-only-original"
| "metadata-color";

export type DocumentInfoValue = string | number | boolean | null;

export interface DocumentInfo {
    AssetStorageVersion: number; CoreUIVersion: number; SchemaVersion: number;
    Timestamp: number; MainVersionString: string; VersionString: string; UUID: string;
    ColorSpace: string; KeySemantics: number; RenditionCount: number; AuthoringTool: string;
    DeploymentPlatform: string; DeploymentPlatformVersion: string; ThinningArguments: string;
}

export interface EntryInfo {
    id: string;
    preview_source_id: string | undefined;
    facet_name: string;
    rendition_name: string;
    width: number;
    height: number;
    scale: number;
    logical_layout: string;
    resolved_encoding: string;
    entry_kind: EntryKind;
    preview_strategy: PreviewStrategy;
    download_strategy: DownloadStrategy;
    suggested_extension: string;
    suggested_file_name: string;
    mime_type: string;
    preserves_original_format: boolean;
    selection_reason: SelectionReason;
    downloadable: boolean;
    color_space?: string | null;
    color_components?: number[] | null;
    css_color?: string | null;
}

export type ImageInfo = EntryInfo;

export interface EntryListItem {
    id: string;
    preview_source_id: string | undefined;
    facet_name: string;
    rendition_name: string;
    width: number;
    height: number;
    scale: number;
    resolved_encoding: string;
    entry_kind: EntryKind;
    preview_strategy: PreviewStrategy;
    downloadable: boolean;
    css_color?: string | null;
}

export type ImageListItem = EntryListItem;

export interface DisplayPayloadImgBinary {
    preview_strategy: "img-binary";
    mime_type: string;
    suggested_extension: string;
    suggested_file_name: string;
    preserves_original_format: boolean;
    selection_reason: SelectionReason;
    bytes: Uint8Array;
}

export interface DisplayPayloadCanvasRgba {
    preview_strategy: "canvas-rgba";
    width: number;
    height: number;
    suggested_extension: string;
    suggested_file_name: string;
    preserves_original_format: boolean;
    selection_reason: SelectionReason;
    rgba: Uint8Array;
}

export interface DisplayPayloadDocument {
    preview_strategy: "document";
    mime_type: string;
    suggested_extension: string;
    suggested_file_name: string;
    preserves_original_format: boolean;
    selection_reason: SelectionReason;
    bytes: Uint8Array;
}

export interface DisplayPayloadDownloadOnly {
    preview_strategy: "download-only";
    mime_type: string;
    suggested_extension: string;
    suggested_file_name: string;
    preserves_original_format: boolean;
    selection_reason: SelectionReason;
}

export interface DisplayPayloadColorSwatch {
    preview_strategy: "color-swatch";
    color_space: string;
    components: number[];
    css_color: string;
}

export type DisplayPayload =
| DisplayPayloadImgBinary
| DisplayPayloadCanvasRgba
| DisplayPayloadDocument
| DisplayPayloadDownloadOnly
| DisplayPayloadColorSwatch;

export interface DownloadPayload {
    bytes: Uint8Array;
    mime_type: string;
    suggested_extension: string;
    suggested_file_name: string;
    download_strategy: DownloadStrategy;
    preserves_original_format: boolean;
    selection_reason: SelectionReason;
}

export interface ThumbnailOptions {
    maxDimension?: number;
}

export interface ThumbnailPayloadImgBinary {
    preview_strategy: "img-binary";
    mime_type: string;
    bytes: Uint8Array;
}

export interface ThumbnailPayloadDownloadOnly {
    preview_strategy: "download-only";
}

export type ThumbnailPayload =
| ThumbnailPayloadImgBinary
| ThumbnailPayloadDownloadOnly;

export interface DiagnosticsSummary extends DiagnosticsTotalsInfo {
    issue_samples: { facet_name: string; rendition_name: string; issue: string }[];
}

export type RawPayloadInfo =
| { kind: "color"; version: number; color_space: NamedTag; components: number[] }
| { kind: "raw-data"; version: number; raw_data: Uint8Array }
| { kind: "theme-cbck"; version: number; compression_type: NamedTag; chunks: ChunkInfo[] }
| { kind: "multisize-image-set"; version: number; entries: MultisizeEntryInfo[] }
| { kind: "unknown"; tag: [number, number, number, number]; version: number; raw_data: Uint8Array };
export type RawTlvInfo =
| { kind: "slices"; data: RectInfo[] }
| { kind: "metrics"; top_right_inset: MetricInfo; bottom_left_inset: MetricInfo; image_size: MetricInfo }
| { kind: "blend-mode-and-opacity"; blend_mode: number; opacity: number }
| { kind: "uti"; string_length: number; padding: number; string: Uint8Array }
| { kind: "exif-orientation"; orientation: NamedTag }
| { kind: "bytes-per-row"; length: number; bytes_per_row: number }
| { kind: "reference"; x: number; y: number; width: number; height: number; layout: number; keys: Uint8Array }
| { kind: "unknown"; tag: number; data: Uint8Array };

export type AssetKind = "image" | "color" | "document" | "raw-data" | "multisize-image-set" | "unknown";
export type PayloadKind = "original" | "decoded-raster" | "color-metadata" | "dispatch" | "unsupported";
export type RenditionKind = "none" | "color" | "raw-data" | "theme-cbck" | "multisize-image-set" | "unknown";
export type ExportFormat = "json" | "png" | "jpeg" | "webp" | "heif" | "pdf" | "svg" | "raw";

/** Error detail discriminants are stable across direct WASM and Worker calls. */
export type CarWasmErrorDetails =
| ReferenceErrorInfo
| { kind: "unsupported-encoding"; encoding: NamedTag<[number, number, number, number]> }
| { kind: "unsupported-compression"; compression: NamedTag }
| { kind: "decode-budget-exceeded"; limit: number; requested: number;
stage: "borrowed-payload" | "uncompressed" | "lzfse" | "zip" | "lzvn" | "deepmap2" | "image-conversion" }
| { kind: "asset-not-found" | "no-variants"; name: string }
| { kind: "no-match"; name: string; query: Required<{ [K in keyof VariantQueryInput]: number | null }>; available: AttributesInfo[] };



export class SamraArchive {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    archiveMetadata(): any;
    bestVariantForName(name: string, query: any): any;
    decodeData(target: any, options: any): any;
    diagnosticsSummary(): any;
    diagnostics(): any;
    /**
     * Compare rendition identity and content. A stable identity is the facet,
     * rendition name, and CoreUI key tuple. Matching identities are then checked
     * for metadata and source-payload changes instead of being blindly counted
     * as unchanged by name alone.
     */
    diffAgainst(other: SamraArchive): any;
    /**
     * Archive-level metadata, equivalent to the document information held
     * by Samra's AssetCatalogInput.
     */
    documentInfo(): any;
    /**
     * Parse a local .car file supplied by the browser's File API.
     */
    static fromBytes(bytes: Uint8Array | number[]): SamraArchive;
    getAssetInfo(asset_id: string): any;
    getDisplayPayload(entry_id: string): any;
    getDownloadPayload(entry_id: string): any;
    getExportPayload(job_id: string): any;
    /**
     * Detailed rendition metadata, including TLV values and resolved
     * InternalReference information used by the original rendition inspector.
     */
    getRenditionInfo(target: any): any;
    getRenditionRaw(target: any): any;
    getThumbnailPayload(entry_id: string, max_dimension?: number | null): any;
    /**
     * Every catalog facet/rendition, including non-image and unsupported
     * rendition types. This is the source for Samra's rendition browser.
     */
    listAssets(): any;
    listEntrySummaries(): any;
    listFacets(): any;
    /**
     * Original Samra export workflow: expose a safe export plan first,
     * then request the bytes for individual planned outputs.
     */
    planExport(): any;
    pngBytes(target: any, options: any): any;
    renditionInfos(): any;
    rgbaBytes(target: any, options: any): any;
    sourceBytes(target: any): any;
    variantsForName(name: string): any;
    variantsFor(asset_id: string): any;
}

export class WasmArchive {
    private constructor();
    free(): void;
    [Symbol.dispose](): void;
    archiveMetadata(): ArchiveMetadataInfo;
    bestVariantForName(name: string, query?: VariantQueryInput): VariantInfo;
    decodeData(target: TargetInput, options?: DecodeOptionsInput): DecodedData | null;
    diagnosticsSummary(): DiagnosticsSummary;
    diagnostics(): DiagnosticsInfo;
    documentInfo(): DocumentInfo;
    static fromBytes(bytes: Uint8Array | number[]): WasmArchive;
    getAssetInfo(asset_id: string): AssetInfo;
    getDisplayPayload(id: string): DisplayPayload;
    getDownloadPayload(id: string): DownloadPayload;
    getEntryInfo(id: string): EntryInfo;
    getExportPayload(job_id: string): ExportPayload;
    getImageInfo(id: string): ImageInfo;
    getRenditionInfo(target: TargetInput): RenditionDetails;
    getRenditionRaw(target: TargetInput): RenditionRaw;
    getThumbnailPayload(id: string, options?: ThumbnailOptions): ThumbnailPayload;
    listAssets(): AssetInfo[];
    listEntries(): EntryInfo[];
    listEntrySummaries(): EntryListItem[];
    listFacets(): FacetInfo[];
    listImageSummaries(): ImageListItem[];
    listImages(): ImageInfo[];
    planExport(): ExportPlanInfo;
    pngBytes(target: TargetInput, options?: DecodeOptionsInput): PngBytes;
    renditionInfos(): RenditionDetails[];
    rgbaBytes(target: TargetInput, options?: DecodeOptionsInput): RgbaBytes;
    sourceBytes(target: TargetInput): Uint8Array;
    variantsForName(name: string): VariantInfo[] | null;
    variantsFor(asset_id: string): VariantInfo[];
}

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_samraarchive_free: (a: number, b: number) => void;
    readonly __wbg_wasmarchive_free: (a: number, b: number) => void;
    readonly samraarchive_archiveMetadata: (a: number) => [number, number, number];
    readonly samraarchive_bestVariantForName: (a: number, b: number, c: number, d: any) => [number, number, number];
    readonly samraarchive_decodeData: (a: number, b: any, c: any) => [number, number, number];
    readonly samraarchive_diagnostics: (a: number) => [number, number, number];
    readonly samraarchive_diagnosticsSummary: (a: number) => [number, number, number];
    readonly samraarchive_diffAgainst: (a: number, b: number) => [number, number, number];
    readonly samraarchive_documentInfo: (a: number) => [number, number, number];
    readonly samraarchive_fromBytes: (a: number, b: number) => [number, number, number];
    readonly samraarchive_getAssetInfo: (a: number, b: number, c: number) => [number, number, number];
    readonly samraarchive_getDisplayPayload: (a: number, b: number, c: number) => [number, number, number];
    readonly samraarchive_getDownloadPayload: (a: number, b: number, c: number) => [number, number, number];
    readonly samraarchive_getExportPayload: (a: number, b: number, c: number) => [number, number, number];
    readonly samraarchive_getRenditionInfo: (a: number, b: any) => [number, number, number];
    readonly samraarchive_getRenditionRaw: (a: number, b: any) => [number, number, number];
    readonly samraarchive_getThumbnailPayload: (a: number, b: number, c: number, d: number) => [number, number, number];
    readonly samraarchive_listAssets: (a: number) => [number, number, number];
    readonly samraarchive_listEntrySummaries: (a: number) => [number, number, number];
    readonly samraarchive_listFacets: (a: number) => [number, number, number];
    readonly samraarchive_planExport: (a: number) => [number, number, number];
    readonly samraarchive_pngBytes: (a: number, b: any, c: any) => [number, number, number];
    readonly samraarchive_renditionInfos: (a: number) => [number, number, number];
    readonly samraarchive_rgbaBytes: (a: number, b: any, c: any) => [number, number, number];
    readonly samraarchive_sourceBytes: (a: number, b: any) => [number, number, number];
    readonly samraarchive_variantsFor: (a: number, b: number, c: number) => [number, number, number];
    readonly samraarchive_variantsForName: (a: number, b: number, c: number) => [number, number, number];
    readonly wasmarchive_archiveMetadata: (a: number) => [number, number, number];
    readonly wasmarchive_bestVariantForName: (a: number, b: number, c: number, d: any) => [number, number, number];
    readonly wasmarchive_decodeData: (a: number, b: any, c: any) => [number, number, number];
    readonly wasmarchive_diagnostics: (a: number) => [number, number, number];
    readonly wasmarchive_diagnosticsSummary: (a: number) => [number, number, number];
    readonly wasmarchive_documentInfo: (a: number) => [number, number, number];
    readonly wasmarchive_fromBytes: (a: number, b: number) => [number, number, number];
    readonly wasmarchive_getAssetInfo: (a: number, b: number, c: number) => [number, number, number];
    readonly wasmarchive_getDisplayPayload: (a: number, b: number, c: number) => [number, number, number];
    readonly wasmarchive_getDownloadPayload: (a: number, b: number, c: number) => [number, number, number];
    readonly wasmarchive_getEntryInfo: (a: number, b: number, c: number) => [number, number, number];
    readonly wasmarchive_getExportPayload: (a: number, b: number, c: number) => [number, number, number];
    readonly wasmarchive_getImageInfo: (a: number, b: number, c: number) => [number, number, number];
    readonly wasmarchive_getRenditionInfo: (a: number, b: any) => [number, number, number];
    readonly wasmarchive_getRenditionRaw: (a: number, b: any) => [number, number, number];
    readonly wasmarchive_getThumbnailPayload: (a: number, b: number, c: number, d: any) => [number, number, number];
    readonly wasmarchive_listAssets: (a: number) => [number, number, number];
    readonly wasmarchive_listEntries: (a: number) => [number, number, number];
    readonly wasmarchive_listEntrySummaries: (a: number) => [number, number, number];
    readonly wasmarchive_listFacets: (a: number) => [number, number, number];
    readonly wasmarchive_listImageSummaries: (a: number) => [number, number, number];
    readonly wasmarchive_listImages: (a: number) => [number, number, number];
    readonly wasmarchive_planExport: (a: number) => [number, number, number];
    readonly wasmarchive_pngBytes: (a: number, b: any, c: any) => [number, number, number];
    readonly wasmarchive_renditionInfos: (a: number) => [number, number, number];
    readonly wasmarchive_rgbaBytes: (a: number, b: any, c: any) => [number, number, number];
    readonly wasmarchive_sourceBytes: (a: number, b: any) => [number, number, number];
    readonly wasmarchive_variantsFor: (a: number, b: number, c: number) => [number, number, number];
    readonly wasmarchive_variantsForName: (a: number, b: number, c: number) => [number, number, number];
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __wbindgen_exn_store: (a: number) => void;
    readonly __externref_table_alloc: () => number;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __externref_table_dealloc: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
