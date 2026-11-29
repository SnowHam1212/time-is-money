import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  useFonts, ZenKakuGothicNew_400Regular, ZenKakuGothicNew_500Medium, ZenKakuGothicNew_700Bold,
} from "@expo-google-fonts/zen-kaku-gothic-new";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import { SessionProvider } from "../lib/session";
import { colors } from "../theme";

export default function RootLayout() {
  const [qc] = useState(() => new QueryClient());
  const [loaded] = useFonts({ ZenKakuGothicNew_400Regular, ZenKakuGothicNew_500Medium, ZenKakuGothicNew_700Bold });
  if (!loaded) return null;
  return (
    <QueryClientProvider client={qc}>
      <SessionProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />
      </SessionProvider>
    </QueryClientProvider>
  );
}
