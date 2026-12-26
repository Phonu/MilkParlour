import { ActivityIndicator, FlatList, Text, View } from "react-native";

import { AppBackground } from "@/components/app-background";
import { useProducts, type Product } from "@/hooks/use-products";

function AvailableRow({ product }: { product: Product }) {
  return (
    <View className="flex-row items-center justify-between rounded-xl bg-white px-4 py-3">
      <Text className="text-base font-semibold text-milk-navy">
        {product.name}
      </Text>
      <Text className="text-base font-semibold text-milk-blue">
        {product.current_stock}
      </Text>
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
