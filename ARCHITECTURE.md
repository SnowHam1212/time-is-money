# アーキテクチャ / ディレクトリ構成

このドキュメントは、TimeIsMoney のリポジトリ構成とその理由をまとめたものである。
README に書かれた設計方針（サーバーレス、ドメイン層の分離、MLを使わない推測ロジック、日次サマリー分離）を、
実際のフォルダ構造・モジュール境界に落とし込む。

---

## 全体構成

```
TimeIsMoney/
├── TimeIsMoney.xcodeproj             # project.yml から xcodegen で生成（リポジトリには含めない）
├── project.yml                       # XcodeGen によるプロジェクト定義
├── TimeIsMoney/                      # アプリターゲット（OS依存層）
│   ├── App/                          # エントリポイント・DI合成
│   ├── Features/
│   │   ├── Calendar/                 # 週/日ビュー。UICollectionViewCompositionalLayout をUIViewControllerRepresentableで包む
│   │   ├── Record/                   # 予定→実績変換、開始/終了フロー、想定終了時刻まわり
│   │   ├── Report/                   # 週次・月次振り返り（Swift Charts）
│   │   ├── Settings/                 # 時給設定・権限管理
│   │   └── Shortcuts/                # App Intents
│   ├── Adapters/                     # Core層のプロトコルをOS APIで実装する層
│   │   ├── EventKitAdapter/
│   │   ├── HealthKitAdapter/
│   │   ├── LocationAdapter/          # CLMonitor / CLVisit による滞在検出
│   │   └── MotionAdapter/
│   ├── Persistence/                  # Core Data + NSPersistentCloudKitContainer
│   │   ├── TimeIsMoney.xcdatamodeld
│   │   └── Repositories/
│   └── DesignSystem/                 # 共通UIコンポーネント・カラー
├── Packages/
│   └── TimeIsMoneyCore/              # ローカルSPM。Appleフレームワークに依存しない純Swift
│       ├── Package.swift
│       ├── Sources/TimeIsMoneyCore/
│       │   ├── WageCalculation/      # 円換算ロジック
│       │   ├── Aggregation/          # 日次サマリー生成
│       │   ├── InferenceScoring/     # ルールベース確信度スコア（座標丸め×曜日×時間帯の頻度テーブル）
│       │   └── CategoryRules/
│       └── Tests/TimeIsMoneyCoreTests/
├── TimeIsMoneyTests/                 # アプリ層の結合テスト
├── TimeIsMoneyUITests/
└── docs/
    ├── planning-memo/                # 企画メモ 1〜15章の置き場
    └── tech-stack.md                 # 16章相当（技術選定の根拠）
```

---

## モジュール境界の考え方

### `Packages/TimeIsMoneyCore` を独立SPMパッケージにする理由

README で明言されている「UIとAPIアダプタだけがOS依存、それ以外は純Swift」という方針を、
コードレビューでの運用ルールではなく **ビルドで強制する境界** にする。
`TimeIsMoneyCore` から `import UIKit` / `import HealthKit` 等を書けばビルドが落ちる状態を最初から作ることで、
Android移植時の書き換え範囲やテスト容易性の担保が「言った・言わない」にならないようにする。

対象は README 記載の4つ：時給計算・集計ロジック・推測スコアリング・カテゴリ規則。

### `Adapters/` は Core のプロトコルを実装するだけ

例：Core側で `LocationSignalProviding` のようなプロトコルを定義し、`LocationAdapter` が
CLMonitor/CLVisit を使って実装する。これにより

- ロジックの単体テストは Core パッケージ内でシミュレータ・実機なしに回せる
- 「実機必須の検証」（移動手段判定、滞在検出、睡眠データなど）はAdapter層に閉じ込められ、
  README記載の「1日実機で使ってログを見る」検証サイクルの対象が明確になる

### テストを2層に分ける

- `Packages/TimeIsMoneyCore/Tests` — シミュレータ不要、CI（Xcode Cloud）で毎コミット高速に回す
- `TimeIsMoneyTests` / `TimeIsMoneyUITests` — アプリ層の結合・UIテスト。実機必須のロジック（Core Motion判定など）は
  自動テスト化しても実態を反映しないため、代わりに手動検証チェックリストを docs 側に置く運用を想定

### `Persistence/Repositories/` で Core Data を隠す

Core層は `TimeEntry` / `DailySummary` のような素朴なドメインモデルだけを見る。Core Dataのエンティティ・
NSManagedObjectはPersistence層の中に閉じ、Repositoryプロトコル経由でCoreに渡す。
「開始したまま終わらない問題」への対策（想定終了時刻のデフォルト設定、新規記録開始時の自動終了、深夜の自動クローズ）は
Core側のドメインロジックとして実装し、Persistenceは保存するだけにする。

### 日次サマリーは実績レコードと別テーブル

数年分の実績レコードを毎回スキャンする構造にしない、というREADMEの方針通り、
`Aggregation` モジュールが日次サマリーを生成・更新し、週次/月次レポートはサマリーだけを読む。

---

## プロジェクトファイルの生成方法

`.xcodeproj` はバイナリに近い形式でリポジトリ管理と相性が悪いため、
[XcodeGen](https://github.com/yonaskolb/XcodeGen) を使って `project.yml` から生成する運用にする。
Xcode環境がある開発者は `SETUP` セクション（README参照）の手順で `.xcodeproj` を手元で生成すること。

---

## 未解決の論点との関係

README「未解決の論点」にある内容（未記録時間の扱い、睡眠の計上、場所の意味付け学習の切り替えタイミングなど）は、
いずれも `TimeIsMoneyCore` 内のロジック（`Aggregation` / `InferenceScoring`）の仕様に関わる。
これらが確定するまで、該当モジュールは意図的に空の状態（プレースホルダ）にしてある。
