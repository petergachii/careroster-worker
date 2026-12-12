import { AppText, PlannedSection, Screen } from "@/components";

export default function Notifications() {
  return (
    <Screen>
      <AppText variant="title">Notifications</AppText>
      <PlannedSection
        title="Notification centre"
        phase="Phase 4"
        items={["Shift offers, changes and reminders", "Leave decisions and document reminders", "Push notifications that never show participant details on the lock screen"]}
      />
    </Screen>
  );
}
