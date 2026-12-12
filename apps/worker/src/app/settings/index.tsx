import { router } from "expo-router";
import { Palette, ShieldCheck } from "lucide-react-native";
import { Card, ListRow, PlannedSection, Screen } from "@/components";
import { useThemeController, iconStroke } from "@/theme";

const LABEL = { system: "System default", light: "Light", dark: "Dark" } as const;

export default function SettingsHome() {
  const { theme: t, preference } = useThemeController();
  const ic = { size: t.iconSize.md, color: t.colors.textMuted, strokeWidth: iconStroke };
  return (
    <Screen edges={[]}>
      <Card style={{ paddingVertical: t.spacing.xs }}>
        <ListRow title="Appearance" subtitle={LABEL[preference]} icon={<Palette {...ic} />} onPress={() => router.push("/settings/appearance")} />
        <ListRow title="Security" subtitle="Sign-in, passkeys and sessions" icon={<ShieldCheck {...ic} />} onPress={() => router.push("/settings/security")} />
      </Card>
      <PlannedSection title="Notifications" phase="Phase 4" items={["Choose which alerts you get and how"]} />
      <PlannedSection title="Privacy" phase="Phase 4" items={["What this app stores on your phone, and clearing it"]} />
      <PlannedSection title="Account" phase="Phase 4" items={["Contact details and password"]} />
    </Screen>
  );
}
