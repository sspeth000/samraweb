import Foundation
import JavaScriptKit

final class MainThreadBox<T>: @unchecked Sendable {
    let value: T
    init(_ value: T) { self.value = value }
}

let document = JSObject.global.document.object!
let body = document["body"].object!

document["title"] = .string("Samra")

@MainActor
func makeElement(
    _ tag: String,
    text: String? = nil,
    style: String? = nil
) -> JSObject {
    let element = document.createElement!(tag).object!
    if let text {
        element["textContent"] = .string(text)
    }
    if let style {
        element["style"].object!["cssText"] = .string(style)
    }
    return element
}

@MainActor
func append(_ child: JSObject, to parent: JSObject) {
    _ = parent.appendChild!(child)
}

func stringValue(_ value: Any?) -> String {
    guard let value, !(value is NSNull) else { return "—" }
    if let string = value as? String { return string }
    if let number = value as? NSNumber { return number.stringValue }
    return String(describing: value)
}

func dictionary(_ value: Any?) -> [String: Any] {
    value as? [String: Any] ?? [:]
}

func parseJSON(_ text: String) -> [String: Any] {
    guard let data = text.data(using: .utf8),
          let value = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else {
        return [:]
    }
    return value
}

let pageStyle = """
margin:0;min-height:100vh;background:#777;color:#1d1d1f;
font-family:-apple-system,BlinkMacSystemFont,"Helvetica Neue",sans-serif;
font-size:13px;display:grid;place-items:center;
"""
body["style"].object!["cssText"] = .string(pageStyle)

let responsiveStyle = makeElement("style", text: """
#samra-window { width:min(1120px,calc(100vw - 24px)); height:min(760px,calc(100vh - 24px)); min-height:500px; }
#samra-browser-layout { display:grid; grid-template-columns:minmax(190px,.78fr) minmax(0,1.22fr); flex:1; min-height:0; }
#samra-asset-list { overflow:auto; min-height:0; }
#samra-preview-pane { overflow:auto; min-width:0; }
.samra-asset-row:hover { background:#e5efff !important; }
@media(max-width:720px) {
  #samra-window { width:calc(100vw - 12px) !important; height:calc(100vh - 12px) !important; min-height:0 !important; grid-template-columns:1fr !important; }
  #samra-sidebar { display:none !important; }
  #samra-browser-layout { grid-template-columns:1fr; grid-template-rows:minmax(150px,36%) minmax(0,1fr); }
}
""")
append(responsiveStyle, to: document["head"].object!)

let window = makeElement("main", style: """
display:grid;grid-template-columns:220px minmax(0,1fr);
overflow:hidden;background:#ececec;box-shadow:0 18px 60px rgba(0,0,0,.28);
border:1px solid #c8c8c8;border-radius:10px;
""")
window["id"] = .string("samra-window")
window.setAttribute!("aria-label", "Samra")

let sidebar = makeElement("aside", style: """
padding:43px 12px 12px;background:#e5e5e5;border-right:1px solid #c8c8c8;
""")
sidebar["id"] = .string("samra-sidebar")
sidebar.setAttribute!("aria-label", "Recently opened files")

let sidebarTitle = makeElement("div", text: "Recently Opened", style: """
padding:0 8px 9px;color:#77777b;font-size:11px;font-weight:600;
""")
let emptyRecents = makeElement("p", text: "No recently opened files", style: """
margin:8px;color:#77777b;font-size:12px;line-height:1.45;overflow-wrap:anywhere;
""")
append(sidebarTitle, to: sidebar)
append(emptyRecents, to: sidebar)

let welcome = makeElement("section", style: """
position:relative;min-width:0;min-height:0;background:#ececec;
display:flex;align-items:center;flex-direction:column;text-align:center;overflow:hidden;
""")
welcome.setAttribute!("aria-labelledby", "welcome-title")

