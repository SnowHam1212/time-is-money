import { useState } from "react";
import { ScrollView, StyleSheet, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Text as SvgText } from "react-native-svg";
import { hasEnoughScenes } from "../../../supabase/functions/_shared/logic";
import { Button, Card, T } from "../../components/ui";
import { useSession } from "../../lib/session";
import { colors, font, spacing } from "../../theme";

export default function Profile() {
  const { traits, react, restate } = useSession();
  const shown = traits.filter((t) => t.status !== "rejected" && hasEnoughScenes(t.evidence));
  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
      <ScrollView contentContainerStyle={s.c}>
        <T size={24} bold>わたしの輪郭</T>
        {shown.length === 0 ? (
          <Card><T>まだ、輪郭が見えてくるほどの相談は集まっていません。いくつかの場面でお話しするうちに、重なるところが見つかるかもしれません。急がなくて大丈夫です。</T></Card>
        ) : shown.map((t) => <TraitCard key={t.id} t={t} onReact={react} onRestate={restate} />)}
        <T size={12} muted>※ 試作のため、表示は架空のデータです。</T>
      </ScrollView>
    </SafeAreaView>
  );
}

function Overlap({ scenes }: { scenes: string[] }) {
  const r = 38, w = 300, cx = w / 2, step = 54;
  const x0 = cx - ((scenes.length - 1) * step) / 2;
  return (
    <Svg width={w} height={110} accessibilityLabel={`場面の重なり: ${scenes.join("、")}`}>
      {scenes.map((sc, i) => <Circle key={sc} cx={x0 + i * step} cy={55} r={r} fill={colors.accent} fillOpacity={0.18} stroke={colors.accent} />)}
      {scenes.map((sc, i) => <SvgText key={sc + "t"} x={x0 + i * step} y={i % 2 ? 105 : 12} fontSize={12} fill={colors.text} textAnchor="middle" fontFamily={font.medium}>{sc}</SvgText>)}
    </Svg>
  );
}

function TraitCard({ t, onReact, onRestate }: { t: import("../../mock/data").MockTrait; onReact: (id: string, s: "confirmed" | "rejected") => void; onRestate: (id: string, v: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(t.restated ?? "");
  const scenes = [...new Set(t.evidence.map((e) => e.scene))];
  return (
    <Card>
      <Overlap scenes={scenes} />
      <T size={20} bold>{t.restated ?? t.headline}</T>
      <T>{t.description}</T>
      {t.evidence.map((e) => (
        <View key={e.scene + e.quote} style={s.q}><T size={12} muted>{e.scene}</T><T size={14}>「{e.quote}」</T></View>
      ))}
      <T size={13} bold>場面で変わるところ</T>
      <T size={13}>{t.sceneDifference}</T>
      <View style={s.row}>
        <Button label={t.status === "confirmed" ? "しっくりきた ✓" : "しっくりくる"} variant="secondary" onPress={() => onReact(t.id, "confirmed")} style={{ flex: 1 }} />
        <Button label="少し違う" variant="secondary" onPress={() => setEditing(true)} style={{ flex: 1 }} />
      </View>
      {editing && (
        <View style={{ gap: spacing.sm }}>
          <T size={13} muted>自分の言葉で言い直すこともできます（次回の抽出で優先します）。</T>
          <TextInput value={draft} onChangeText={setDraft} placeholder="たとえば「まず自分の納得を確かめたい人」" style={s.field} placeholderTextColor={colors.muted} />
          <View style={s.row}>
            <Button label="言い直す" disabled={!draft.trim()} onPress={() => { onRestate(t.id, draft.trim()); setEditing(false); }} style={{ flex: 1 }} />
            <Button label="この特徴は外す" variant="danger" onPress={() => onReact(t.id, "rejected")} style={{ flex: 1 }} />
          </View>
        </View>
      )}
    </Card>
  );
}
const s = StyleSheet.create({
  c: { padding: spacing.md, gap: spacing.md },
  q: { backgroundColor: colors.accentSoft, borderRadius: 10, padding: 10 },
  row: { flexDirection: "row", gap: spacing.sm },
  field: { minHeight: 44, backgroundColor: colors.background, borderRadius: 10, paddingHorizontal: 12, fontFamily: font.regular, color: colors.text, borderWidth: 1, borderColor: colors.border },
});
