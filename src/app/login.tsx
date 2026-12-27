import { useState } from "react";
import { Image, Pressable, Text, TextInput, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";

import { AppBackground } from "@/components/app-background";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";

export default function LoginScreen() {
  const { bypassLoginForDev } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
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
    <AppBackground>
      <KeyboardAwareScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        bottomOffset={24}
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 justify-center px-6">
          <View className="items-center">
            <Image
              source={require("@/assets/images/splash-icon.png")}
              className="h-44 w-44"
              resizeMode="contain"
            />
            <Text className="mt-2 text-lg font-bold italic text-blue-900">
              Fresh every morning
            </Text>
          </View>

          <View className="mt-10 gap-4">
            <View className="gap-1.5">
              <Text className="text-sm font-semibold text-gray-900">Email</Text>
              <TextInput
                className="rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-base text-gray-900"
                placeholder="Email"
                placeholderTextColor="#9ca3af"
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                textContentType="emailAddress"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <View className="gap-1.5">
              <Text className="text-sm font-semibold text-gray-900">
                Password
              </Text>
              <View className="flex-row items-center rounded-xl border border-gray-200 bg-white pr-4">
                <TextInput
                  className="flex-1 px-4 py-3.5 text-base text-gray-900"
                  placeholder="Password"
                  placeholderTextColor="#9ca3af"
                  secureTextEntry={!isPasswordVisible}
                  autoCapitalize="none"
                  autoComplete="password"
                  textContentType="password"
                  value={password}
                  onChangeText={setPassword}
                />
                <Pressable onPress={() => setIsPasswordVisible((v) => !v)}>
                  <Text className="text-sm font-medium text-blue-900">
                    {isPasswordVisible ? "Hide" : "Show"}
                  </Text>
                </Pressable>
              </View>
            </View>

            <Text className="text-right text-sm font-medium text-blue-900">
              Forgot password?
            </Text>

            {error ? (
              <Text className="text-sm font-medium text-red-600">{error}</Text>
            ) : null}

            <Pressable
              className="mt-2 items-center rounded-xl bg-blue-900 py-4 disabled:opacity-50"
              disabled={!canSubmit}
              onPress={handleLogin}
            >
              <Text className="text-base font-semibold text-white">
                {isSubmitting ? "Logging in..." : "Log in"}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </AppBackground>
  );
}
