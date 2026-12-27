import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable } from "react-native";

export function BackButton({
  accessibilityLabel,
}: {
  accessibilityLabel: string;
}) {
  const router = useRouter();

  return (
    <Pressable
      hitSlop={8}
      onPress={() => router.back()}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      {process.env.EXPO_OS === "ios" ? (
        <SymbolView
          name="chevron.left"
          tintColor="#1D3FA8"
          resizeMode="scaleAspectFit"
          style={{ width: 22, height: 22 }}
        />
      ) : (
        <MaterialIcons name="chevron-left" size={28} color="#1D3FA8" />
      )}
    </Pressable>
  );
}
