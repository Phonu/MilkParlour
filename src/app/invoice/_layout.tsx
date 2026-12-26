import { Stack, useRouter } from "expo-router";
import { Pressable, Text } from "react-native";

function HomeBackButton() {
  const router = useRouter();

  return (
    <Pressable
      hitSlop={8}
      onPress={() => router.back()}
      accessibilityRole="button"
      accessibilityLabel="Back to Billing"
    >
      <Text className="text-base font-medium text-milk-blue">back</Text>
    </Pressable>
  );
}

export default function InvoiceLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#EAF5FE" },
        headerTintColor: "#1D3FA8",
        headerShadowVisible: false,
        headerLeft: () => <HomeBackButton />,
      }}
    >
      <Stack.Screen name="[billId]" options={{ title: "Invoice" }} />
    </Stack>
  );
}
