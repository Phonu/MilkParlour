import { useState } from "react";
import { ActivityIndicator, FlatList, Text, TextInput, View } from "react-native";

import { AppBackground } from "@/components/app-background";
import { TextButton } from "@/components/Button";
import { useAddStockEntry } from "@/hooks/use-stock";
import { useProducts, type Product } from "@/hooks/use-products";

function RestockRow({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState("");
  const addStock = useAddStockEntry();

  const parsedQuantity = Number(quantity);
  const canSubmit = quantity.trim() !== "" && !Number.isNaN(parsedQuantity) && parsedQuantity > 0;

  return (
    <View className="flex-row items-center gap-3 rounded-xl bg-white px-4 py-3">
      <View className="flex-1">
        <Text className="text-base font-semibold text-milk-navy">
          {product.name}
        </Text>
        <Text className="text-sm text-milk-slate">
          {product.current_stock} currently available
        </Text>
      </View>
      <TextInput
        className="w-20 rounded-lg border border-milk-mist px-3 py-2 text-right text-base text-milk-navy"
        keyboardType="decimal-pad"
        placeholder="Qty"
        value={quantity}
        onChangeText={setQuantity}
      />
      <TextButton
        title="Add"
        disabled={!canSubmit || addStock.isPending}
        onPress={() =>
          addStock.mutate(
            { productId: product.id, quantity: parsedQuantity },
            { onSuccess: () => setQuantity("") },
          )
        }
      />
    </View>
  );
}

export default function AddProductsScreen() {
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
            renderItem={({ item }) => <RestockRow product={item} />}
            ListEmptyComponent={
              <Text className="mt-4 text-center text-milk-slate">
                No products yet — add some in Products Pricing first.
              </Text>
            }
          />
        )}
      </View>
    </AppBackground>
  );
}
