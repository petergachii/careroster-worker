import { View } from "react-native";
import { useTheme } from "@/theme";
import { AppText } from "./AppText";
import { Card } from "./Card";

/** A section that isn't built yet, or has nothing to show. Says plainly what will be here. */
export function EmptyState({ icon, title, message, children }: { icon?: React.ReactNode; title: string; message: string; children?: React.ReactNode }) {
  const t = useTheme();
  return (
    <Card elevation="none" style={{ alignItems: "center", gap: t.spacing.sm, paddingVertical: t.spacing.xxl }}>
      {icon ? <View accessibilityElementsHidden importantForAccessibility="no">{icon}</View> : null}
      <AppText variant="heading" style={{ textAlign: "center" }}>
        {title}
      </AppText>
      <AppText variant="small" tone="muted" style={{ textAlign: "center" }}>
        {message}
      </AppText>
      {children}
    </Card>
  );
}
