import { Stack, useRouter } from "expo-router";
import { Pressable, Text } from "react-native";

import { ResetStockButton } from "@/components/reset-stock-button";

function HomeBackButton() {
  const router = useRouter();

  return (
    <Pressable
      hitSlop={8}
      onPress={() => router.back()}
      accessibilityRole="button"
      accessibilityLabel="Back to Home"
    >
      <Text className="text-base font-medium text-milk-blue">back</Text>
    </Pressable>
  );
}

export default function ProductsLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#EAF5FE" },
        headerTintColor: "#1D3FA8",
        headerShadowVisible: false,
        headerLeft: () => <HomeBackButton />,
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
    </Stack>
  );
}
