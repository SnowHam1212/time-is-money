# 輪郭 — 開発メモ
## 守る原則
指摘・助言の押しつけ・短所の列挙・点数化・タイプ分け・診断はしない。穏やかな口調、質問は1回1問、断定しない。
特徴は「何を気にして、どう判断するか」の抽象で表す。異なる2場面以上に根拠があるときだけ表示。
引用は本人発言と完全一致する部分文字列のみ（サーバー側で照合、不一致は捨てる）。しっくりくる／少し違う／言い直しを反映し、否定された特徴は出し直さない。
自傷・自殺のほのめかしでは抽出せず窓口を案内（必ずテスト）。相談内容をログ・分析に出さない。テストは架空文のみ。
## 技術
Expo(SDK 57)+TS strict+Expo Router / StyleSheetのみ / TanStack Query / Supabase(RLS, Edge Functions) / Claude API は Edge Function からのみ。
秘密鍵はアプリに含めない。依存追加は `npx expo install`（ネットワーク不可なら npm の `sdk-57` タグ）。
## コマンド
`npm start` / `npm run lint` / `npm run typecheck` / `npm test` / `deno test supabase/functions/_shared`
