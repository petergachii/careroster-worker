import { Pressable, View } from "react-native";
import { Check } from "lucide-react-native";
import { AppText } from "@/components";
import { MIN_TOUCH, useTheme } from "@/theme";

export function Checkbox({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      accessibilityLabel={label}
      disabled={disabled}
      onPress={() => onChange(!checked)}
      style={{ flexDirection: "row", alignItems: "flex-start", gap: t.spacing.md, minHeight: MIN_TOUCH, paddingVertical: t.spacing.xs }}
    >
      <View
        style={{
          width: 24,
          height: 24,
          marginTop: 1,
          borderRadius: 6,
          borderWidth: 2,
          borderColor: checked ? t.colors.primary : t.colors.inputBorder,
          backgroundColor: checked ? t.colors.primary : "transparent",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {checked ? <Check size={16} color={t.colors.onPrimary} strokeWidth={3} /> : null}
      </View>
      <AppText variant="small" style={{ flex: 1 }}>
        {label}
      </AppText>
    </Pressable>
  );
}
