import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppBackground } from "@/components/app-background";
import { Button } from "@/components/Button";
import { Wordmark } from "@/components/workmark";

export default function HomeScreen() {
  return (
    <AppBackground>
      <SafeAreaView className="flex-1 padding-top-80">
        <Wordmark />
        <View className="mt-20 w-[70%] self-center gap-2">
          <Button title="Add Products" variant="soft" />
          <Button title="Available Products" variant="soft" />
          <Button title="Products Pricing" variant="soft" />
          <Button title="Generate Bill" variant="soft" />
        </View>
      </SafeAreaView>
    </AppBackground>
  );
}
