import { ActivityIndicator, Pressable, StyleSheet, View, type PressableProps } from "react-native";
import { MIN_TOUCH, useTheme } from "@/theme";
import { AppText } from "./AppText";

type Variant = "primary" | "secondary" | "ghost" | "danger";

export type ButtonProps = Omit<PressableProps, "children"> & {
  label: string;
  variant?: Variant;
  loading?: boolean;
  icon?: React.ReactNode;
};

export function Button({ label, variant = "primary", loading = false, disabled, icon, style, ...rest }: ButtonProps) {
  const t = useTheme();
  const c = t.colors;
  const palette = {
    primary: { bg: c.primary, fg: c.onPrimary, border: c.primary },
    secondary: { bg: c.secondary, fg: c.onSecondary, border: c.secondary },
    ghost: { bg: "transparent", fg: c.primary, border: c.border },
    danger: { bg: c.danger, fg: t.scheme === "dark" ? c.background : "#FFFFFF", border: c.danger },
  }[variant];
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!inactive, busy: loading }}
      disabled={inactive}
      style={(state) => [
        styles.base,
        { backgroundColor: palette.bg, borderColor: palette.border, borderRadius: t.radius.md, opacity: inactive ? 0.55 : state.pressed ? 0.85 : 1 },
        typeof style === "function" ? style(state) : style,
      ]}
      {...rest}
    >
      <View style={styles.row}>
        {loading ? <ActivityIndicator color={palette.fg} /> : icon}
        <AppText variant="bodyStrong" style={{ color: palette.fg }}>
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: MIN_TOUCH, paddingHorizontal: 16, justifyContent: "center", alignItems: "center", borderWidth: 1 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
});
