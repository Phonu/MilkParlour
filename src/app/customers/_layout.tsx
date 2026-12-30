import { Stack } from "expo-router";

import { BackButton } from "@/components/back-button";

export default function CustomersLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#EAF5FE" },
        headerTintColor: "#1D3FA8",
        headerShadowVisible: false,
        headerTitleAlign: "center",
        headerLeft: () => <BackButton accessibilityLabel="Go back" />,
      }}
    >
      <Stack.Screen name="index" options={{ title: "Customers" }} />
      <Stack.Screen name="[customerId]" options={{ title: "Customer" }} />
    </Stack>
  );
}
