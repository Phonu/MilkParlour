import {
  QueryClient,
  focusManager,
  onlineManager,
} from "@tanstack/react-query";
import * as Network from "expo-network";
import { AppState, type AppStateStatus, Platform } from "react-native";

import { supabase } from "./supabase";

export const queryClient = new QueryClient({
  defaultOptions: {
    // Queries and mutations use the on-device database, so they must not pause offline.
    queries: {
      networkMode: "always",
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 30,
      retry: 2,
      refetchOnReconnect: true,
    },
    mutations: {
      networkMode: "always",
      retry: 1,
    },
  },
});

function onAppStateChange(status: AppStateStatus) {
  if (Platform.OS !== "web") {
    focusManager.setFocused(status === "active");
  }
}

// Module-level registration: this file is only ever evaluated once, so these register exactly once.
// Guarded by `window` (not just Platform.OS === "web") because this same module also
// runs under Node during web SSR/export, where there is no window/AppState listener target.
if (typeof window !== "undefined") {
  AppState.addEventListener("change", onAppStateChange);

  onlineManager.setEventListener((setOnline) => {
    const subscription = Network.addNetworkStateListener((state) => {
      setOnline(
        Boolean(state.isConnected) && state.isInternetReachable !== false,
      );
    });

    return () => subscription.remove();
  });
}

supabase.auth.onAuthStateChange((event) => {
  if (event === "SIGNED_OUT") {
    queryClient.clear();
  }
});
