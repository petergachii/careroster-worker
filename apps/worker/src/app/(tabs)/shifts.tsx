import { AppText, PlannedSection, Screen } from "@/components";

export default function MyShifts() {
  return (
    <Screen>
      <AppText variant="title">My Shifts</AppText>
      <PlannedSection title="Shift list and calendar" phase="Phase 2" items={["Today, upcoming and completed shifts", "List and calendar views", "Accept or decline offers"]} />
      <PlannedSection title="Shift detail" phase="Phase 2" items={["Times, house and support instructions", "Participant header that opens their profile", "Checklist, clock in and clock out"]} />
    </Screen>
  );
}
