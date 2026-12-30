import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Text,
  TextInput,
  View,
} from "react-native";

import { AppBackground } from "@/components/app-background";
import { TextButton } from "@/components/Button";
import {
  useAddProduct,
  useProducts,
  useUpdateProductName,
  type Product,
} from "@/hooks/use-products";

function ProductNameRow({ product }: { product: Product }) {
  const [name, setName] = useState(product.name);
  const updateProductName = useUpdateProductName();
  const trimmedName = name.trim();
  const isDirty = trimmedName !== product.name && trimmedName.length > 0;

  return (
    <View className="rounded-xl bg-white px-4 py-3">
      <View className="flex-row items-center gap-3">
        <TextInput
          accessibilityLabel={`Product name: ${product.name}`}
          className="min-h-11 flex-1 rounded-lg border border-milk-mist px-3 py-2 text-base text-milk-navy"
          maxLength={100}
          onChangeText={setName}
          returnKeyType="done"
          value={name}
        />
        <TextButton
          title="Save"
          disabled={!isDirty || updateProductName.isPending}
          onPress={() =>
            updateProductName.mutate({ id: product.id, name: trimmedName })
          }
        />
      </View>
      {updateProductName.isError ? (
        <Text className="mt-2 text-sm text-red-600">
          {updateProductName.error.message}
        </Text>
      ) : null}
    </View>
  );
}

export default function ManageProductsScreen() {
  const { data: products, isLoading } = useProducts();
  const [newName, setNewName] = useState("");
  const addProduct = useAddProduct();
  const trimmedName = newName.trim();

  function handleAddProduct() {
    if (!trimmedName) {
      return;
    }

    addProduct.mutate(trimmedName, {
      onSuccess: () => setNewName(""),
    });
  }

  return (
    <AppBackground>
      <View className="flex-1 px-6 pt-6">
        <Text className="mb-3 text-base font-semibold text-milk-navy">
          Add a product
        </Text>
        <View className="mb-2 flex-row items-center gap-3 rounded-xl bg-white px-4 py-3">
          <TextInput
            accessibilityLabel="New product name"
            className="min-h-11 flex-1 rounded-lg border border-milk-mist px-3 py-2 text-base text-milk-navy"
            maxLength={100}
            onChangeText={setNewName}
            onSubmitEditing={handleAddProduct}
            placeholder="Product name"
            returnKeyType="done"
            value={newName}
          />
          <TextButton
            title="Add"
            disabled={!trimmedName || addProduct.isPending}
            onPress={handleAddProduct}
          />
        </View>
        {addProduct.isError ? (
          <Text className="mb-3 text-sm text-red-600">
            {addProduct.error.message}
          </Text>
        ) : null}

        <Text className="mb-3 mt-4 text-base font-semibold text-milk-navy">
          Update existing product names
        </Text>
        {isLoading ? (
          <ActivityIndicator className="mt-8" color="#1D3FA8" />
        ) : (
          <FlatList
            contentContainerClassName="gap-3 pb-6"
            data={products}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => <ProductNameRow product={item} />}
            ListEmptyComponent={
              <Text className="mt-4 text-center text-milk-slate">
                No products yet. Add a product above to get started.
              </Text>
            }
          />
        )}
      </View>
    </AppBackground>
  );
}
