import { router } from "expo-router";
import { Building2, Settings } from "lucide-react-native";
import { AppText, Button, Card, ListRow, PlannedSection, Screen } from "@/components";
import { useActiveMembership, useSession } from "@/features/session/SessionProvider";
import { iconStroke, useTheme } from "@/theme";

export default function Profile() {
  const t = useTheme();
  const { state, signOut } = useSession();
  const m = useActiveMembership();
  const ic = { size: t.iconSize.md, color: t.colors.textMuted, strokeWidth: iconStroke };
  return (
    <Screen>
      <AppText variant="title">Profile</AppText>
      <Card style={{ gap: 2 }}>
        <AppText variant="bodyStrong">{state.status === "ready" ? state.email : ""}</AppText>
        <AppText variant="small" tone="muted">
          {m?.roleName} · {m?.organisationName}
        </AppText>
      </Card>
      <Card style={{ paddingVertical: t.spacing.xs }}>
        {state.status === "ready" && state.memberships.length > 1 ? (
          <ListRow title="Organisation" subtitle={m?.organisationName} icon={<Building2 {...ic} />} onPress={() => router.push("/settings/organisation")} />
        ) : null}
        <ListRow title="Settings" subtitle="Appearance, security, notifications, privacy" icon={<Settings {...ic} />} onPress={() => router.push("/settings")} />
      </Card>
      <PlannedSection title="Document Hub" phase="Phase 4" items={["Qualifications, certificates and training", "Expiry dates and approval status"]} />
      <Button label="Sign out" variant="ghost" onPress={() => void signOut()} />
    </Screen>
  );
}
