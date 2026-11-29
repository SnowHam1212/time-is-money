import { Tabs } from "expo-router";
import { colors, font } from "../../theme";

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false, tabBarActiveTintColor: colors.accent, tabBarInactiveTintColor: colors.muted,
      tabBarLabelStyle: { fontFamily: font.medium, fontSize: 12 }, tabBarStyle: { backgroundColor: colors.card, height: 64, paddingBottom: 8 },
      tabBarIcon: () => null,
    }}>
      <Tabs.Screen name="consult" options={{ title: "相談する" }} />
      <Tabs.Screen name="profile" options={{ title: "わたしの輪郭" }} />
      <Tabs.Screen name="settings" options={{ title: "設定" }} />
    </Tabs>
  );
}
