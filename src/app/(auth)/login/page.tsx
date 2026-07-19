"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError("Email atau password salah");
      setLoading(false);
    } else {
      router.push("/");
      router.refresh();
    }
  };

  const handleGoogleLogin = () => {
    signIn("google", { callbackUrl: "/" });
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Panel - Brand */}
      <div className="hidden lg:flex lg:w-[45%] bg-gradient-to-br from-primary via-primary to-[#1a5cd6] relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-72 h-72 bg-white/5 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          <div className="flex items-center gap-3 mb-12">
            <div className="h-12 w-12 rounded-[28px] bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/10">
              <span className="material-symbols-outlined text-[24px]">account_balance_wallet</span>
            </div>
            <span className="text-xl font-bold tracking-tight">PengeluaranAI</span>
          </div>
          <h1 className="text-5xl font-bold leading-[1.1] mb-6 text-balance">
            Kelola Keuangan<br />
            <span className="text-white/80">Lebih Cerdas</span>
          </h1>
          <p className="text-white/70 text-lg leading-relaxed max-w-md">
            Catat pengeluaran dan pemasukan dengan AI. Tersedia integrasi WhatsApp untuk pencatatan instan.
          </p>
          <div className="mt-12 grid grid-cols-3 gap-4">
            {[
              { label: "AI Parse", desc: "Otomatis", icon: "auto_awesome" },
              { label: "WhatsApp", desc: "Kirim pesan", icon: "chat" },
              { label: "PWA", desc: "Offline ready", icon: "install_mobile" },
            ].map((f) => (
              <div key={f.label} className="bg-white/8 backdrop-blur-sm rounded-[28px] p-4 border border-white/5">
                <span className="material-symbols-outlined text-[20px] text-white/70 mb-2 block">{f.icon}</span>
                <div className="text-sm font-semibold">{f.label}</div>
                <div className="text-xs text-white/50 mt-0.5">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 bg-surface">
        <div className="w-full max-w-[400px] animate-fade-in">
          {/* Mobile brand */}
          <div className="lg:hidden flex items-center gap-2.5 mb-10">
            <div className="h-10 w-10 rounded-[28px] bg-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-on-primary text-[18px]">account_balance_wallet</span>
            </div>
            <span className="text-lg font-bold text-on-surface">PengeluaranAI</span>
          </div>

          <div className="mb-8">
            <h2 className="font-headline-md text-on-surface">Selamat Datang</h2>
            <p className="text-on-surface-variant mt-1.5 text-body-md">Masuk ke akun Anda</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-error/10 border border-error/20 text-error text-sm px-4 py-3 rounded-[16px] animate-scale-in">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="email" className="text-label-sm text-on-surface-variant">Email</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-[18px] text-on-surface-variant/50">mail</span>
                <input
                  id="email"
                  type="email"
                  placeholder="email@contoh.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full h-12 pl-11 pr-4 rounded-[16px] border border-outline-variant bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="text-label-sm text-on-surface-variant">Password</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-[18px] text-on-surface-variant/50">lock</span>
                <input
                  id="password"
                  type="password"
                  placeholder="Masukkan password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full h-12 pl-11 pr-4 rounded-[16px] border border-outline-variant bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-12 rounded-full bg-primary text-on-primary font-semibold shadow-elevation-1 hover:shadow-elevation-2 transition-all active:scale-[0.98] disabled:opacity-60 text-sm"
              disabled={loading}
            >
              {loading ? (
                <div className="h-5 w-5 border-2 border-on-primary border-t-transparent rounded-full animate-spin mx-auto" />
              ) : (
                <span className="flex items-center justify-center gap-1.5">
                  Masuk
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </span>
              )}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-outline-variant/30" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-surface px-3 text-on-surface-variant font-medium uppercase tracking-wider">
                atau
              </span>
            </div>
          </div>

          <button
            className="w-full h-12 rounded-full border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-high font-medium transition-all active:scale-[0.98] text-sm text-on-surface flex items-center justify-center gap-2"
            onClick={handleGoogleLogin}
          >
            <svg className="h-4.5 w-4.5" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            Login dengan Google
          </button>

          <p className="text-center text-sm text-on-surface-variant mt-8">
            Belum punya akun?{" "}
            <Link
              href="/register"
              className="text-primary font-semibold hover:opacity-80 transition-opacity"
            >
              Daftar sekarang
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
