import { View } from "react-native";
import { useTheme } from "@/theme";
import { AppText } from "./AppText";

type Tone = "neutral" | "primary" | "success" | "warning" | "danger";

export function Badge({ label, tone = "neutral" }: { label: string; tone?: Tone }) {
  const t = useTheme();
  const c = t.colors;
  const map = {
    neutral: [c.surfaceMuted, c.text],
    primary: [c.accent, c.onAccent],
    success: [c.success, t.scheme === "dark" ? c.background : "#FFFFFF"],
    warning: [c.warning, c.onWarning],
    danger: [c.danger, t.scheme === "dark" ? c.background : "#FFFFFF"],
  } as const;
  const [bg, fg] = map[tone];
  return (
    <View style={{ alignSelf: "flex-start", backgroundColor: bg, borderRadius: t.radius.full, paddingHorizontal: 10, paddingVertical: 2 }}>
      <AppText variant="caption" style={{ color: fg }}>
        {label}
      </AppText>
    </View>
  );
}