let content = makeElement("div", style: """
width:min(100% - 48px,430px);display:flex;align-items:center;
flex-direction:column;margin-top:54px;
""")
let appIcon = makeElement("img", style: "display:block;width:112px;height:112px;object-fit:contain;")
appIcon["src"] = .string("./web/assets/samra-app-icon.png")
appIcon["alt"] = .string("")
let heading = makeElement("h1", text: "Welcome to Samra", style: """
margin:8px 0 0;font-size:30px;line-height:1.2;font-weight:400;letter-spacing:-.65px;
""")
heading["id"] = .string("welcome-title")
let subtitle = makeElement("p", text: "Created by Antoine (formerly known as Serena)", style: """
margin:4px 0 0;color:#77777b;font-size:13px;line-height:1.4;
""")
append(appIcon, to: content)
append(heading, to: content)
append(subtitle, to: content)

let options = makeElement("div", style: """
display:flex;flex-direction:column;align-items:flex-start;gap:20px;
width:max-content;max-width:100%;margin-top:40px;
""")

let fileInput = makeElement("input")
let fileInputBox = MainThreadBox(fileInput)
fileInput["type"] = .string("file")
fileInput["accept"] = .string(".car,application/octet-stream")
fileInput["hidden"] = .boolean(true)

let status = makeElement("p", text: "Swift and Rust WebAssembly runtimes initialized.", style: """
position:absolute;right:12px;bottom:34px;left:12px;margin:0;
color:#77777b;font-size:11px;text-align:center;overflow-wrap:anywhere;
""")
status.setAttribute!("role", "status")
status.setAttribute!("aria-live", "polite")
let statusBox = MainThreadBox(status)

let openButton = makeElement("button", style: """
display:flex;align-items:center;gap:12px;width:100%;min-height:40px;padding:0;
color:#1d1d1f;text-align:left;background:transparent;border:0;border-radius:5px;cursor:pointer;
""")
openButton.setAttribute!("type", "button")
let folderIcon = makeElement("span", text: "▱", style: """
flex:0 0 36px;width:36px;color:#087cff;font-size:36px;line-height:1;text-align:center;
""")
let openLabels = makeElement("span", style: "display:flex;flex-direction:column;gap:2px;")
append(makeElement("span", text: "Open Assets File", style: "font-size:13px;line-height:1.25;font-weight:600;"), to: openLabels)
append(makeElement("span", text: "Browse an Apple asset catalog (.car)", style: "color:#77777b;font-size:12px;line-height:1.3;"), to: openLabels)
append(folderIcon, to: openButton)
append(openLabels, to: openButton)

let diffButton = makeElement("button", style: """
display:flex;align-items:center;gap:12px;width:100%;min-height:40px;padding:0;
color:#77777b;text-align:left;background:transparent;border:0;opacity:.48;cursor:default;
""")
diffButton.setAttribute!("type", "button")
diffButton["disabled"] = .boolean(true)
let diffIcon = makeElement("span", text: "▤", style: """
flex:0 0 36px;width:36px;color:#087cff;font-size:30px;text-align:center;
""")
let diffLabels = makeElement("span", style: "display:flex;flex-direction:column;gap:2px;")
append(makeElement("span", text: "Diff Catalogs", style: "font-size:13px;line-height:1.25;font-weight:600;"), to: diffLabels)
append(makeElement("span", text: "Compare two asset catalogs", style: "color:#77777b;font-size:12px;line-height:1.3;"), to: diffLabels)
append(diffIcon, to: diffButton)
append(diffLabels, to: diffButton)

append(openButton, to: options)
append(diffButton, to: options)
append(options, to: content)
append(content, to: welcome)

let preference = makeElement("label", text: "Show this window when Samra launches", style: """
position:absolute;bottom:10px;left:50%;display:flex;align-items:center;gap:6px;
transform:translateX(-50%);white-space:nowrap;font-size:12px;
""")
let preferenceInput = makeElement("input")
preferenceInput["type"] = .string("checkbox")
preferenceInput["checked"] = .boolean(true)
append(preferenceInput, to: preference)

append(fileInput, to: welcome)
append(status, to: welcome)
append(preference, to: welcome)
append(sidebar, to: window)
append(welcome, to: window)
append(window, to: body)

