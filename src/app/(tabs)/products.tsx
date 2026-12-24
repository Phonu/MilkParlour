import { Text, View } from "react-native";

import { AppBackground } from "@/components/app-background";

export default function ProductsScreen() {
  return (
    <AppBackground>
      <View className="flex-1 items-center justify-center">
        <Text className="text-xl font-semibold text-gray-900">Products</Text>
      </View>
    </AppBackground>
  );
}
