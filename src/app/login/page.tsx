"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Lock, Mail, Loader2, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Invalid email or password. Please try again.");
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch (err: any) {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <>
      <Navbar />

      <main className="flex-1 max-w-md w-full mx-auto px-6 py-12 md:py-16 flex flex-col justify-center">
        <div className="bg-surface border border-border rounded-card p-8 shadow-sm">
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-full bg-primary-tint text-primary flex items-center justify-center mx-auto mb-3">
              <Lock className="w-6 h-6 stroke-[2.2]" />
            </div>
            <h1 className="text-[26px] font-[800] text-ink tracking-tight">
              Staff Portal Login
            </h1>
            <p className="text-muted text-[14px] mt-1">
              For triage coordinators, rescue partners, and administrators.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-btn bg-[#fff1f0] border border-[#ffccc7] text-[#a8071a] text-[14px] flex items-center gap-2 mb-5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[14px] font-bold text-ink mb-1">
                Email address
              </label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@animalrescue.local"
                  className="w-full bg-surface border border-border-input rounded-btn px-4 py-3 text-ink text-[15px] focus:border-primary transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-[14px] font-bold text-ink mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-surface border border-border-input rounded-btn px-4 py-3 text-ink text-[15px] focus:border-primary transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-deep disabled:opacity-75 text-on-primary font-bold text-[16px] py-3.5 rounded-btn shadow-btn transition-colors flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign in to dashboard</span>
              )}
            </button>
          </form>

          {/* Quick Demo Logins Helper */}
          <div className="mt-8 pt-6 border-t border-border">
            <p className="text-[12px] font-bold text-muted uppercase tracking-[0.1em] mb-3 text-center">
              Quick Demo Accounts
            </p>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => quickLogin("coordinator1@animalrescue.local", "CoordPass123!")}
                className="w-full text-left text-xs bg-bg hover:bg-primary-tint border border-border p-2.5 rounded-btn text-ink font-medium transition-colors flex justify-between items-center"
              >
                <span>Lead Coordinator (Rohan)</span>
                <span className="text-primary font-bold">Auto-fill →</span>
              </button>

              <button
                type="button"
                onClick={() => quickLogin("karma@animalrescue.local", "PartnerPass123!")}
                className="w-full text-left text-xs bg-bg hover:bg-primary-tint border border-border p-2.5 rounded-btn text-ink font-medium transition-colors flex justify-between items-center"
              >
                <span>Karma Foundation Partner</span>
                <span className="text-primary font-bold">Auto-fill →</span>
              </button>

              <button
                type="button"
                onClick={() => quickLogin("hopeforpaws@animalrescue.local", "PartnerPass123!")}
                className="w-full text-left text-xs bg-bg hover:bg-primary-tint border border-border p-2.5 rounded-btn text-ink font-medium transition-colors flex justify-between items-center"
              >
                <span>Hope For Paws Partner</span>
                <span className="text-primary font-bold">Auto-fill →</span>
              </button>

              <button
                type="button"
                onClick={() => quickLogin("admin@animalrescue.local", "AdminPass123!")}
                className="w-full text-left text-xs bg-bg hover:bg-primary-tint border border-border p-2.5 rounded-btn text-ink font-medium transition-colors flex justify-between items-center"
              >
                <span>System Administrator</span>
                <span className="text-primary font-bold">Auto-fill →</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
