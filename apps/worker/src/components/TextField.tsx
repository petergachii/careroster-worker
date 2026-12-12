import { useState } from "react";
import { TextInput, View, type TextInputProps } from "react-native";
import { MAX_FONT_SCALE, MIN_TOUCH, useTheme } from "@/theme";
import { AppText } from "./AppText";

export type TextFieldProps = TextInputProps & { label: string; error?: string; hint?: string };

export function TextField({ label, error, hint, style, onFocus, onBlur, ...rest }: TextFieldProps) {
  const t = useTheme();
  const [focused, setFocused] = useState(false);
  const borderColor = error ? t.colors.danger : focused ? t.colors.focus : t.colors.inputBorder;
  return (
    <View style={{ gap: t.spacing.xs }}>
      <AppText variant="label">{label}</AppText>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={hint}
        aria-invalid={!!error}
        maxFontSizeMultiplier={MAX_FONT_SCALE}
        placeholderTextColor={t.colors.textMuted}
        {...rest}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          t.typography.body,
          {
            minHeight: MIN_TOUCH,
            borderWidth: focused || error ? 2 : 1,
            borderColor,
            borderRadius: t.radius.md,
            paddingHorizontal: t.spacing.md,
            color: t.colors.text,
            backgroundColor: t.colors.surface,
          },
          style,
        ]}
      />
      {error ? (
        <AppText variant="small" tone="danger" accessibilityLiveRegion="polite" accessibilityRole="alert">
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="small" tone="muted">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}
