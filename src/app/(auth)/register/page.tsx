"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, phoneNumber }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Terjadi kesalahan");
        setLoading(false);
        return;
      }

      setSuccess("Registrasi berhasil! Sedang login...");

      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Registrasi berhasil, tapi gagal login otomatis. Silakan login manual.");
        setLoading(false);
      } else {
        router.push("/");
        router.refresh();
      }
    } catch {
      setError("Terjadi kesalahan jaringan");
      setLoading(false);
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
            Mulai Kelola<br />
            <span className="text-white/80">Keuangan Anda</span>
          </h1>
          <p className="text-white/70 text-lg leading-relaxed max-w-md">
            Daftar sekarang dan dapatkan 18 kategori default secara otomatis. Gratis tanpa batas!
          </p>
          <div className="mt-12 space-y-3">
            {[
              { text: "Kategori otomatis", icon: "check_circle" },
              { text: "Dashboard interaktif", icon: "check_circle" },
              { text: "Export data", icon: "check_circle" },
            ].map((f) => (
              <div key={f.text} className="flex items-center gap-3 text-white/80">
                <span className="material-symbols-outlined text-[18px] text-white/60">{f.icon}</span>
                <span className="text-sm">{f.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 bg-surface">
        <div className="w-full max-w-[400px] animate-fade-in">
          <div className="lg:hidden flex items-center gap-2.5 mb-10">
            <div className="h-10 w-10 rounded-[28px] bg-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-on-primary text-[18px]">account_balance_wallet</span>
            </div>
            <span className="text-lg font-bold text-on-surface">PengeluaranAI</span>
          </div>

          <div className="mb-8">
            <h2 className="font-headline-md text-on-surface">Buat Akun</h2>
            <p className="text-on-surface-variant mt-1.5 text-body-md">Gratis dan cepat</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {error && (
              <div className="bg-error/10 border border-error/20 text-error text-sm px-4 py-3 rounded-[16px] animate-scale-in">
                {error}
              </div>
            )}
            {success && (
              <div className="bg-green-500/10 border border-green-500/20 text-green-600 text-sm px-4 py-3 rounded-[16px] animate-scale-in">
                {success}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="name" className="text-label-sm text-on-surface-variant">Nama Lengkap</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-[18px] text-on-surface-variant/50">person</span>
                <input
                  id="name" type="text" placeholder="Nama Anda" value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-12 pl-11 pr-4 rounded-[16px] border border-outline-variant bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="email" className="text-label-sm text-on-surface-variant">Email</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-[18px] text-on-surface-variant/50">mail</span>
                <input
                  id="email" type="email" placeholder="email@contoh.com" value={email}
                  onChange={(e) => setEmail(e.target.value)} required
                  className="w-full h-12 pl-11 pr-4 rounded-[16px] border border-outline-variant bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="text-label-sm text-on-surface-variant">Password</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-[18px] text-on-surface-variant/50">lock</span>
                <input
                  id="password" type="password" placeholder="Minimal 6 karakter" value={password}
                  onChange={(e) => setPassword(e.target.value)} required minLength={6}
                  className="w-full h-12 pl-11 pr-4 rounded-[16px] border border-outline-variant bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="phone" className="text-label-sm text-on-surface-variant">
                Nomor WhatsApp <span className="text-on-surface-variant/50 font-normal">(opsional)</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-[18px] text-on-surface-variant/50">phone</span>
                <input
                  id="phone" type="tel" placeholder="6281234567890" value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full h-12 pl-11 pr-4 rounded-[16px] border border-outline-variant bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-12 rounded-full bg-primary text-on-primary font-semibold shadow-elevation-1 hover:shadow-elevation-2 transition-all active:scale-[0.98] disabled:opacity-60 mt-2 text-sm"
              disabled={loading}
            >
              {loading ? (
                <div className="h-5 w-5 border-2 border-on-primary border-t-transparent rounded-full animate-spin mx-auto" />
              ) : (
                <span className="flex items-center justify-center gap-1.5">
                  Daftar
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
              <span className="bg-surface px-3 text-on-surface-variant font-medium uppercase tracking-wider">atau</span>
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
            Daftar dengan Google
          </button>

          <p className="text-center text-sm text-on-surface-variant mt-8">
            Sudah punya akun?{" "}
            <Link href="/login" className="text-primary font-semibold hover:opacity-80 transition-opacity">
              Masuk
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
