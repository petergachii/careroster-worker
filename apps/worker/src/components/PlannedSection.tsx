import { View } from "react-native";
import { useTheme } from "@/theme";
import { AppText } from "./AppText";
import { Card } from "./Card";

/**
 * Structured placeholder for a Phase 2–4 feature: what it will do and which
 * release brings it. Shows no data, real or invented.
 */
export function PlannedSection({ title, phase, items }: { title: string; phase: string; items: string[] }) {
  const t = useTheme();
  return (
    <Card style={{ gap: t.spacing.sm }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: t.spacing.sm }}>
        <AppText variant="heading" style={{ flexShrink: 1 }}>
          {title}
        </AppText>
        <AppText variant="caption" tone="muted">
          {phase}
        </AppText>
      </View>
      {items.map((item) => (
        <AppText key={item} variant="small" tone="muted">
          {"• "}
          {item}
        </AppText>
      ))}
    </Card>
  );
}
