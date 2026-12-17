import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { neonAuth, requireNeonAuth, requireEmailOtp } from "../services/neonAuth";
import { getLocalProfile, saveLocalProfile } from "../services/localDatabase";

interface AuthUser {
  id: string;
  email: string;
  name: string;
  emailVerified: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  resendVerification: (email: string) => Promise<void>;
  verifyEmail: (email: string, otp: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  updatePassword: (email: string, otp: string, password: string) => Promise<void>;
}

function checkError(error: { message?: string } | null | undefined) {
  if (error) throw new Error(error.message || "Authentication could not be completed.");
}

async function ensureLocalProfile(user: AuthUser) {
  if (!(await getLocalProfile(user.id))) {
    await saveLocalProfile({
      userId: user.id,
      displayName: user.name,
      updatedAt: new Date().toISOString()
    });
  }
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  // Prevent an older session check from overwriting a more recent sign-in/sign-out.
  const request = useRef(0);

  useEffect(() => {
    if (!neonAuth) {
      setLoading(false);
      return;
    }
    const client = neonAuth;
    let alive = true;
    const refresh = async () => {
      const version = ++request.current;
      try {
        const { data, error } = await client.getSession();
        checkError(error);
        const next = data?.user ?? null;
        if (next?.emailVerified) await ensureLocalProfile(next);
        if (alive && version === request.current) setUser(next);
      } catch {
        if (alive && version === request.current) setUser(null);
      } finally {
        if (alive && version === request.current) setLoading(false);
      }
    };
    void refresh();
    window.addEventListener("focus", refresh);
    return () => {
      alive = false;
      window.removeEventListener("focus", refresh);
    };
  }, []);

  const value: AuthContextValue = {
    user,
    loading,
    async signIn(email, password) {
      ++request.current;
      const client = requireNeonAuth();
      try {
        const { data, error } = await client.signIn.email({ email, password });
        checkError(error);
        if (!data?.user?.emailVerified) {
          await client.signOut();
          throw new Error("Please verify your email before logging in.");
        }
        await ensureLocalProfile(data.user);
        const { data: sessionData, error: sessionError } = await client.getSession();
        checkError(sessionError);
        if (!sessionData?.session || !sessionData.user?.emailVerified) {
          throw new Error("Could not restore your login session. Check your browser cookie settings.");
        }
        ++request.current;
        setUser(sessionData.user);
      } finally {
        setLoading(false);
      }
    },
    async signUp(name, email, password) {
      const { error } = await requireNeonAuth().signUp.email({
        name: name.trim(), email, password
      });
      checkError(error);
    },
    async signOut() {
      ++request.current;
      const { error } = await requireNeonAuth().signOut();
      checkError(error);
      ++request.current;
      setUser(null);
      setLoading(false);
    },
    async resendVerification(email) {
      const { error } = await requireEmailOtp().sendVerificationOtp({
        email, type: "email-verification"
      });
      checkError(error);
    },
    async verifyEmail(email, otp) {
      const { error } = await requireEmailOtp().verifyEmail({ email, otp });
      checkError(error);
    },
    async sendPasswordReset(email) {
      const { error } = await requireEmailOtp().sendVerificationOtp({ email, type: "forget-password" });
      checkError(error);
    },
    async updatePassword(email, otp, password) {
      const { error } = await requireEmailOtp().resetPassword({ email, otp, password });
      checkError(error);
    }
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
