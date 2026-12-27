import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppBackground } from "@/components/app-background";
import { Button, IconButton } from "@/components/Button";
import { useCreateBill } from "@/hooks/use-billing";
import { useProducts, type Product } from "@/hooks/use-products";

function CartRow({
  product,
  quantity,
  onChange,
}: {
  product: Product;
  quantity: number;
  onChange: (quantity: number) => void;
}) {
  return (
    <View className="flex-row items-center gap-3 rounded-xl bg-white px-4 py-3">
      <View className="flex-1">
        <Text className="text-base font-semibold text-milk-navy">
          {product.name}
        </Text>
        <Text className="text-sm text-milk-slate">
          ₹{product.price} · {product.current_stock} available
        </Text>
      </View>
      <IconButton
        label={`Remove one ${product.name}`}
        icon={<Text className="text-lg font-bold text-milk-blue">-</Text>}
        onPress={() => onChange(Math.max(0, quantity - 1))}
        disabled={quantity === 0}
      />
      <Text className="w-6 text-center text-base font-semibold text-milk-navy">
        {quantity}
      </Text>
      <IconButton
        label={`Add one ${product.name}`}
        icon={<Text className="text-lg font-bold text-milk-blue">+</Text>}
        onPress={() => onChange(Math.min(product.current_stock, quantity + 1))}
        disabled={quantity >= product.current_stock}
      />
    </View>
  );
}

export default function BillingScreen() {
  const router = useRouter();
  const { data: products, isLoading } = useProducts();
  const createBill = useCreateBill();
  const [cart, setCart] = useState<Record<number, number>>({});
  const [customerName, setCustomerName] = useState("");

  const total = useMemo(() => {
    if (!products) {
      return 0;
    }

    return products.reduce(
      (sum, product) => sum + (cart[product.id] ?? 0) * product.price,
      0,
    );
  }, [products, cart]);

  const itemCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);

  function handleCompleteBill() {
    if (!products || !customerName.trim()) {
      return;
    }

    const items = products
      .filter((product) => (cart[product.id] ?? 0) > 0)
      .map((product) => ({
        productId: product.id,
        quantity: cart[product.id],
        unitPrice: product.price,
      }));

    createBill.mutate(
      { items, customerName },
      {
        onSuccess: ({ billId }) => {
          setCart({});
          setCustomerName("");
          router.push(`/invoice/${billId}`);
        },
      },
    );
  }

  function confirmGenerateBill() {
    if (!customerName.trim()) {
      Alert.alert(
        "Customer Name Required",
        "Please enter a customer name before generating the bill.",
      );
      return;
    }

    Alert.alert(
      "Generate Bill",
      "Once the bill is generated, stocks will be updated.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Generate", onPress: handleCompleteBill },
      ],
    );
  }

  return (
    <AppBackground>
      <SafeAreaView className="flex-1 px-6 pt-4">
        <View className="mb-2 items-center justify-center">
          <Text className="text-4xl font-bold text-milk-navy">Billing</Text>
        </View>
        <TextInput
          className="mb-3 rounded-xl bg-white px-4 py-3 text-base text-milk-navy"
          placeholder="Customer name"
          placeholderTextColor="#4A5A82"
          value={customerName}
          onChangeText={setCustomerName}
          returnKeyType="done"
        />

        {isLoading ? (
          <ActivityIndicator className="mt-8" color="#1D3FA8" />
        ) : (
          <FlatList
            contentContainerClassName="gap-3 pb-6"
            data={products}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <CartRow
                product={item}
                quantity={cart[item.id] ?? 0}
                onChange={(quantity) =>
                  setCart((prev) => ({ ...prev, [item.id]: quantity }))
                }
              />
            )}
            ListEmptyComponent={
              <Text className="mt-4 text-center text-milk-slate">
                No products yet — add some in Products Pricing first.
              </Text>
            }
          />
        )}

        <Button
          title={`Generate Bill${itemCount > 0 ? ` (${itemCount})` : ""}`}
          disabled={itemCount === 0}
          loading={createBill.isPending}
          onPress={confirmGenerateBill}
        />
      </SafeAreaView>
    </AppBackground>
  );
}
