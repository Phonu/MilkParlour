import { useState } from "react";
import { ActivityIndicator, FlatList, Text, TextInput, View } from "react-native";

import { AppBackground } from "@/components/app-background";
import { TextButton } from "@/components/Button";
import { useProducts, useUpdateProductPrice, type Product } from "@/hooks/use-products";

function PriceRow({ product }: { product: Product }) {
  const [price, setPrice] = useState(String(product.price));
  const updatePrice = useUpdateProductPrice();

  const isDirty = Number(price) !== product.price && price.trim() !== "";

  return (
    <View className="flex-row items-center gap-3 rounded-xl bg-white px-4 py-3">
      <Text className="flex-1 text-base font-semibold text-milk-navy">
        {product.name}
      </Text>
      <TextInput
        className="w-20 rounded-lg border border-milk-mist px-3 py-2 text-right text-base text-milk-navy"
        keyboardType="decimal-pad"
        value={price}
        onChangeText={setPrice}
      />
      <TextButton
        title="Save"
        disabled={!isDirty}
        onPress={() => updatePrice.mutate({ id: product.id, price: Number(price) })}
      />
    </View>
  );
}

export default function PricingScreen() {
  const { data: products, isLoading } = useProducts();

  return (
    <AppBackground>
      <View className="flex-1 px-6 pt-6">
        {isLoading ? (
          <ActivityIndicator className="mt-8" color="#1D3FA8" />
        ) : (
          <FlatList
            contentContainerClassName="gap-3 pb-6"
            data={products}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => <PriceRow product={item} />}
            ListEmptyComponent={
              <Text className="mt-4 text-center text-milk-slate">
                No products found.
              </Text>
            }
          />
        )}
      </View>
    </AppBackground>
  );
}
