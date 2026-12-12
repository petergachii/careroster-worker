import { ScrollView, StyleSheet, View, type ScrollViewProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "@/theme";
import { EnvironmentBanner } from "./EnvironmentBanner";

type Props = ScrollViewProps & { scroll?: boolean; edges?: ("top" | "bottom" | "left" | "right")[] };

/** Page container: theme background, safe areas, environment banner, scrolling by default. */
export function Screen({ children, scroll = true, edges = ["top"], contentContainerStyle, ...rest }: Props) {
  const t = useTheme();
  const pad = { padding: t.spacing.lg, gap: t.spacing.lg };
  return (
    <SafeAreaView edges={edges} style={[styles.fill, { backgroundColor: t.colors.background }]}>
      <EnvironmentBanner />
      {scroll ? (
        <ScrollView contentContainerStyle={[pad, contentContainerStyle]} keyboardShouldPersistTaps="handled" {...rest}>
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.fill, pad]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
