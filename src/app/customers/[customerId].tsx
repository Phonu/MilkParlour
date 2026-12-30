import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Keyboard,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

import { AppBackground } from "@/components/app-background";
import { Button, TextButton } from "@/components/Button";
import {
  useCustomer,
  useDeletePayment,
  useRecordPayment,
  useUpdateCustomer,
  type Customer,
  type CustomerHistoryEntry,
} from "@/hooks/use-customers";
import { formatDate } from "@/lib/date";
import {
  formatBalance,
  formatMoney,
  parseAmount,
  roundMoney,
} from "@/lib/money";

function PaymentForm({ customer }: { customer: Customer }) {
  const [amountText, setAmountText] = useState("");
  const recordPayment = useRecordPayment();
  const amount = parseAmount(amountText);

  function save(value: number) {
    recordPayment.mutate(
      { customerId: customer.id, amount: value },
      {
        onSuccess: () => {
          setAmountText("");
          Keyboard.dismiss();
        },
        onError: (error) =>
          Alert.alert("Couldn't record payment", error.message),
      },
    );
  }

  function handleRecord() {
    if (!amount) {
      return;
    }

    if (amount > customer.due) {
      const advance = roundMoney(amount - customer.due);
      Alert.alert(
        "More than the due",
        `${customer.name} will have an advance of ${formatMoney(advance)}, used on the next bill.`,
        [
          { text: "Cancel", style: "cancel" },
          { text: "Record", onPress: () => save(amount) },
        ],
      );
      return;
    }

    save(amount);
  }

  return (
    <View className="gap-3 rounded-xl bg-white px-4 py-3">
      <Text className="text-base font-semibold text-milk-navy">
        Record a payment
      </Text>
      <View className="flex-row items-center gap-3">
        <TextInput
          accessibilityLabel="Payment amount"
          className="min-h-11 flex-1 rounded-lg border border-milk-mist px-3 py-2 text-base text-milk-navy"
          keyboardType="decimal-pad"
          onChangeText={setAmountText}
          placeholder="Amount ₹"
          placeholderTextColor="#4A5A82"
          value={amountText}
        />
        {customer.due > 0 ? (
          <TextButton
            title="Full amount"
            onPress={() => setAmountText(String(customer.due))}
          />
        ) : null}
      </View>
      {amountText.trim() && !amount ? (
        <Text className="text-sm text-red-600">Enter a valid amount.</Text>
      ) : null}
      <Button
        title="Record Payment"
        size="sm"
        disabled={!amount}
        loading={recordPayment.isPending}
        onPress={handleRecord}
      />
    </View>
  );
}

function EditCustomerForm({
  customer,
  onDone,
}: {
  customer: Customer;
  onDone: () => void;
}) {
  const [name, setName] = useState(customer.name);
  const [openingDue, setOpeningDue] = useState(String(customer.opening_due));
  const updateCustomer = useUpdateCustomer();
  const trimmedName = name.trim();
  const parsedDue = openingDue.trim() ? parseAmount(openingDue) : 0;

  function handleSave() {
    if (!trimmedName || parsedDue === null) {
      return;
    }

    updateCustomer.mutate(
      { id: customer.id, name: trimmedName, openingDue: parsedDue },
      { onSuccess: onDone },
    );
  }

  return (
    <View className="gap-2 rounded-xl bg-white px-4 py-3">
      <Text className="text-sm text-milk-slate">Name</Text>
      <TextInput
        accessibilityLabel="Customer name"
        className="min-h-11 rounded-lg border border-milk-mist px-3 py-2 text-base text-milk-navy"
        maxLength={100}
        onChangeText={setName}
        returnKeyType="done"
        value={name}
      />
      <Text className="text-sm text-milk-slate">
        Opening due ₹ (owed before using this app)
      </Text>
      <TextInput
        accessibilityLabel="Opening due"
        className="min-h-11 rounded-lg border border-milk-mist px-3 py-2 text-base text-milk-navy"
        keyboardType="decimal-pad"
        onChangeText={setOpeningDue}
        value={openingDue}
      />
      {parsedDue === null ? (
        <Text className="text-sm text-red-600">Enter a valid amount.</Text>
      ) : null}
      {updateCustomer.isError ? (
        <Text className="text-sm text-red-600">
          {updateCustomer.error.message}
        </Text>
      ) : null}
      <View className="flex-row justify-end">
        <TextButton title="Cancel" onPress={onDone} />
        <TextButton
          title="Save"
          disabled={
            !trimmedName || parsedDue === null || updateCustomer.isPending
          }
          onPress={handleSave}
        />
      </View>
    </View>
  );
}

