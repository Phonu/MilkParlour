import { Pressable, Text, View } from "react-native";

import { supabase } from "@/lib/supabase";

export default function SettingsScreen() {
  return (
    <View className="flex-1 items-center justify-center gap-6 bg-white">
      <Text className="text-xl font-semibold text-gray-900">Settings</Text>

      <Pressable
        className="rounded-lg bg-red-600 px-5 py-3"
        onPress={() => supabase.auth.signOut()}
      >
        <Text className="text-base font-medium text-white">Sign out</Text>
      </Pressable>
    </View>
  );
}
