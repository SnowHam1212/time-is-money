import React from "react";
import { Pressable, StyleSheet, Text, View, type ViewStyle } from "react-native";
import { colors, font, MIN_TOUCH, spacing } from "../theme";

export function Button({ label, onPress, variant = "primary", disabled, style }: {
  label: string; onPress: () => void; variant?: "primary" | "secondary" | "danger"; disabled?: boolean; style?: ViewStyle;
}) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
      style={[s.btn, variant === "primary" && s.primary, variant === "secondary" && s.secondary, variant === "danger" && s.danger, disabled && { opacity: 0.4 }, style]}>
      <Text style={[s.btnText, variant === "primary" ? { color: "#fff" } : { color: variant === "danger" ? "#a3262e" : colors.accent }]}>{label}</Text>
    </Pressable>
  );
}
export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[s.card, style]}>{children}</View>;
}
export function T({ children, size = 15, bold, muted }: { children: React.ReactNode; size?: number; bold?: boolean; muted?: boolean }) {
  return <Text style={{ fontFamily: bold ? font.bold : font.regular, fontSize: size, lineHeight: size * 1.6, color: muted ? colors.muted : colors.text }}>{children}</Text>;
}
const s = StyleSheet.create({
  btn: { minHeight: MIN_TOUCH, paddingHorizontal: spacing.md, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  primary: { backgroundColor: colors.accent },
  secondary: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.accent },
  danger: { backgroundColor: colors.card, borderWidth: 1, borderColor: "#a3262e" },
  btnText: { fontFamily: font.bold, fontSize: 15 },
  card: { backgroundColor: colors.card, borderRadius: 16, padding: spacing.md, gap: spacing.sm, borderWidth: 1, borderColor: colors.border },
});
