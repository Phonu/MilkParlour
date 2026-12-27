import { Stack } from "expo-router";

import { BackButton } from "@/components/back-button";

export default function InvoiceLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#EAF5FE" },
        headerTintColor: "#1D3FA8",
        headerShadowVisible: false,
        headerTitleAlign: "center",
        headerLeft: () => <BackButton accessibilityLabel="Back to Billing" />,
      }}
    >
      <Stack.Screen name="[billId]" options={{ title: "Invoice" }} />
    </Stack>
  );
}
