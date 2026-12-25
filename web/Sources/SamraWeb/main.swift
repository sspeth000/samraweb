import JavaScriptKit

@MainActor
let document = JSObject.global.document.object!
@MainActor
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

let pageStyle = """
margin:0;min-height:100vh;background:#777;color:#1d1d1f;
font-family:-apple-system,BlinkMacSystemFont,"Helvetica Neue",sans-serif;
font-size:13px;display:grid;place-items:center;
"""
body["style"].object!["cssText"] = .string(pageStyle)

let window = makeElement("main", style: """
display:grid;grid-template-columns:250px minmax(0,570px);
width:min(100vw,820px);min-height:460px;height:min(100vh,560px);
overflow:hidden;background:#ececec;box-shadow:0 18px 60px rgba(0,0,0,.28);
""")
window.setAttribute!("aria-label", "Samra")

let sidebar = makeElement("aside", style: """
padding:43px 12px 12px;background:#e5e5e5;border-right:1px solid #c8c8c8;
""")
sidebar.setAttribute!("aria-label", "Recently opened files")

let sidebarTitle = makeElement("div", text: "Recently Opened", style: """
padding:0 8px 9px;color:#77777b;font-size:11px;font-weight:600;
""")
let emptyRecents = makeElement("p", text: "No recently opened files", style: """
margin:8px;color:#77777b;font-size:12px;line-height:1.45;
""")
_ = sidebar.appendChild!(sidebarTitle)
_ = sidebar.appendChild!(emptyRecents)

let welcome = makeElement("section", style: """
position:relative;min-width:0;min-height:460px;background:#ececec;
display:flex;align-items:center;flex-direction:column;text-align:center;
""")
welcome.setAttribute!("aria-labelledby", "welcome-title")

let content = makeElement("div", style: """
width:min(100% - 48px,430px);display:flex;align-items:center;
flex-direction:column;margin-top:64px;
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
_ = content.appendChild!(appIcon)
_ = content.appendChild!(heading)
_ = content.appendChild!(subtitle)

let options = makeElement("div", style: """
display:flex;flex-direction:column;align-items:flex-start;gap:20px;
width:max-content;max-width:100%;margin-top:40px;
""")

let fileInput = makeElement("input")
fileInput["type"] = .string("file")
fileInput["accept"] = .string(".car,application/octet-stream")
fileInput["hidden"] = .boolean(true)

let status = makeElement("p", text: "Swift WebAssembly runtime initialized.", style: """
position:absolute;right:12px;bottom:34px;left:12px;margin:0;
color:#77777b;font-size:11px;text-align:center;
""")
status.setAttribute!("role", "status")
status.setAttribute!("aria-live", "polite")

let openButton = makeElement("button", style: """
display:flex;align-items:center;gap:12px;width:100%;min-height:40px;padding:0;
color:#1d1d1f;text-align:left;background:transparent;border:0;border-radius:5px;cursor:pointer;
""")
openButton.setAttribute!("type", "button")

let folderIcon = makeElement("span", text: "▱", style: """
flex:0 0 36px;width:36px;color:#087cff;font-size:36px;line-height:1;text-align:center;
""")
let openLabels = makeElement("span", style: "display:flex;flex-direction:column;gap:2px;")
_ = openLabels.appendChild!(makeElement("span", text: "Open Assets File", style: "font-size:13px;line-height:1.25;font-weight:600;"))
_ = openLabels.appendChild!(makeElement("span", text: "Browse and Edit Assets Files on your Mac", style: "color:#77777b;font-size:12px;line-height:1.3;"))
_ = openButton.appendChild!(folderIcon)
_ = openButton.appendChild!(openLabels)

openButton["onclick"] = .object(JSClosure { _ in
    _ = fileInput.click!()
    return .undefined
})

fileInput["onchange"] = .object(JSClosure { _ in
    status["textContent"] = .string("File selected. The Swift/WASM archive decoder is the next porting stage.")
    return .undefined
})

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
_ = diffLabels.appendChild!(makeElement("span", text: "Diff Catalogs", style: "font-size:13px;line-height:1.25;font-weight:600;"))
_ = diffLabels.appendChild!(makeElement("span", text: "Diff 2 different Asset Catalogs on your Mac", style: "color:#77777b;font-size:12px;line-height:1.3;"))
_ = diffButton.appendChild!(diffIcon)
_ = diffButton.appendChild!(diffLabels)

_ = options.appendChild!(openButton)
_ = options.appendChild!(diffButton)
_ = content.appendChild!(options)
_ = welcome.appendChild!(content)

let preference = makeElement("label", text: "Show this window when Samra launches", style: """
position:absolute;bottom:10px;left:50%;display:flex;align-items:center;gap:6px;
transform:translateX(-50%);white-space:nowrap;font-size:12px;
""")
let preferenceInput = makeElement("input")
preferenceInput["type"] = .string("checkbox")
preferenceInput["checked"] = .boolean(true)
_ = preference.appendChild!(preferenceInput)
_ = welcome.appendChild!(fileInput)
_ = welcome.appendChild!(status)
_ = welcome.appendChild!(preference)

_ = window.appendChild!(sidebar)
_ = window.appendChild!(welcome)
_ = body.appendChild!(window)
