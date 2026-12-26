import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolView } from "expo-symbols";
import { ActivityIndicator, Alert, Pressable } from "react-native";

import { useResetStock } from "@/hooks/use-stock";

export function ResetStockButton() {
  const resetStock = useResetStock();

  function handlePress() {
    Alert.alert(
      "Reset all stock?",
      "This sets every product's available quantity to 0. This can't be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: () => resetStock.mutate(),
        },
      ],
    );
  }

  return (
    <Pressable
      hitSlop={8}
      onPress={handlePress}
      disabled={resetStock.isPending}
      accessibilityRole="button"
      accessibilityLabel="Reset all stock to zero"
    >
      {resetStock.isPending ? (
        <ActivityIndicator color="#1D3FA8" />
      ) : process.env.EXPO_OS === "ios" ? (
        <SymbolView
          name="arrow.clockwise"
          tintColor="#1D3FA8"
          resizeMode="scaleAspectFit"
          style={{ width: 22, height: 22 }}
        />
      ) : (
        <MaterialIcons name="refresh" size={22} color="#1D3FA8" />
      )}
    </Pressable>
  );
}
