import { Stack } from "expo-router";

import { BackButton } from "@/components/back-button";
import { ResetStockButton } from "@/components/reset-stock-button";

export default function ProductsLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#EAF5FE" },
        headerTintColor: "#1D3FA8",
        headerShadowVisible: false,
        headerTitleAlign: "center",
        headerLeft: () => <BackButton accessibilityLabel="Back to Home" />,
      }}
    >
      <Stack.Screen
        name="add"
        options={{
          title: "Add Products",
          headerRight: () => <ResetStockButton />,
        }}
      />
      <Stack.Screen
        name="available"
        options={{
          title: "Available Products",
          headerRight: () => <ResetStockButton />,
        }}
      />
      <Stack.Screen name="pricing" options={{ title: "Products Pricing" }} />
      <Stack.Screen name="manage" options={{ title: "Manage Products" }} />
    </Stack>
  );
}
