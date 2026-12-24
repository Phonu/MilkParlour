import { Image } from "expo-image";

// The "timbr" wordmark. The PNG is one solid colour, so tintColor recolours it for light and dark.
export function Wordmark({
  height = 80,
  //   color,
}: {
  height?: number;
  //   color: string;
}) {
  return (
    <Image
      source={require("@/assets/images/milk-parlour-sunrise-blue.png")}
      // Trimmed to the letters, so `height` is the height of the letters themselves
      style={{
        height,
        width: "80%",
        backgroundColor: "transparent",
        marginStart: "10%",
      }}
      contentFit="contain"
      //   tintColor={color}
      accessibilityLabel="timbr"
    />
  );
}