function HistoryRow({
  entry,
  onOpenBill,
  onDeletePayment,
}: {
  entry: CustomerHistoryEntry;
  onOpenBill: () => void;
  onDeletePayment: () => void;
}) {
  const isBill = entry.type === "bill";
  const details = (
    <>
      <View className="flex-1">
        <Text className="text-base font-semibold text-milk-navy">
          {isBill
            ? `Bill #${entry.id}`
            : entry.bill_id
              ? `Payment with bill #${entry.bill_id}`
              : "Payment"}
        </Text>
        <Text className="text-sm text-milk-slate">
          {formatDate(entry.created_at)}
        </Text>
      </View>
      <Text
        className={`text-base font-semibold ${
          isBill ? "text-milk-navy" : "text-green-700"
        }`}
      >
        {isBill ? "+" : "−"}
        {formatMoney(entry.amount)}
      </Text>
    </>
  );

  if (isBill) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Opens the invoice"
        className="flex-row items-center gap-3 rounded-xl bg-white px-4 py-3 active:opacity-80"
        onPress={onOpenBill}
      >
        {details}
      </Pressable>
    );
  }

  return (
    <View className="flex-row items-center gap-3 rounded-xl bg-white py-3 pl-4 pr-1">
      {details}
      <TextButton
        title="Delete"
        accessibilityLabel={`Delete payment of ${formatMoney(entry.amount)}`}
        className="px-3"
        onPress={onDeletePayment}
      />
    </View>
  );
}

export default function CustomerScreen() {
  const router = useRouter();
  const { customerId } = useLocalSearchParams<{ customerId: string }>();
  const { data, isLoading, error } = useCustomer(Number(customerId));
  const deletePayment = useDeletePayment();
  const [isEditing, setIsEditing] = useState(false);

  function confirmDeletePayment(entry: CustomerHistoryEntry) {
    Alert.alert(
      "Delete payment?",
      `${formatMoney(entry.amount)} will be added back to the due.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () =>
            deletePayment.mutate(entry.id, {
              onError: (deleteError) =>
                Alert.alert("Couldn't delete payment", deleteError.message),
            }),
        },
      ],
    );
  }

  if (isLoading) {
    return (
      <AppBackground>
        <ActivityIndicator className="mt-8" color="#1D3FA8" />
      </AppBackground>
    );
  }

  if (!data?.customer) {
    return (
      <AppBackground>
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-center text-milk-slate">
            {error
              ? `Couldn't load customer. ${error.message}`
              : "Customer not found."}
          </Text>
        </View>
      </AppBackground>
    );
  }

  const { customer, history } = data;

  return (
    <AppBackground>
      <FlatList
        contentContainerClassName="gap-3 px-6 py-6"
        keyboardShouldPersistTaps="handled"
        data={history}
        keyExtractor={(item) => `${item.type}-${item.id}`}
        renderItem={({ item }) => (
          <HistoryRow
            entry={item}
            onOpenBill={() => router.push(`/invoice/${item.id}`)}
            onDeletePayment={() => confirmDeletePayment(item)}
          />
        )}
        ListHeaderComponent={
          <View className="gap-3">
            {isEditing ? (
              <EditCustomerForm
                customer={customer}
                onDone={() => setIsEditing(false)}
              />
            ) : (
              <View className="flex-row items-center rounded-xl bg-milk-foam py-3 pl-4 pr-1">
                <View className="flex-1">
                  <Text className="text-base font-semibold text-milk-navy">
                    {customer.name}
                  </Text>
                  <Text
                    className={`text-2xl font-bold ${
                      customer.due > 0 ? "text-milk-red" : "text-milk-blue"
                    }`}
                    selectable
                  >
                    {formatBalance(customer.due)}
                  </Text>
                  {customer.opening_due > 0 ? (
                    <Text className="text-sm text-milk-slate">
                      Includes opening due {formatMoney(customer.opening_due)}
                    </Text>
                  ) : null}
                </View>
                <TextButton title="Edit" onPress={() => setIsEditing(true)} />
              </View>
            )}
            <PaymentForm customer={customer} />
            <Text className="mt-2 text-base font-semibold text-milk-navy">
              History
            </Text>
          </View>
        }
        ListEmptyComponent={
          <Text className="text-center text-milk-slate">
            No bills or payments yet.
          </Text>
        }
      />
    </AppBackground>
  );
}
