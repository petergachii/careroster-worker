import { router } from "expo-router";
import { Check } from "lucide-react-native";
import { Card, ListRow, Screen } from "@/components";
import { useSession } from "@/features/session/SessionProvider";
import { iconStroke, useTheme } from "@/theme";

/** Switch organisation. Cached data from the previous one is cleared first. */
export default function Organisation() {
  const t = useTheme();
  const { state, setActiveOrganisation } = useSession();
  if (state.status !== "ready") return null;
  return (
    <Screen edges={[]}>
      <Card style={{ paddingVertical: t.spacing.xs }}>
        {state.memberships.map((m) => (
          <ListRow
            key={m.organisationId}
            title={m.organisationName}
            subtitle={m.roleName}
            trailing={m.organisationId === state.active.organisationId ? <Check size={t.iconSize.md} color={t.colors.primary} strokeWidth={iconStroke} /> : <></>}
            onPress={() => {
              void setActiveOrganisation(m.organisationId).then(() => router.back());
            }}
          />
        ))}
      </Card>
    </Screen>
  );
}
