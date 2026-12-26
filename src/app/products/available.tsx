import { ActivityIndicator, FlatList, Text, View } from "react-native";

import { AppBackground } from "@/components/app-background";
import { IconButton } from "@/components/Button";
import { useAddStockEntry } from "@/hooks/use-stock";
import { useProducts, type Product } from "@/hooks/use-products";

function AvailableRow({ product }: { product: Product }) {
  const addStock = useAddStockEntry();

  return (
    <View className="flex-row items-center gap-3 rounded-xl bg-white px-4 py-3">
      <Text className="flex-1 text-base font-semibold text-milk-navy">
        {product.name}
      </Text>
      <IconButton
        label={`Remove one ${product.name}`}
        icon={<Text className="text-lg font-bold text-milk-blue">-</Text>}
        onPress={() =>
          addStock.mutate({ productId: product.id, quantity: -1 })
        }
        disabled={product.current_stock <= 0 || addStock.isPending}
      />
      <Text className="w-10 text-center text-base font-semibold text-milk-blue">
        {product.current_stock}
      </Text>
      <IconButton
        label={`Add one ${product.name}`}
        icon={<Text className="text-lg font-bold text-milk-blue">+</Text>}
        onPress={() =>
          addStock.mutate({ productId: product.id, quantity: 1 })
        }
        disabled={addStock.isPending}
      />
    </View>
  );
}

export default function AvailableProductsScreen() {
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
            renderItem={({ item }) => <AvailableRow product={item} />}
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
