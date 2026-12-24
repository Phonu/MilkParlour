import type { Session } from "@supabase/supabase-js";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from "react";

import { supabase } from "./supabase";

interface AuthContextValue {
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  /** DEV-ONLY: skips real Supabase validation and marks the user authenticated. No-ops in production (__DEV__ is false). */
  bypassLoginForDev: () => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  session: null,
  isLoading: true,
  isAuthenticated: false,
  bypassLoginForDev: () => {},
  signOut: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [devBypass, setDevBypass] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setIsLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  const isAuthenticated = !!session || (__DEV__ && devBypass);

  function bypassLoginForDev() {
    if (__DEV__) {
      setDevBypass(true);
    }
  }

  async function signOut() {
    setDevBypass(false);
    await supabase.auth.signOut();
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        isLoading,
        isAuthenticated,
        bypassLoginForDev,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
