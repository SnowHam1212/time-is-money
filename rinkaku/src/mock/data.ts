// 架空の文章のみ。実在の相談内容は使わない。
import type { Evidence } from "../../supabase/functions/_shared/logic";

export interface MockTrait {
  id: string; headline: string; description: string; sceneDifference: string;
  evidence: Evidence[]; status: "active" | "confirmed" | "rejected"; restated?: string;
}
export const MOCK_TRAITS: MockTrait[] = [
  {
    id: "t1", headline: "相手の期待を、先に考える人",
    description: "どの場面でも、自分がどうしたいかより先に、相手が何を求めているかを気にして判断しているようです。",
    sceneDifference: "友人との場面では、期待に応えるより関係を壊さないことを大事にしているようです。",
    evidence: [
      { scene: "就活", quote: "面接官が何を求めているか気になる" },
      { scene: "友人", quote: "断ったらどう思われるか気になって" },
      { scene: "家族", quote: "親が安心するのはどっちだろう" },
    ],
    status: "active",
  },
];
export const SCENES = ["就活", "友人", "家族", "仕事", "その他"] as const;
export const MOCK_REPLIES = [
  "それは気になりますよね。そのとき、いちばん引っかかっているのはどんなところでしょうか。",
  "話してくれてありがとうございます。そう感じたのは、自然なことのようです。",
];
