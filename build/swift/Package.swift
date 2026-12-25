// swift-tools-version: 6.3
import PackageDescription

let package = Package(
    name: "SamraWeb",
    products: [
        .executable(name: "SamraWeb", targets: ["SamraWeb"])
    ],
    dependencies: [
        .package(url: "https://github.com/swiftwasm/JavaScriptKit.git", exact: "0.63.0")
    ],
    targets: [
        .executableTarget(
            name: "SamraWeb",
            dependencies: [
                .product(name: "JavaScriptKit", package: "JavaScriptKit")
            ],
            swiftSettings: [
                .unsafeFlags(["-swift-version", "5"])
            ]
        )
    ],
    swiftLanguageModes: [.v5]
)
