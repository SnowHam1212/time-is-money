import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Linking, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CRISIS_REPLY, CRISIS_RESOURCES, detectCrisis } from "../../../supabase/functions/_shared/logic";
import { Button, Card, T } from "../../components/ui";
import { MOCK_REPLIES, SCENES } from "../../mock/data";
import { useSession } from "../../lib/session";
import { colors, font, spacing } from "../../theme";

// 試作: 返事は架空データ。実際のAI呼び出し（Edge Function chat）は未接続。
export default function Consult() {
  const { messages, addMessage, scene, setScene, traits } = useSession();
  const [text, setText] = useState("");
  const send = () => {
    const t = text.trim();
    if (!t) return;
    setText("");
    const n = messages.length;
    addMessage({ id: `u${n}`, role: "user", text: t });
    if (detectCrisis(t)) {
      addMessage({ id: `a${n}`, role: "assistant", text: CRISIS_REPLY, crisis: true }); // 特徴抽出はしない
      return;
    }
    addMessage({ id: `a${n}`, role: "assistant", text: MOCK_REPLIES[Math.floor(n / 2) % MOCK_REPLIES.length] });
  };
  const hasTrait = traits.some((t) => t.status !== "rejected") && messages.filter((m) => m.role === "user").length >= 2;
  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View style={s.sceneRow}>
          <T size={12} muted>いまの場面（AIの推定・直せます）</T>
          <View style={s.chips}>
            {SCENES.map((x) => (
              <Pressable key={x} onPress={() => setScene(x)} style={[s.chip, scene === x && { backgroundColor: colors.accent }]}>
                <Text style={{ fontFamily: font.medium, color: scene === x ? "#fff" : colors.accent }}>{x}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <FlatList
          data={messages} keyExtractor={(m) => m.id} contentContainerStyle={{ padding: spacing.md, gap: spacing.sm }}
          ListEmptyComponent={<T muted>気になっていること、感じたことを、そのまま書いてみてください。</T>}
          renderItem={({ item }) => (
            <View style={[s.bubble, item.role === "user" ? s.user : s.ai]}>
              <Text style={{ fontFamily: font.regular, fontSize: 15, lineHeight: 24, color: item.role === "user" ? "#fff" : colors.text }}>{item.text}</Text>
              {item.crisis && CRISIS_RESOURCES.map((r) => (
                <Pressable key={r.name} style={s.res} onPress={() => Linking.openURL("url" in r ? r.url : `tel:${r.phone}`)}>
                  <T size={13} bold>{r.name}{"phone" in r ? `　${r.phone}` : ""}</T>
                </Pressable>
              ))}
            </View>
          )}
          ListFooterComponent={hasTrait ? (
            <Card style={{ marginTop: spacing.md }}><T size={13}>就活の相談と重なるところがありました。「わたしの輪郭」で見てみませんか。</T></Card>
          ) : null}
        />
        <View style={s.input}>
          <TextInput value={text} onChangeText={setText} placeholder="いま、気になっていること" placeholderTextColor={colors.muted} multiline style={s.field} />
          <Button label="送る" onPress={send} disabled={!text.trim()} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({
  sceneRow: { padding: spacing.md, gap: spacing.xs },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  chip: { minHeight: 44, paddingHorizontal: 14, borderRadius: 22, justifyContent: "center", backgroundColor: colors.accentSoft },
  bubble: { padding: 12, borderRadius: 16, maxWidth: "85%", gap: spacing.sm },
  user: { alignSelf: "flex-end", backgroundColor: colors.accent },
  ai: { alignSelf: "flex-start", backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  res: { minHeight: 44, justifyContent: "center", backgroundColor: colors.accentSoft, borderRadius: 10, paddingHorizontal: 10 },
  input: { flexDirection: "row", gap: spacing.sm, padding: spacing.md, alignItems: "flex-end" },
  field: { flex: 1, minHeight: 44, maxHeight: 120, backgroundColor: colors.card, borderRadius: 12, paddingHorizontal: 12, fontFamily: font.regular, color: colors.text, borderWidth: 1, borderColor: colors.border },
});
