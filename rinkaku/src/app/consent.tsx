import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Button, Card, T } from "../components/ui";
import { useSession } from "../lib/session";
import { colors, spacing } from "../theme";

export default function Consent() {
  const { setConsented } = useSession();
  const router = useRouter();
  const [adult, setAdult] = useState(false);
  const [agree, setAgree] = useState(false);
  return (
    <ScrollView contentContainerStyle={s.c}>
      <T size={24} bold>はじめに</T>
      <T>「輪郭」は、あなたの相談から、場面をこえて表れる考え方の軸をそっと映し返すアプリです。次の内容に同意いただくまで、何も送信しません。</T>
      <Card>
        <T bold>送るデータ</T><T>あなたが入力した相談の文章と、推定された場面。</T>
        <T bold>送り先</T><T>返事と特徴の抽出のため、Anthropic社のAI（Claude）に送信します。</T>
        <T bold>保存先</T><T>会話と抽出結果は、当アプリのサーバー（Supabase）に、あなた本人だけが読める形で保存されます。AIの提供元には、入出力が原則30日以内に削除されるまで一時的に保持される場合があります。</T>
        <T bold>削除方法</T><T>設定から、会話の削除、または全データとアカウントの削除をいつでも行えます。</T>
      </Card>
      <Check on={adult} set={setAdult} label="18歳以上です" />
      <Check on={agree} set={setAgree} label="上記の内容を確認し、同意します" />
      <Button label="同意してはじめる" disabled={!(adult && agree)} onPress={() => { setConsented(true); router.replace("/(tabs)/consult"); }} />
      <T size={12} muted>※ このアプリは医療的な診断や助言を行うものではありません。</T>
    </ScrollView>
  );
}
function Check({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: string }) {
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => set(!on)} style={s.row}>
      <View style={[s.box, on && { backgroundColor: colors.accent }]} /><T>{label}</T>
    </Pressable>
  );
}
const s = StyleSheet.create({
  c: { padding: spacing.lg, paddingTop: 64, gap: spacing.md },
  row: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: spacing.sm },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: colors.accent },
});
