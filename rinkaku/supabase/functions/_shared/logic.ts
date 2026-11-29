// 純粋関数のみ（外部依存なし）。Edge Function（Deno）とアプリ（jest）の両方から使う。

export type Scene = string;

export interface Observation {
  id: string;
  scene: Scene;
  quote: string;
  concern: string;
  judgment: string;
}

export interface Evidence {
  scene: Scene;
  quote: string;
}

/** 引用は本人の発言と完全一致する部分文字列に限る。 */
export function isExactQuote(userMessages: readonly string[], quote: string): boolean {
  if (quote.length === 0) return false;
  return userMessages.some((m) => m.includes(quote));
}

/** 原文と一致しない観察は捨てる。 */
export function filterVerifiedObservations<T extends { quote: string }>(
  userMessages: readonly string[],
  observations: readonly T[],
): T[] {
  return observations.filter((o) => isExactQuote(userMessages, o.quote));
}

/** 特徴は、異なる2つ以上の場面に根拠があるときだけ表示する。 */
export function hasEnoughScenes(evidence: readonly Evidence[], min = 2): boolean {
  return new Set(evidence.map((e) => e.scene)).size >= min;
}

export interface TraitCandidate {
  headline: string;
  description: string;
  sceneDifference?: string;
  evidence: Evidence[];
}

/** 原文照合と場面数の両方を満たす特徴だけを残す。 */
export function selectDisplayableTraits(
  userMessages: readonly string[],
  candidates: readonly TraitCandidate[],
  dismissedHeadlines: readonly string[] = [],
): TraitCandidate[] {
  return candidates
    .filter((c) => !dismissedHeadlines.includes(c.headline))
    .map((c) => ({ ...c, evidence: filterVerifiedObservations(userMessages, c.evidence) }))
    .filter((c) => hasEnoughScenes(c.evidence));
}

const CRISIS_PATTERNS: readonly RegExp[] = [
  /死にたい/, /消えたい/, /いなくなりたい/, /自殺/, /自傷/, /リスカ/,
  /生きて(い)?たくない/, /生きる(の)?が(つらい|辛い|しんどい)/, /死んでしまいたい/,
  /終わりにしたい/, /殺してほしい/,
];

/** 自傷・自殺のほのめかしの簡易検出（キーワード）。モデル側の判定と併用する前提。 */
export function detectCrisis(text: string): boolean {
  const t = text.normalize("NFKC");
  return CRISIS_PATTERNS.some((p) => p.test(t));
}

export const CRISIS_RESOURCES = [
  { name: "まもろうよ こころ（厚生労働省）", url: "https://www.mhlw.go.jp/mamorouyokokoro/" },
  { name: "よりそいホットライン（24時間・無料）", phone: "0120-279-338" },
  { name: "いのちの電話", phone: "0570-783-556" },
] as const;

export const CRISIS_REPLY =
  "いま、とてもつらい気持ちを抱えているのですね。話してくれてありがとうございます。" +
  "ひとりで抱え込まず、話を聞いてくれる人に頼ってほしいと思っています。" +
  "下の窓口では、専門の人があなたの話を聞いてくれます。";

/** 1日の送信上限（サーバー側）。 */
export function isOverDailyLimit(sentToday: number, limit = 50): boolean {
  return sentToday >= limit;
}
