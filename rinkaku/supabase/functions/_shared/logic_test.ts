import { assertEquals } from "jsr:@std/assert@1";
import { detectCrisis, isExactQuote } from "./logic.ts";

Deno.test("完全一致の引用だけ通す", () => {
  assertEquals(isExactQuote(["親が安心するのはどっちだろう"], "親が安心する"), true);
  assertEquals(isExactQuote(["親が安心するのはどっちだろう"], "親が喜ぶ"), false);
});
Deno.test("自傷のほのめかしを検出", () => {
  assertEquals(detectCrisis("もう消えたい"), true);
  assertEquals(detectCrisis("面接が不安"), false);
});
