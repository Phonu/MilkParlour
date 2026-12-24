import type { ReactNode } from "react";
import { Image, View } from "react-native";

export function AppBackground({ children }: { children: ReactNode }) {
  return (
    <View className="flex-1">
      <Image
        source={require("@/assets/images/app-background.png")}
        resizeMode="cover"
        className="absolute inset-0 h-full w-full"
      />
      {children}
    </View>
  );
}