@MainActor
func showPreview(_ response: [String: Any], in pane: JSObject) {
    pane["textContent"] = .string("")
    let asset = dictionary(response["asset"])
    let rendition = dictionary(response["rendition"])
    let logical = dictionary(rendition["logical"])
    let preview = dictionary(response["preview"])

    let title = stringValue(asset["rendition_name"])
    append(makeElement("h2", text: title, style: """
    margin:0 0 6px;font-size:17px;font-weight:600;overflow-wrap:anywhere;
    """), to: pane)
    append(makeElement("p", text: stringValue(asset["facet_name"]), style: """
    margin:0 0 16px;color:#77777b;font-size:12px;overflow-wrap:anywhere;
    """), to: pane)

    let previewBox = makeElement("div", style: """
    min-height:220px;max-height:330px;margin:0 0 18px;padding:12px;
    display:flex;align-items:center;justify-content:center;overflow:hidden;
    background-color:#f7f7f7;background-image:linear-gradient(45deg,#e9e9e9 25%,transparent 25%),linear-gradient(-45deg,#e9e9e9 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#e9e9e9 75%),linear-gradient(-45deg,transparent 75%,#e9e9e9 75%);
    background-size:20px 20px;background-position:0 0,0 10px,10px -10px,-10px 0;
    border:1px solid #d5d5d5;border-radius:7px;
    """)
    switch stringValue(preview["kind"]) {
    case "image":
        let image = makeElement("img", style: "display:block;max-width:100%;max-height:300px;object-fit:contain;")
        image["src"] = .string(stringValue(preview["url"]))
        image["alt"] = .string(title)
        append(image, to: previewBox)
    case "document":
        let frame = makeElement("iframe", style: "width:100%;height:300px;border:0;background:white;")
        frame["src"] = .string(stringValue(preview["url"]))
        frame["title"] = .string(title)
        append(frame, to: previewBox)
    case "color":
        let swatch = makeElement("div", style: """
        width:150px;height:150px;border-radius:10px;border:1px solid rgba(0,0,0,.18);
        box-shadow:0 4px 18px rgba(0,0,0,.12);
        """)
        swatch["style"].object!["backgroundColor"] = .string(stringValue(preview["cssColor"]))
        append(swatch, to: previewBox)
    default:
        append(makeElement("p", text: stringValue(preview["message"]), style: """
        max-width:260px;color:#77777b;text-align:center;line-height:1.5;
        """), to: previewBox)
    }
    append(previewBox, to: pane)

    append(makeElement("h3", text: "Rendition Information", style: """
    margin:4px 0 8px;font-size:13px;font-weight:600;
    """), to: pane)

    let layout = dictionary(asset["layout"])
    let encoding = dictionary(asset["encoding"])
    let colorModel = dictionary(asset["color_model"])
    let metadata = dictionary(asset["metadata"])
    let flags = dictionary(asset["flags"])
    let rows: [(String, String)] = [
        ("Facet", stringValue(asset["facet_name"])),
        ("Dimensions", "\(stringValue(asset["width"])) × \(stringValue(asset["height"]))"),
        ("Scale", "\(stringValue(asset["scale"]))×"),
        ("Kind", stringValue(asset["kind"])),
        ("Payload", stringValue(asset["payload_kind"])),
        ("Layout", stringValue(layout["name"])),
        ("Encoding", stringValue(encoding["name"])),
        ("Color model", stringValue(colorModel["name"])),
        ("Variants", stringValue(asset["variant_count"])),
        ("UTI", stringValue(metadata["uti"])),
        ("Vector based", stringValue(flags["is_vector_based"])),
        ("Opaque", stringValue(flags["is_opaque"])),
        ("Tintable", stringValue(flags["is_tintable"])),
        ("Key values", stringValue(asset["key_values"] ?? logical["key_values"])),
    ]
    let details = makeElement("div", style: "display:grid;grid-template-columns:112px minmax(0,1fr);gap:7px 10px;padding-bottom:14px;")
    for (label, value) in rows where value != "—" {
        append(makeElement("span", text: label, style: "color:#77777b;font-size:12px;"), to: details)
        append(makeElement("span", text: value, style: "font-size:12px;overflow-wrap:anywhere;"), to: details)
    }
    append(details, to: pane)
}

