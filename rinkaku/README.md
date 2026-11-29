# 輪郭（仮称）— プロトタイプ

悩みをAIに相談すると、場面をこえて共通する「その人の考え方の軸」を、本人の言葉を根拠に映し返すアプリ。
このリポジトリの `rinkaku/` 以下が本アプリ（親ディレクトリの README は別プロジェクトのもの）。

## 状況
**試作段階**。画面は架空データで動く。AI・DB・認証は未接続（下記「未実装」）。

## SDKの選択
Expo **SDK 57**（`expo@~57.0.34`）。`latest` は 58.1.0 だが、この環境から Expo の公式ドキュメント／changelog
（expo.dev）へ接続できず、SDK 58 の Expo Go 対応状況を確認できなかったため、npm 上で安定タグ（`sdk-57`）がある 57 を選んだ。
**要再確認**: Expo Go が SDK 58 に対応済みなら 58 へ上げてよい。

## 使い方
Node.js 22.13以上の22系 / 24.3以上の24系。
```
npm ci
npm start          # Expo Go で実機確認
npm run lint && npm run typecheck && npm test
```
## 構成
- `src/app` 画面（Expo Router）: 同意 / 相談 / わたしの輪郭 / 設定
- `supabase/functions/_shared/logic.ts` 引用照合・2場面ルール・安全検出（アプリと Edge Function で共有する純粋関数）
- `supabase/migrations` スキーマとRLS、`supabase/functions` chat / extract（未検証の雛形）
