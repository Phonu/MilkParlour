import "../../global.css";

import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardProvider } from "react-native-keyboard-controller";

import { AuthProvider, useAuth } from "@/lib/auth-context";
import { getDb } from "@/lib/db";
import { queryClient } from "@/lib/query-client";

function RootNavigator() {
  const { isAuthenticated, isLoading } = useAuth();
  const [isDbReady, setIsDbReady] = useState(false);

  useEffect(() => {
    getDb().then(() => setIsDbReady(true));
  }, []);

  if (isLoading || !isDbReady) {
    return null;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!isAuthenticated}>
        <Stack.Screen name="login" />
      </Stack.Protected>

      <Stack.Protected guard={isAuthenticated}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="products" />
        <Stack.Screen name="customers" />
        <Stack.Screen name="invoice" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <KeyboardProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <RootNavigator />
        </AuthProvider>
      </QueryClientProvider>
    </KeyboardProvider>
  );
}