@MainActor
func renderArchive(_ json: String) {
    let result = parseJSON(json)
    let assets = result["assets"] as? [[String: Any]] ?? []
    let documentInfo = dictionary(result["documentInfo"])
    let fileName = stringValue(result["fileName"])

    welcome["textContent"] = .string("")
    welcome["style"].object!["cssText"] = .string("""
    position:relative;display:flex;flex-direction:column;align-items:stretch;
    text-align:left;min-width:0;min-height:0;background:#ececec;overflow:hidden;
    """)

    emptyRecents["textContent"] = .string("\(fileName)\n\(assets.count) catalog renditions")
    status["textContent"] = .string("Loaded \(assets.count) renditions from \(fileName).")

    let toolbar = makeElement("header", style: """
    flex:0 0 auto;min-height:54px;box-sizing:border-box;padding:10px 16px;
    display:flex;align-items:center;justify-content:space-between;gap:12px;
    border-bottom:1px solid #d0d0d0;background:#e9e9e9;
    """)
    let titleGroup = makeElement("div", style: "min-width:0;display:flex;flex-direction:column;gap:3px;")
    append(makeElement("strong", text: fileName, style: "font-size:13px;font-weight:600;overflow-wrap:anywhere;"), to: titleGroup)
    append(makeElement("span", text: "\(assets.count) catalog renditions · \(stringValue(documentInfo["RenditionCount"])) total in archive", style: "font-size:11px;color:#77777b;"), to: titleGroup)
    let reopen = makeElement("button", text: "Open another…", style: """
    flex:0 0 auto;padding:7px 11px;border:1px solid #c7c7c7;border-radius:6px;
    background:#f7f7f7;color:#222;font-size:12px;cursor:pointer;
    """)
    reopen.setAttribute!("type", "button")
    reopen["onclick"] = .object(JSClosure { _ -> JSValue in
        MainActor.assumeIsolated {
            _ = fileInputBox.value.click!()
            return .undefined
        }
    })
    append(titleGroup, to: toolbar)
    append(reopen, to: toolbar)

    let browserLayout = makeElement("div", style: "flex:1;min-height:0;")
    browserLayout["id"] = .string("samra-browser-layout")
    let listPane = makeElement("section", style: """
    display:flex;flex-direction:column;min-width:0;min-height:0;
    border-right:1px solid #d0d0d0;background:#f1f1f1;
    """)
    let searchInput = makeElement("input", style: """
    box-sizing:border-box;width:calc(100% - 20px);margin:10px;padding:8px 10px;
    border:1px solid #c9c9c9;border-radius:6px;background:white;font-size:12px;outline:none;
    """)
    searchInput["type"] = .string("search")
    searchInput["placeholder"] = .string("Filter renditions")
    let assetList = makeElement("div", style: "flex:1;min-height:0;overflow:auto;padding:0 6px 8px;")
    assetList["id"] = .string("samra-asset-list")
    append(searchInput, to: listPane)
    append(assetList, to: listPane)

    let previewPane = makeElement("section", style: """
    box-sizing:border-box;min-width:0;min-height:0;padding:18px 20px;
    background:#ececec;
    """)
    previewPane["id"] = .string("samra-preview-pane")
    append(makeElement("p", text: "Select a rendition to inspect its preview and metadata.", style: "margin:0;color:#77777b;line-height:1.5;"), to: previewPane)

    append(listPane, to: browserLayout)
    append(previewPane, to: browserLayout)
    append(toolbar, to: welcome)
    append(browserLayout, to: welcome)
    append(fileInput, to: welcome)
    append(status, to: welcome)
    append(preference, to: welcome)

    var selectedAssetId: String? = nil

    func selectAsset(_ asset: [String: Any]) {
        guard let assetId = asset["id"] as? String else { return }
        selectedAssetId = assetId
        let bridge = JSObject.global["SamraBrowser"].object!
        let previewPaneBox = MainThreadBox(previewPane)
        let success = JSClosure { arguments -> JSValue in
            let json = arguments.first?.string ?? "{}"
            return MainActor.assumeIsolated {
                showPreview(parseJSON(json), in: previewPaneBox.value)
                return .undefined
            }
        }
        let failure = JSClosure { arguments -> JSValue in
            let message = arguments.first?.string ?? "Unknown parser error"
            return MainActor.assumeIsolated {
                statusBox.value["textContent"] = .string("Preview failed: \(message)")
                return .undefined
            }
        }
        _ = bridge.preview!(assetId, .object(success), .object(failure))
    }

    func renderRows(_ query: String) {
        assetList["textContent"] = .string("")
        let normalized = query.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        var visibleCount = 0

        for asset in assets {
            let name = stringValue(asset["rendition_name"])
            let facet = stringValue(asset["facet_name"])
            let searchKey = "\(name) \(facet)".lowercased()
            if !normalized.isEmpty && !searchKey.contains(normalized) { continue }
            visibleCount += 1

            let assetId = stringValue(asset["id"])
            let selected = selectedAssetId == assetId
            let row = makeElement("button", style: """
            box-sizing:border-box;display:flex;flex-direction:column;align-items:flex-start;
            width:100%;padding:9px 10px;margin:2px 0;border:0;border-radius:6px;
            background:\(selected ? "#dceaff" : "transparent");color:#222;text-align:left;cursor:pointer;
            """)
            row.setAttribute!("type", "button")
            row.setAttribute!("class", "samra-asset-row")
            append(makeElement("span", text: name, style: "width:100%;font-size:12px;font-weight:600;overflow-wrap:anywhere;"), to: row)
            append(makeElement("span", text: facet, style: "width:100%;margin-top:3px;color:#77777b;font-size:10px;overflow-wrap:anywhere;"), to: row)
            let dimensions = "\(stringValue(asset["width"])) × \(stringValue(asset["height"]))  ·  \(stringValue(asset["kind"]))"
            append(makeElement("span", text: dimensions, style: "margin-top:4px;color:#77777b;font-size:10px;"), to: row)
            let assetBox = MainThreadBox(asset)
            let searchInputBox = MainThreadBox(searchInput)
            row["onclick"] = .object(JSClosure { _ -> JSValue in
                return MainActor.assumeIsolated {
                    selectAsset(assetBox.value)
                    renderRows(searchInputBox.value["value"].string ?? "")
                    return .undefined
                }
            })
            append(row, to: assetList)
        }

        if visibleCount == 0 {
            append(makeElement("p", text: "No matching renditions.", style: "padding:10px;color:#77777b;font-size:12px;"), to: assetList)
        }
    }

    let searchInputBox = MainThreadBox(searchInput)
    searchInput["oninput"] = .object(JSClosure { _ -> JSValue in
        return MainActor.assumeIsolated {
            renderRows(searchInputBox.value["value"].string ?? "")
            return .undefined
        }
    })

    renderRows("")
    if let first = assets.first {
        selectAsset(first)
    } else {
        append(makeElement("p", text: "This catalog contains no readable renditions.", style: "color:#77777b;"), to: previewPane)
    }
}

openButton["onclick"] = .object(JSClosure { _ -> JSValue in
    return MainActor.assumeIsolated {
        _ = fileInputBox.value.click!()
        return .undefined
    }
})

fileInput["onchange"] = .object(JSClosure { _ -> JSValue in
    return MainActor.assumeIsolated {
        guard let files = fileInputBox.value["files"].object,
              let selectedFile = files[0].object else {
            return .undefined
        }

        statusBox.value["textContent"] = .string("Reading and parsing \(selectedFile["name"].string ?? "asset catalog")…")
        let bridge = JSObject.global["SamraBrowser"].object!
        let success = JSClosure { arguments -> JSValue in
            let json = arguments.first?.string ?? "{}"
            return MainActor.assumeIsolated {
                renderArchive(json)
                return .undefined
            }
        }
        let failure = JSClosure { arguments -> JSValue in
            let message = arguments.first?.string ?? "Unknown parser error"
            return MainActor.assumeIsolated {
                statusBox.value["textContent"] = .string("Could not open catalog: \(message)")
                return .undefined
            }
        }
        _ = bridge.openFile!(selectedFile, .object(success), .object(failure))
        return .undefined
    }
})

_ = JSObject.global.console.log("Samra Swift interface initialized.")
