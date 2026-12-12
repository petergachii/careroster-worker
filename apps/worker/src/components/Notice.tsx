import { View } from "react-native";
import { useTheme } from "@/theme";
import { AppText } from "./AppText";

/** Inline message: errors, success and information. Announced to screen readers. */
export function Notice({ tone = "info", title, message }: { tone?: "info" | "error" | "success"; title?: string; message: string }) {
  const t = useTheme();
  const border = tone === "error" ? t.colors.danger : tone === "success" ? t.colors.success : t.colors.focus;
  return (
    <View
      accessibilityRole={tone === "error" ? "alert" : "summary"}
      accessibilityLiveRegion="polite"
      style={{ borderLeftWidth: 4, borderLeftColor: border, backgroundColor: t.colors.surfaceMuted, padding: t.spacing.md, borderRadius: t.radius.md, gap: 2 }}
    >
      {title ? <AppText variant="bodyStrong">{title}</AppText> : null}
      <AppText variant="small">{message}</AppText>
    </View>
  );
}
