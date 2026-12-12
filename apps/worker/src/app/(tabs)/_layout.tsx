import { Tabs } from "expo-router";
import { Bell, CalendarCheck2, CalendarClock, House, UserRound } from "lucide-react-native";
import { iconStroke, useTheme } from "@/theme";
import { useActiveMembership } from "@/features/session/SessionProvider";
import { visibleTabs } from "@/features/session/access";

/** Five tabs. A tab the worker's role can't use is hidden; the database refuses the data anyway. */
export default function TabsLayout() {
  const t = useTheme();
  const show = visibleTabs(useActiveMembership());
  const icon = (Icon: typeof House) =>
    function TabIcon({ color }: { color: unknown }) {
      return <Icon size={t.iconSize.lg} color={String(color)} strokeWidth={iconStroke} />;
    };
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.colors.tabActive,
        tabBarInactiveTintColor: t.colors.tabInactive,
        tabBarStyle: { backgroundColor: t.colors.tabBar, borderTopColor: t.colors.border },
        tabBarLabelStyle: { fontFamily: t.typography.caption.fontFamily, fontSize: 12 },
        tabBarAllowFontScaling: true,
        sceneStyle: { backgroundColor: t.colors.background },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home", tabBarIcon: icon(House), tabBarAccessibilityLabel: "Home" }} />
      <Tabs.Screen name="shifts" options={{ title: "My Shifts", tabBarIcon: icon(CalendarClock), href: show.shifts ? undefined : null }} />
      <Tabs.Screen name="availability" options={{ title: "Availability", tabBarIcon: icon(CalendarCheck2), href: show.availability ? undefined : null }} />
      <Tabs.Screen name="notifications" options={{ title: "Notifications", tabBarIcon: icon(Bell) }} />
      <Tabs.Screen name="profile" options={{ title: "Profile", tabBarIcon: icon(UserRound) }} />
    </Tabs>
  );
}

