import { Pressable, View } from "react-native";
import { ChevronRight } from "lucide-react-native";
import { iconStroke, MIN_TOUCH, useTheme } from "@/theme";
import { AppText } from "./AppText";

type Props = { title: string; subtitle?: string; onPress?: () => void; icon?: React.ReactNode; trailing?: React.ReactNode; accessibilityHint?: string };

export function ListRow({ title, subtitle, onPress, icon, trailing, accessibilityHint }: Props) {
  const t = useTheme();
  const content = (
    <View style={{ flexDirection: "row", alignItems: "center", gap: t.spacing.md, minHeight: MIN_TOUCH, paddingVertical: t.spacing.sm }}>
      {icon}
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong">{title}</AppText>
        {subtitle ? <AppText variant="small" tone="muted">{subtitle}</AppText> : null}
      </View>
      {trailing ?? (onPress ? <ChevronRight size={t.iconSize.md} color={t.colors.textMuted} strokeWidth={iconStroke} /> : null)}
    </View>
  );
  if (!onPress) return content;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title} accessibilityHint={accessibilityHint} onPress={onPress}>
      {content}
    </Pressable>
  );
}
