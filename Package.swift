// swift-tools-version:5.9

import Foundation
import PackageDescription

var sources = ["src/parser.c"]
if FileManager.default.fileExists(atPath: "src/scanner.c") {
    sources.append("src/scanner.c")
}

let package = Package(
    name: "TreeSitterStrudel",
    products: [
        .library(name: "TreeSitterStrudel", targets: ["TreeSitterStrudel"]),
    ],
    dependencies: [
        .package(url: "https://github.com/tree-sitter/swift-tree-sitter", exact: "0.10.0"),
    ],
    targets: [
        .target(
            name: "TreeSitterStrudel",
            dependencies: [],
            path: ".",
            sources: sources,
            resources: [
                .copy("queries")
            ],
            publicHeadersPath: "bindings/swift",
            cSettings: [.headerSearchPath("src")]
        ),
        .testTarget(
            name: "TreeSitterStrudelTests",
            dependencies: [
                .product(name: "SwiftTreeSitter", package: "swift-tree-sitter"),
                "TreeSitterStrudel",
            ],
            path: "bindings/swift/TreeSitterStrudelTests"
        )
    ],
    cLanguageStandard: .c11
)
