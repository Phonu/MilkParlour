import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";

export default function LoginScreen() {
  const { bypassLoginForDev } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogin() {
    setError(null);

    if (__DEV__) {
      // DEV-ONLY shortcut: any non-empty email/password navigates straight to
      // the tabs without hitting Supabase. Stripped in production (__DEV__ is false).
      // Remove this block once you want to test real login during development.
      bypassLoginForDev();
      return;
    }

    setIsSubmitting(true);

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setIsSubmitting(false);

    if (signInError) {
      setError(signInError.message);
      return;
    }

    // Session state updates via AuthProvider's onAuthStateChange listener,
    // which flips the Stack.Protected guard and navigates to (tabs) automatically.
  }

  const canSubmit =
    email.trim().length > 0 && password.length > 0 && !isSubmitting;

  return (
    <View className="flex-1 justify-center bg-white px-6">
      <Text className="mb-8 text-center text-2xl font-semibold text-gray-900">
        Sign in
      </Text>

      <View className="gap-4">
        <TextInput
          className="rounded-lg border border-gray-300 px-4 py-3 text-base text-gray-900"
          placeholder="Email"
          placeholderTextColor="#9ca3af"
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          className="rounded-lg border border-gray-300 px-4 py-3 text-base text-gray-900"
          placeholder="Password"
          placeholderTextColor="#9ca3af"
          secureTextEntry
          autoCapitalize="none"
          autoComplete="password"
          textContentType="password"
          value={password}
          onChangeText={setPassword}
        />

        {error ? (
          <Text className="text-center text-sm text-red-600">{error}</Text>
        ) : null}

        <Pressable
          className="mt-2 items-center rounded-lg bg-blue-600 py-3 disabled:opacity-50"
          disabled={!canSubmit}
          onPress={handleLogin}
        >
          <Text className="text-base font-medium text-white">
            {isSubmitting ? "Signing in..." : "Sign in"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
