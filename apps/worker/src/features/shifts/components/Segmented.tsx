import { Pressable, View } from "react-native";
import { AppText } from "@/components";
import { MIN_TOUCH, useTheme } from "@/theme";

/** A row of mutually exclusive choices (read by screen readers as tabs). */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string; count?: number }[];
  onChange: (v: T) => void;
  label: string;
}) {
  const t = useTheme();
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={label}
      style={{ flexDirection: "row", backgroundColor: t.colors.surfaceMuted, borderRadius: t.radius.md, padding: 4, gap: 4 }}
    >
      {options.map((o) => {
        const selected = o.value === value;
        const text = o.count != null ? `${o.label} (${o.count})` : o.label;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={text}
            onPress={() => onChange(o.value)}
            style={{
              flex: 1,
              minHeight: MIN_TOUCH - 8,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: t.radius.sm,
              backgroundColor: selected ? t.colors.surface : "transparent",
              borderWidth: selected ? 1 : 0,
              borderColor: t.colors.border,
              paddingHorizontal: t.spacing.xs,
            }}
          >
            <AppText variant="label" tone={selected ? "primary" : "muted"} numberOfLines={1}>
              {text}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
