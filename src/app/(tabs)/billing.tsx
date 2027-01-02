import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Keyboard,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  KeyboardAvoidingView,
  KeyboardEvents,
} from "react-native-keyboard-controller";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppBackground } from "@/components/app-background";
import { Button, IconButton, TextButton } from "@/components/Button";
import {
  CustomerPicker,
  type CustomerSelection,
} from "@/components/customer-picker";
import { useCreateBill, type BillCustomer } from "@/hooks/use-billing";
import { useCustomers } from "@/hooks/use-customers";
import { useProducts, type Product } from "@/hooks/use-products";
import {
  formatBalance,
  formatMoney,
  parseAmount,
  roundMoney,
} from "@/lib/money";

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

function SummaryRow({
  label,
  amount,
  strong = false,
}: {
  label: string;
  amount: number;
  strong?: boolean;
}) {
  const textClass = strong
    ? "text-base font-bold text-milk-navy"
    : "text-sm text-milk-slate";

  return (
    <View className="flex-row items-center justify-between">
      <Text className={textClass}>{label}</Text>
      <Text className={textClass}>{formatMoney(amount)}</Text>
    </View>
  );
}

export default function BillingScreen() {
  const router = useRouter();
  const { data: products, isLoading } = useProducts();
  const { data: customers, error: customersError } = useCustomers();
  const createBill = useCreateBill();
  const [cart, setCart] = useState<Record<number, number>>({});
  const [selection, setSelection] = useState<CustomerSelection | null>(null);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [paidText, setPaidText] = useState("");
  const [isPaidInFull, setIsPaidInFull] = useState(false);
  const [isPaidFocused, setIsPaidFocused] = useState(false);

  // Android's Back button hides the keyboard but can leave the input focused, so
  // onBlur alone isn't enough to close the list and bring the summary back.
  useEffect(() => {
    const subscription = KeyboardEvents.addListener("keyboardDidHide", () => {
      setIsPickerOpen(false);
      setIsPaidFocused(false);
      Keyboard.dismiss();
    });
    return () => subscription.remove();
  }, []);

  const total = useMemo(() => {
    if (!products) {
      return 0;
    }

    return roundMoney(
      products.reduce(
        (sum, product) => sum + (cart[product.id] ?? 0) * product.price,
        0,
      ),
    );
  }, [products, cart]);

  const itemCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);

  const savedCustomer =
    selection?.type === "saved"
      ? customers?.find((customer) => customer.id === selection.id)
      : undefined;

  const previousDue = savedCustomer?.due ?? 0;
  const balanceBeforePayment = roundMoney(previousDue + total);
  const payable = Math.max(0, balanceBeforePayment);
  const enteredAmount = paidText.trim() ? parseAmount(paidText) : 0;
  const amountPaid = !savedCustomer || isPaidInFull ? payable : enteredAmount;
  const amountError =
    amountPaid === null
      ? "Enter a valid amount."
      : amountPaid > payable
        ? "Amount paid is more than the total payable."
        : null;
  const remaining = roundMoney(balanceBeforePayment - (amountPaid ?? 0));

  function changeCustomer(next: CustomerSelection | null) {
    setSelection(next);
    setPaidText("");
    setIsPaidInFull(false);
  }

  function handleCompleteBill(customer: BillCustomer) {
    if (!products) {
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
      { items, customer },
      {
        onSuccess: ({ billId }) => {
          setCart({});
          changeCustomer(null);
          router.push(`/invoice/${billId}`);
        },
        onError: (error) =>
          Alert.alert("Couldn't generate bill", error.message),
      },
    );
  }

  function confirmGenerateBill() {
    if (!selection) {
      Alert.alert(
        "Select a Customer",
        "Choose a saved customer or Walk-in customer from the list before generating the bill.",
      );
      return;
    }

    if (selection.type === "saved" && !savedCustomer) {
      Alert.alert(
        "Customer not loaded",
        customersError?.message ?? "Please try again in a moment.",
      );
      return;
    }

    if (amountPaid === null || amountError) {
      Alert.alert("Check amount paid", amountError ?? undefined);
      return;
    }

    const customer: BillCustomer =
      selection.type === "saved"
        ? { type: "saved", id: selection.id, amountPaid }
        : { type: "walk-in", name: selection.name.trim() || "Walk-in" };

    const summary = savedCustomer
      ? [
          `Total payable: ${formatMoney(payable)}`,
          `Paid now: ${formatMoney(amountPaid)}`,
          `After this bill: ${formatBalance(remaining)}`,
        ]
      : [`Walk-in customer, recorded as fully paid: ${formatMoney(total)}`];

    Alert.alert(
      "Generate Bill",
      [...summary, "", "Stocks will be updated."].join("\n"),
      [
        { text: "Cancel", style: "cancel" },
        { text: "Generate", onPress: () => handleCompleteBill(customer) },
      ],
    );
  }

  return (
    <AppBackground>
      <KeyboardAvoidingView
        automaticOffset
        behavior="padding"
        style={{ flex: 1 }}
      >
        <SafeAreaView className="flex-1 px-6 pt-4">
          {/* Leaves room for the summary above the keyboard on small phones. */}
          {isPaidFocused ? null : (
            <View className="mb-2 items-center justify-center">
              <Text className="text-4xl font-bold text-milk-navy">Billing</Text>
            </View>
          )}
          <CustomerPicker
            customers={customers}
            selection={selection}
            onSelect={changeCustomer}
            isOpen={isPickerOpen}
            onOpenChange={setIsPickerOpen}
          />

          {isLoading ? (
            <ActivityIndicator className="mt-8" color="#1D3FA8" />
          ) : (
            <FlatList
              className="flex-1"
              contentContainerClassName="gap-3 pb-6"
              data={products}
              keyboardShouldPersistTaps="handled"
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
                  No products yet — add some in Products Pricing first. Minor
                  changes to check PR.
                </Text>
              }
            />
          )}

          {!isPickerOpen && (itemCount > 0 || savedCustomer) ? (
            <View className="my-2 gap-1 rounded-xl bg-white px-4 py-3">
              {previousDue !== 0 ? (
                <>
                  <SummaryRow label="This bill" amount={total} />
                  <SummaryRow
                    label={previousDue > 0 ? "Previous due" : "Advance"}
                    amount={Math.abs(previousDue)}
                  />
                </>
              ) : null}
              <SummaryRow label="Total payable" amount={payable} strong />
              {savedCustomer ? (
                <>
                  <View className="flex-row items-center gap-2">
                    <TextInput
                      accessibilityLabel="Amount paid now"
                      className="min-h-11 flex-1 rounded-lg border border-milk-mist px-3 py-2 text-base text-milk-navy"
                      keyboardType="decimal-pad"
                      onBlur={() => setIsPaidFocused(false)}
                      onChangeText={(text) => {
                        setPaidText(text);
                        setIsPaidInFull(false);
                      }}
                      onFocus={() => setIsPaidFocused(true)}
                      placeholder="Amount paid now ₹"
                      placeholderTextColor="#4A5A82"
                      value={isPaidInFull ? String(payable) : paidText}
                    />
                    <TextButton
                      title="Paid in full"
                      className="px-3"
                      disabled={payable === 0}
                      onPress={() => {
                        setIsPaidInFull(true);
                        Keyboard.dismiss();
                      }}
                    />
                  </View>
                  {amountError ? (
                    <Text className="text-sm text-red-600">{amountError}</Text>
                  ) : (
                    <SummaryRow
                      label={remaining < 0 ? "Advance left" : "Remaining due"}
                      amount={Math.abs(remaining)}
                    />
                  )}
                </>
              ) : null}
            </View>
          ) : null}

          <Button
            title={`Generate Bill${itemCount > 0 ? ` (${itemCount})` : ""}`}
            disabled={itemCount === 0}
            loading={createBill.isPending}
            onPress={confirmGenerateBill}
          />
        </SafeAreaView>
      </KeyboardAvoidingView>
    </AppBackground>
  );
}
