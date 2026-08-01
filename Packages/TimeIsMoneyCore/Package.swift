// swift-tools-version:5.10
import PackageDescription

let package = Package(
    name: "TimeIsMoneyCore",
    platforms: [
        .iOS(.v18),
        .macOS(.v14)
    ],
    products: [
        .library(
            name: "TimeIsMoneyCore",
            targets: ["TimeIsMoneyCore"]
        )
    ],
    targets: [
        .target(
            name: "TimeIsMoneyCore",
            path: "Sources/TimeIsMoneyCore"
        ),
        .testTarget(
            name: "TimeIsMoneyCoreTests",
            dependencies: ["TimeIsMoneyCore"],
            path: "Tests/TimeIsMoneyCoreTests"
        )
    ]
)
