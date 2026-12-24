import type { ReactNode } from "react";
import { ImageBackground } from "react-native";

export function AppBackground({ children }: { children: ReactNode }) {
  return (
    <ImageBackground
      source={require("@/assets/images/app-background.png")}
      resizeMode="cover"
      className="flex-1"
    >
      {children}
    </ImageBackground>
  );
}
