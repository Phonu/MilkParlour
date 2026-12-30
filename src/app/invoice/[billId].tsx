import { useLocalSearchParams } from "expo-router";
import { Asset, requestPermissionsAsync } from "expo-media-library";
import * as Sharing from "expo-sharing";
import { useRef, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, View } from "react-native";
import ViewShot, { type ViewShotRef } from "react-native-view-shot";

import { AppBackground } from "@/components/app-background";
import { Button } from "@/components/Button";
import { useBill } from "@/hooks/use-billing";
import { formatDate } from "@/lib/date";
import { formatMoney, roundMoney } from "@/lib/money";

function SummaryRow({
  label,
  amount,
  strong = false,
}: {
  label: string;
  amount: number;
  strong?: boolean;
}) {
  return (
    <View className="flex-row items-center justify-between">
      <Text
        className={
          strong
            ? "text-base font-semibold text-milk-navy"
            : "text-base text-milk-slate"
        }
      >
        {label}
      </Text>
      <Text
        className={
          strong
            ? "text-lg font-bold text-milk-blue"
            : "text-base text-milk-navy"
        }
        selectable
      >
        {formatMoney(amount)}
      </Text>
    </View>
  );
}

export default function InvoiceScreen() {
  const { billId } = useLocalSearchParams<{ billId: string }>();
  const { data, isLoading } = useBill(Number(billId));
  const viewShotRef = useRef<ViewShotRef>(null);
  const [processing, setProcessing] = useState<"share" | "save" | null>(null);

  async function captureInvoice() {
    const uri = await viewShotRef.current?.capture?.();
    if (!uri) {
      throw new Error("Could not capture the invoice.");
    }
    return uri;
  }

  async function handleShare() {
    setProcessing("share");
    try {
      const uri = await captureInvoice();
      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert("Sharing unavailable", "This device can't open the share sheet.");
        return;
      }
      await Sharing.shareAsync(uri, {
        mimeType: "image/png",
        dialogTitle: "Share invoice",
      });
    } catch (error) {
      Alert.alert("Couldn't share invoice", (error as Error).message);
    } finally {
      setProcessing(null);
    }
  }

  async function handleSaveToGallery() {
    setProcessing("save");
    try {
      const { granted } = await requestPermissionsAsync(true);
      if (!granted) {
        Alert.alert(
          "Permission needed",
          "Allow photo library access to save the invoice.",
        );
        return;
      }

      const uri = await captureInvoice();
      await Asset.create(uri);
      Alert.alert("Saved", "Invoice image saved to your gallery.");
    } catch (error) {
      Alert.alert("Couldn't save invoice", (error as Error).message);
    } finally {
      setProcessing(null);
    }
  }

  if (isLoading) {
    return (
      <AppBackground>
        <ActivityIndicator className="mt-8" color="#1D3FA8" />
      </AppBackground>
    );
  }

  if (!data?.bill) {
    return (
      <AppBackground>
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-center text-milk-slate">Invoice not found.</Text>
        </View>
      </AppBackground>
    );
  }

  const { bill, items } = data;
  const previousDue = bill.previous_due ?? 0;
  // Bills made before dues existed have no payment details and count as paid.
  const amountPaid = bill.amount_paid ?? bill.total;
  const balance = roundMoney(previousDue + bill.total - amountPaid);
  const showDues = previousDue !== 0 || balance !== 0;

  return (
    <AppBackground>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: 24, gap: 20 }}
      >
        <ViewShot
          ref={viewShotRef}
          options={{ format: "png", quality: 1 }}
          style={{
            gap: 12,
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            padding: 20,
          }}
        >
          <View className="gap-1">
            <Text className="text-xl font-semibold text-milk-navy">
              Milk Parlour
            </Text>
            <Text className="text-sm text-milk-slate">
              Invoice #{bill.id} · {formatDate(bill.created_at)}
            </Text>
            {bill.customer_name ? (
              <Text className="text-base text-milk-navy" selectable>
                Customer: {bill.customer_name}
              </Text>
            ) : null}
          </View>

          <View className="gap-3 border-t border-milk-mist pt-3">
            {items.map((item) => (
              <View key={item.id} className="flex-row items-center gap-3">
                <Text className="flex-1 text-base text-milk-navy" selectable>
                  {item.productName}
                </Text>
                <Text
                  className="w-24 text-right text-sm text-milk-slate"
                  selectable
                >
                  {item.quantity} × ₹{item.unitPrice}
                </Text>
                <Text
                  className="w-20 text-right text-base font-semibold text-milk-navy"
                  selectable
                >
                  ₹{item.lineTotal}
                </Text>
              </View>
            ))}
          </View>

          <View className="gap-2 border-t border-milk-mist pt-3">
            {showDues ? (
              <>
                <SummaryRow label="This bill" amount={bill.total} />
                {previousDue !== 0 ? (
                  <SummaryRow
                    label={previousDue > 0 ? "Previous due" : "Previous advance"}
                    amount={Math.abs(previousDue)}
                  />
                ) : null}
                <SummaryRow
                  label="Total payable"
                  amount={Math.max(0, previousDue + bill.total)}
                  strong
                />
                <SummaryRow label="Paid" amount={amountPaid} />
                <SummaryRow
                  label={balance < 0 ? "Advance left" : "Balance due"}
                  amount={Math.abs(balance)}
                  strong
                />
              </>
            ) : (
              <SummaryRow label="Total" amount={bill.total} strong />
            )}
          </View>
        </ViewShot>

        <View className="gap-3">
          <Button
            title="Share Invoice"
            onPress={handleShare}
            loading={processing === "share"}
            disabled={processing !== null}
          />
          <Button
            title="Save to Gallery"
            variant="soft"
            onPress={handleSaveToGallery}
            loading={processing === "save"}
            disabled={processing !== null}
          />
          <Text className="text-center text-xs text-milk-slate">
            On the share sheet, pick WhatsApp to send the invoice as an image.
          </Text>
        </View>
      </ScrollView>
    </AppBackground>
  );
}
