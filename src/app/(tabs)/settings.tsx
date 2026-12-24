import { Pressable, Text, View } from "react-native";

import { AppBackground } from "@/components/app-background";
import { useAuth } from "@/lib/auth-context";

export default function SettingsScreen() {
  const { signOut } = useAuth();

  return (
    <AppBackground>
      <View className="flex-1 items-center justify-center gap-6">
        <Text className="text-xl font-semibold text-gray-900">Settings</Text>

        <Pressable
          className="rounded-lg bg-red-600 px-5 py-3"
          onPress={() => signOut()}
        >
          <Text className="text-base font-medium text-white">Sign out</Text>
        </Pressable>
      </View>
    </AppBackground>
  );
}
