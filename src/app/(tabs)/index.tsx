import { useRouter } from "expo-router";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppBackground } from "@/components/app-background";
import { Button } from "@/components/Button";
import { Wordmark } from "@/components/workmark";

export default function HomeScreen() {
  const router = useRouter();

  return (
    <AppBackground>
      <SafeAreaView className="flex-1 padding-top-80">
        <Wordmark />
        <View className="mt-20 w-[70%] self-center gap-2">
          <Button
            title="Add Products"
            variant="soft"
            onPress={() => router.push("/products/add")}
          />
          <Button
            title="Available Products"
            variant="soft"
            onPress={() => router.push("/products/available")}
          />
          <Button
            title="Products Pricing"
            variant="soft"
            onPress={() => router.push("/products/pricing")}
          />
          <Button
            title="Generate Bill"
            variant="soft"
            onPress={() => router.push("/billing")}
          />
          <Button
            title="Customers"
            variant="soft"
            onPress={() => router.push("/customers")}
          />
        </View>
      </SafeAreaView>
    </AppBackground>
  );
}
