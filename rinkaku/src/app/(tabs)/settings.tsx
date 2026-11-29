import { useRouter } from "expo-router";
import { Alert, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Card, T } from "../../components/ui";
import { useSession } from "../../lib/session";
import { spacing } from "../../theme";

export default function Settings() {
  const { clearMessages, deleteAll } = useSession();
  const router = useRouter();
  const confirm = (title: string, run: () => void) =>
    Alert.alert(title, "この操作は取り消せません。", [{ text: "やめる", style: "cancel" }, { text: "削除する", style: "destructive", onPress: run }]);
  return (
    <SafeAreaView style={{ flex: 1 }} edges={["top"]}>
      <ScrollView contentContainerStyle={s.c}>
        <T size={24} bold>設定</T>
        <Card>
          <T bold>会話の削除</T><T size={13}>これまでの会話を削除します。</T>
          <Button label="会話を削除" variant="secondary" onPress={() => confirm("会話を削除しますか？", clearMessages)} />
        </Card>
        <Card>
          <T bold>全データとアカウントの削除</T><T size={13}>会話・特徴・アカウントをすべて削除します。</T>
          <Button label="すべて削除" variant="danger" onPress={() => confirm("すべて削除しますか？", () => { deleteAll(); router.replace("/consent"); })} />
        </Card>
        <Card>
          <T bold>プライバシーについて</T>
          <T size={13}>相談内容は、返事と特徴の抽出のためにAI（Anthropic社のClaude）へ送信され、あなた本人だけが読める形で保存されます。相談内容をログや分析ツールに出すことはありません。</T>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({ c: { padding: spacing.md, gap: spacing.md } });
