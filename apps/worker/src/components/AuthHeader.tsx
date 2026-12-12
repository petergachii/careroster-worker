import { View } from "react-native";
import { useTheme } from "@/theme";
import { AppText } from "./AppText";

/** CareRoster band, as on the web app's sign-in pages. */
export function AuthHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  const t = useTheme();
  return (
    <View style={{ gap: t.spacing.sm, marginBottom: t.spacing.sm }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: t.spacing.sm }}>
        <View style={{ width: 32, height: 32, borderRadius: t.radius.md, backgroundColor: t.colors.primary, alignItems: "center", justifyContent: "center" }}>
          <AppText variant="bodyStrong" tone="onPrimary" accessibilityElementsHidden importantForAccessibility="no">
            C
          </AppText>
        </View>
        <AppText variant="heading">CareRoster Worker</AppText>
      </View>
      <AppText variant="title">{title}</AppText>
      {subtitle ? <AppText tone="muted">{subtitle}</AppText> : null}
    </View>
  );
}
