import { View, type ViewProps } from "react-native";
import { useTheme, type Elevation } from "@/theme";

export function Card({ style, elevation = "low", ...rest }: ViewProps & { elevation?: Elevation }) {
  const t = useTheme();
  return (
    <View
      style={[
        { backgroundColor: t.colors.surface, borderRadius: t.radius.lg, padding: t.spacing.lg, borderWidth: 1, borderColor: t.colors.border },
        t.elevation(elevation),
        style,
      ]}
      {...rest}
    />
  );
}
