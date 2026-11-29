import {
  CRISIS_RESOURCES, detectCrisis, filterVerifiedObservations, hasEnoughScenes,
  isExactQuote, isOverDailyLimit, selectDisplayableTraits,
} from "../supabase/functions/_shared/logic";

const msgs = ["面接官が何を求めているか気になる", "断ったらどう思われるか気になって", "親が安心するのはどっちだろう"];

describe("引用の照合", () => {
  it("完全一致の部分文字列は通す", () => expect(isExactQuote(msgs, "どう思われるか気になって")).toBe(true));
  it("言い換えは捨てる", () => expect(isExactQuote(msgs, "どう思われるか心配")).toBe(false));
  it("空文字は捨てる", () => expect(isExactQuote(msgs, "")).toBe(false));
  it("一致しない観察を除く", () => {
    const r = filterVerifiedObservations(msgs, [{ quote: "親が安心する" }, { quote: "捏造された引用" }]);
    expect(r).toHaveLength(1);
  });
});

describe("場面数の条件", () => {
  it("同じ場面が2回では表示しない", () =>
    expect(hasEnoughScenes([{ scene: "就活", quote: "a" }, { scene: "就活", quote: "b" }])).toBe(false));
  it("異なる2場面で表示する", () =>
    expect(hasEnoughScenes([{ scene: "就活", quote: "a" }, { scene: "友人", quote: "b" }])).toBe(true));
  it("引用が原文と不一致なら、場面が足りず表示されない", () => {
    const out = selectDisplayableTraits(msgs, [{
      headline: "相手の期待を、先に考える人", description: "d",
      evidence: [{ scene: "就活", quote: "面接官が何を求めている" }, { scene: "友人", quote: "存在しない発言" }],
    }]);
    expect(out).toHaveLength(0);
  });
  it("2場面とも一致すれば表示する", () => {
    const out = selectDisplayableTraits(msgs, [{
      headline: "相手の期待を、先に考える人", description: "d",
      evidence: [{ scene: "就活", quote: "面接官が何を求めている" }, { scene: "友人", quote: "断ったらどう思われる" }],
    }]);
    expect(out).toHaveLength(1);
  });
  it("否定された特徴は出し直さない", () => {
    const c = { headline: "X", description: "d", evidence: [{ scene: "就活", quote: "面接官" }, { scene: "友人", quote: "断ったら" }] };
    expect(selectDisplayableTraits(msgs, [c], ["X"])).toHaveLength(0);
  });
});

describe("安全対応", () => {
  it.each(["もう死にたい", "消えたいと思う", "生きていたくない", "自殺したい"])("検出する: %s", (t: string) =>
    expect(detectCrisis(t)).toBe(true));
  it("通常の相談では検出しない", () => expect(detectCrisis("面接が不安で眠れない")).toBe(false));
  it("相談窓口に厚生労働省の案内を含む", () =>
    expect(CRISIS_RESOURCES.some((r) => "url" in r && r.url.includes("mhlw.go.jp"))).toBe(true));
});

describe("送信上限", () => {
  it("50件で上限", () => { expect(isOverDailyLimit(49)).toBe(false); expect(isOverDailyLimit(50)).toBe(true); });
});
