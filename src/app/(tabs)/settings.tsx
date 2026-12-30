import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";

import { AppBackground } from "@/components/app-background";
import { useAuth } from "@/lib/auth-context";

export default function SettingsScreen() {
  const { signOut } = useAuth();

  return (
    <AppBackground>
      <View className="flex-1 justify-center gap-4 px-6">
        <Pressable
          accessibilityRole="button"
          className="items-center rounded-xl bg-blue-900 py-4 active:opacity-80"
          onPress={() => router.push("/products/manage")}
        >
          <Text className="text-base font-medium text-white">New Product</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          className="items-center rounded-xl bg-red-600 py-4 active:opacity-80"
          onPress={() => signOut()}
        >
          <Text className="text-base font-medium text-white">Sign out</Text>
        </Pressable>
      </View>
    </AppBackground>
  );
}
