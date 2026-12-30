import { useState } from "react";
import {
  Alert,
  Keyboard,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

import { TextButton } from "@/components/Button";
import { useAddCustomer, type Customer } from "@/hooks/use-customers";
import { formatBalance } from "@/lib/money";

export type CustomerSelection =
  | { type: "saved"; id: number }
  | { type: "walk-in"; name: string };

function matchCustomers(customers: Customer[], search: string) {
  const startsWith = (customer: Customer) =>
    customer.name.toLowerCase().startsWith(search);

  return customers
    .filter((customer) => customer.name.toLowerCase().includes(search))
    .sort(
      (a, b) =>
        Number(startsWith(b)) - Number(startsWith(a)) ||
        a.name.localeCompare(b.name),
    );
}

function OptionRow({
  title,
  detail,
  highlighted = false,
  disabled = false,
  onPress,
}: {
  title: string;
  detail?: string;
  highlighted?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      className="min-h-12 flex-row items-center gap-3 border-b border-milk-mist px-4 py-2 active:bg-milk-sky"
      disabled={disabled}
      onPress={onPress}
    >
      <Text
        className={`flex-1 text-base ${
          highlighted ? "font-semibold text-milk-blue" : "text-milk-navy"
        }`}
      >
        {title}
      </Text>
      {detail ? (
        <Text className="text-sm text-milk-slate">{detail}</Text>
      ) : null}
    </Pressable>
  );
}

export function CustomerPicker({
  customers,
  selection,
  onSelect,
  isOpen,
  onOpenChange,
}: {
  /** Undefined until loaded. */
  customers: Customer[] | undefined;
  selection: CustomerSelection | null;
  onSelect: (selection: CustomerSelection | null) => void;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  const [searchText, setSearchText] = useState("");
  const addCustomer = useAddCustomer();

  const trimmedText = searchText.trim();
  const search = trimmedText.toLowerCase();

  function select(next: CustomerSelection) {
    setSearchText("");
    onOpenChange(false);
    onSelect(next);
    Keyboard.dismiss();
  }

  function handleAddCustomer() {
    addCustomer.mutate(
      { name: trimmedText, openingDue: 0 },
      {
        onSuccess: (id) => select({ type: "saved", id }),
        onError: (error) => Alert.alert("Couldn't add customer", error.message),
      },
    );
  }

  if (selection) {
    const saved =
      selection.type === "saved"
        ? customers?.find((customer) => customer.id === selection.id)
        : undefined;

    return (
      <View className="mb-3 rounded-xl bg-white py-1 pl-4 pr-1">
        <View className="flex-row items-center gap-2">
          <Text className="flex-1 text-base font-semibold text-milk-navy">
            {selection.type === "saved" ? saved?.name : "Walk-in customer"}
          </Text>
          <Text className="text-sm text-milk-slate">
            {selection.type === "walk-in"
              ? "Pays in full"
              : saved
                ? formatBalance(saved.due)
                : null}
          </Text>
          <TextButton
            title="Change"
            accessibilityLabel="Change customer"
            className="px-3"
            onPress={() => onSelect(null)}
          />
        </View>
        {selection.type === "walk-in" ? (
          <TextInput
            accessibilityLabel="Walk-in name"
            className="mb-2 mr-3 min-h-11 rounded-lg border border-milk-mist px-3 py-2 text-base text-milk-navy"
            maxLength={100}
            onChangeText={(name) => onSelect({ type: "walk-in", name })}
            placeholder="Name (optional)"
            placeholderTextColor="#4A5A82"
            returnKeyType="done"
            value={selection.name}
          />
        ) : null}
      </View>
    );
  }

  const canAdd =
    customers !== undefined &&
    trimmedText.length > 0 &&
    !customers.some((customer) => customer.name.toLowerCase() === search);

  return (
    <View className="mb-3 gap-2">
      <TextInput
        accessibilityLabel="Search customer"
        autoCorrect={false}
        className="rounded-xl bg-white px-4 py-3 text-base text-milk-navy"
        maxLength={100}
        onBlur={() => onOpenChange(false)}
        onChangeText={setSearchText}
        onFocus={() => onOpenChange(true)}
        onPressIn={() => onOpenChange(true)}
        placeholder="Select or search customer"
        placeholderTextColor="#4A5A82"
        returnKeyType="done"
        value={searchText}
      />
      {isOpen ? (
        <ScrollView
          className="rounded-xl bg-white"
          keyboardShouldPersistTaps="handled"
          style={{ flexGrow: 0, maxHeight: 250 }}
        >
          <OptionRow
            title="Walk-in customer"
            detail="Pays in full"
            highlighted
            onPress={() => select({ type: "walk-in", name: "" })}
          />
          {matchCustomers(customers ?? [], search).map((customer) => (
            <OptionRow
              key={customer.id}
              title={customer.name}
              detail={formatBalance(customer.due)}
              onPress={() => select({ type: "saved", id: customer.id })}
            />
          ))}
          {canAdd ? (
            <OptionRow
              title={`+ Add "${trimmedText}" as customer`}
              highlighted
              disabled={addCustomer.isPending}
              onPress={handleAddCustomer}
            />
          ) : null}
        </ScrollView>
      ) : null}
    </View>
  );
}
