import { Pressable, View } from "react-native";
import { ChevronRight, MapPin, UsersRound } from "lucide-react-native";
import { AppText, Badge } from "@/components";
import { iconStroke, MIN_TOUCH, useTheme } from "@/theme";
import { STATUS_LABEL, shiftTimes, type MyShift } from "../model";

const tone = (s: MyShift) =>
  s.shiftStatus === "cancelled" || s.assignmentStatus === "cancelled" || s.assignmentStatus === "declined"
    ? "danger"
    : s.assignmentStatus === "offered" || s.assignmentStatus === "assigned"
      ? "warning"
      : "success";

/** One shift in a list. The whole card opens the shift. */
export function ShiftCard({ shift, timeZone, onPress, showDay = true }: { shift: MyShift; timeZone: string; onPress: () => void; showDay?: boolean }) {
  const t = useTheme();
  const { day, time } = shiftTimes(shift.startsAt, shift.endsAt, timeZone);
  const status = shift.shiftStatus === "cancelled" ? "Cancelled" : (STATUS_LABEL[shift.assignmentStatus] ?? shift.assignmentStatus);
  const where = [shift.location, shift.suburb].filter(Boolean).join(", ");
  const ic = { size: t.iconSize.sm, color: t.colors.textMuted, strokeWidth: iconStroke };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${shift.title}, ${showDay ? `${day}, ` : ""}${time}, ${status}`}
      accessibilityHint="Opens the shift"
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: t.colors.surface,
        borderColor: t.colors.border,
        borderWidth: 1,
        borderRadius: t.radius.lg,
        padding: t.spacing.lg,
        minHeight: MIN_TOUCH,
        opacity: pressed ? 0.85 : 1,
        flexDirection: "row",
        alignItems: "center",
        gap: t.spacing.md,
      })}
    >
      <View style={{ flex: 1, gap: t.spacing.xs }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: t.spacing.sm, flexWrap: "wrap" }}>
          <AppText variant="label" tone="primary">
            {showDay ? `${day} · ` : ""}
            {time}
          </AppText>
          <Badge label={status} tone={tone(shift)} />
        </View>
        <AppText variant="bodyStrong">{shift.title}</AppText>
        {where ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: t.spacing.xs }}>
            <MapPin {...ic} />
            <AppText variant="small" tone="muted">
              {where}
            </AppText>
          </View>
        ) : null}
        {shift.participants.length ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: t.spacing.xs }}>
            <UsersRound {...ic} />
            <AppText variant="small" tone="muted">
              {shift.participants.join(", ")}
            </AppText>
          </View>
        ) : null}
      </View>
      <ChevronRight size={t.iconSize.md} color={t.colors.textMuted} strokeWidth={iconStroke} />
    </Pressable>
  );
}
