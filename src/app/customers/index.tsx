import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

import { AppBackground } from "@/components/app-background";
import { TextButton } from "@/components/Button";
import {
  useAddCustomer,
  useCustomers,
  type Customer,
} from "@/hooks/use-customers";
import { formatBalance, formatMoney, parseAmount } from "@/lib/money";

function CustomerRow({
  customer,
  onPress,
}: {
  customer: Customer;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      className="min-h-14 flex-row items-center gap-3 rounded-xl bg-white px-4 py-3 active:opacity-80"
      onPress={onPress}
    >
      <Text className="flex-1 text-base font-semibold text-milk-navy">
        {customer.name}
      </Text>
      <Text
        className={`text-base font-semibold ${
          customer.due > 0 ? "text-milk-red" : "text-milk-slate"
        }`}
      >
        {formatBalance(customer.due)}
      </Text>
    </Pressable>
  );
}

function AddCustomerForm() {
  const [name, setName] = useState("");
  const [openingDue, setOpeningDue] = useState("");
  const addCustomer = useAddCustomer();
  const trimmedName = name.trim();
  const parsedDue = openingDue.trim() ? parseAmount(openingDue) : 0;

  function handleAdd() {
    if (!trimmedName || parsedDue === null) {
      return;
    }

    addCustomer.mutate(
      { name: trimmedName, openingDue: parsedDue },
      {
        onSuccess: () => {
          setName("");
          setOpeningDue("");
        },
      },
    );
  }

  return (
    <View className="gap-3 rounded-xl bg-white px-4 py-3">
      <Text className="text-base font-semibold text-milk-navy">
        Add a customer
      </Text>
      <TextInput
        accessibilityLabel="New customer name"
        className="min-h-11 rounded-lg border border-milk-mist px-3 py-2 text-base text-milk-navy"
        maxLength={100}
        onChangeText={setName}
        placeholder="Customer name"
        placeholderTextColor="#4A5A82"
        returnKeyType="done"
        value={name}
      />
      <View className="flex-row items-center gap-3">
        <TextInput
          accessibilityLabel="Existing due amount"
          className="min-h-11 flex-1 rounded-lg border border-milk-mist px-3 py-2 text-base text-milk-navy"
          keyboardType="decimal-pad"
          onChangeText={setOpeningDue}
          placeholder="Existing due ₹ (optional)"
          placeholderTextColor="#4A5A82"
          value={openingDue}
        />
        <TextButton
          title="Add"
          disabled={
            !trimmedName || parsedDue === null || addCustomer.isPending
          }
          onPress={handleAdd}
        />
      </View>
      {parsedDue === null ? (
        <Text className="text-sm text-red-600">Enter a valid amount.</Text>
      ) : null}
      {addCustomer.isError ? (
        <Text className="text-sm text-red-600">
          {addCustomer.error.message}
        </Text>
      ) : null}
    </View>
  );
}

export default function CustomersScreen() {
  const router = useRouter();
  const { data: customers, isLoading, error } = useCustomers();
  const outstanding = (customers ?? []).reduce(
    (sum, customer) => sum + Math.max(0, customer.due),
    0,
  );

  return (
    <AppBackground>
      <FlatList
        contentContainerClassName="gap-3 px-6 py-6"
        keyboardShouldPersistTaps="handled"
        data={customers}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <CustomerRow
            customer={item}
            onPress={() =>
              router.push({
                pathname: "/customers/[customerId]",
                params: { customerId: item.id },
              })
            }
          />
        )}
        ListHeaderComponent={
          <View className="gap-3">
            <View className="flex-row items-center justify-between rounded-xl bg-milk-foam px-4 py-3">
              <Text className="text-base font-semibold text-milk-navy">
                Total outstanding
              </Text>
              <Text className="text-xl font-bold text-milk-blue">
                {formatMoney(outstanding)}
              </Text>
            </View>
            <AddCustomerForm />
          </View>
        }
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator className="mt-8" color="#1D3FA8" />
          ) : (
            <Text className="mt-4 text-center text-milk-slate">
              {error
                ? `Couldn't load customers. ${error.message}`
                : "No customers yet. Add your first one above."}
            </Text>
          )
        }
      />
    </AppBackground>
  );
}
