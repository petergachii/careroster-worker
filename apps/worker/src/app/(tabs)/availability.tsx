import { AppText, PlannedSection, Screen } from "@/components";

export default function Availability() {
  return (
    <Screen>
      <AppText variant="title">Availability</AppText>
      <PlannedSection title="Weekly availability" phase="Phase 4" items={["Your regular weekly pattern", "Dates you're unavailable"]} />
      <PlannedSection title="Leave" phase="Phase 4" items={["Request leave", "Pending, approved and declined requests"]} />
    </Screen>
  );
}
