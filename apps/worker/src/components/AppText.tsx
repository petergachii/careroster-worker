import { Text, type TextProps } from "react-native";
import { MAX_FONT_SCALE, useTheme, type TypographyVariant } from "@/theme";

type Tone = "default" | "muted" | "primary" | "danger" | "success" | "onPrimary" | "onBand";

export type AppTextProps = TextProps & { variant?: TypographyVariant; tone?: Tone };

/** All text goes through here: theme colours, Geist, and dynamic type up to 2x. */
export function AppText({ variant = "body", tone = "default", style, ...rest }: AppTextProps) {
  const t = useTheme();
  const color = {
    default: t.colors.text,
    muted: t.colors.textMuted,
    primary: t.colors.primary,
    danger: t.colors.danger,
    success: t.colors.success,
    onPrimary: t.colors.onPrimary,
    onBand: t.colors.onBand,
  }[tone];
  const role = variant === "display" || variant === "title" || variant === "heading" ? "header" : undefined;
  return (
    <Text
      accessibilityRole={role}
      maxFontSizeMultiplier={MAX_FONT_SCALE}
      style={[t.typography[variant], { color }, style]}
      {...rest}
    />
  );
}
