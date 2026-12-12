import { View } from "react-native";
import { env } from "@/lib/env";
import { AppText } from "./AppText";

/** Non-production builds say so on every screen, so test data is never mistaken for real data. */
export function EnvironmentBanner() {
  if (env.appEnv === "production") return null;
  const label = env.appEnv === "development" ? "Development build · test data only" : "Staging build · test data only";
  return (
    <View
      accessibilityRole="text"
      accessibilityLabel={label}
      style={{ backgroundColor: env.appEnv === "development" ? "#5E4DA1" : "#905211", paddingVertical: 4, alignItems: "center" }}
    >
      <AppText variant="caption" style={{ color: "#FFFFFF" }}>
        {label}
      </AppText>
    </View>
  );
}
