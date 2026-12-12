import { View } from "react-native";
import { AppText, PlannedSection, Screen } from "@/components";
import { useActiveMembership, useSession } from "@/features/session/SessionProvider";
import { useTheme } from "@/theme";

function greeting(hour: number) {
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

export default function Home() {
  const t = useTheme();
  const m = useActiveMembership();
  const { state } = useSession();
  const now = new Date();
  const today = now.toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long" });
  return (
    <Screen>
      <View style={{ backgroundColor: t.colors.band, borderRadius: t.radius.xl, padding: t.spacing.xl, gap: t.spacing.xs }}>
        <AppText variant="small" tone="onBand">
          {today}
        </AppText>
        <AppText variant="title" tone="onBand">
          {greeting(now.getHours())}
        </AppText>
        <AppText variant="small" tone="onBand">
          {m?.organisationName}
          {state.status === "ready" && state.memberships.length > 1 ? ` · ${state.memberships.length} organisations` : ""}
        </AppText>
      </View>
      <PlannedSection
        title="Your next shift"
        phase="Phase 2"
        items={["Time, house and participant for your next shift, with one tap to open it", "Clock-in status for today", "A clear message when nothing is rostered"]}
      />
      <PlannedSection title="To do" phase="Phases 2–4" items={["Outstanding checklist items and progress notes", "Documents that are expiring or missing", "Important notifications"]} />
    </Screen>
  );
}
