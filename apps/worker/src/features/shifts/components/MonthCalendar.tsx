import { Pressable, View } from "react-native";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { AppText } from "@/components";
import { iconStroke, MIN_TOUCH, useTheme } from "@/theme";
import { monthGrid, type MyShift } from "../model";

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];
const WEEKDAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

type Props = {
  year: number;
  month: number;
  todayKey: string;
  selectedKey: string;
  byDay: Map<string, MyShift[]>;
  onSelect: (key: string) => void;
  onMonth: (delta: -1 | 1) => void;
};

/** Month grid (Monday first). A dot marks a day with shifts; tap a day to list them. */
export function MonthCalendar({ year, month, todayKey, selectedKey, byDay, onSelect, onMonth }: Props) {
  const t = useTheme();
  const title = new Date(Date.UTC(year, month, 1)).toLocaleDateString("en-AU", { month: "long", year: "numeric", timeZone: "UTC" });
  const navBtn = (delta: -1 | 1) => {
    const Icon = delta < 0 ? ChevronLeft : ChevronRight;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={delta < 0 ? "Previous month" : "Next month"}
        onPress={() => onMonth(delta)}
        style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: "center", justifyContent: "center" }}
      >
        <Icon size={t.iconSize.lg} color={t.colors.primary} strokeWidth={iconStroke} />
      </Pressable>
    );
  };
  return (
    <View style={{ gap: t.spacing.sm }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        {navBtn(-1)}
        <AppText variant="heading" accessibilityLiveRegion="polite">
          {title}
        </AppText>
        {navBtn(1)}
      </View>
      <View style={{ flexDirection: "row" }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {WEEKDAYS.map((d, i) => (
          <AppText key={i} variant="caption" tone="muted" style={{ flex: 1, textAlign: "center" }}>
            {d}
          </AppText>
        ))}
      </View>
      {monthGrid(year, month).map((week) => (
        <View key={week[0].key} style={{ flexDirection: "row" }}>
          {week.map((d, i) => {
            const count = byDay.get(d.key)?.length ?? 0;
            const selected = d.key === selectedKey;
            const today = d.key === todayKey;
            const date = new Date(`${d.key}T00:00:00Z`).toLocaleDateString("en-AU", { day: "numeric", month: "long", timeZone: "UTC" });
            return (
              <Pressable
                key={d.key}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`${WEEKDAY_NAMES[i]} ${date}${today ? ", today" : ""}, ${count ? `${count} shift${count > 1 ? "s" : ""}` : "no shifts"}`}
                onPress={() => onSelect(d.key)}
                style={{ flex: 1, alignItems: "center", paddingVertical: 4, minHeight: MIN_TOUCH }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: selected ? t.colors.primary : "transparent",
                    borderWidth: today && !selected ? 1.5 : 0,
                    borderColor: t.colors.primary,
                  }}
                >
                  <AppText variant="label" tone={selected ? "onPrimary" : d.inMonth ? "default" : "muted"}>
                    {d.day}
                  </AppText>
                </View>
                <View style={{ height: 6, width: 6, marginTop: 2, borderRadius: 3, backgroundColor: count ? t.colors.primary : "transparent" }} />
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
