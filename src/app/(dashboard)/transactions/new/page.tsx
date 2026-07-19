"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Category { id: number; name: string | null; icon: string; typeData: number }

const iconMap: Record<string, string> = {
  utensils: "restaurant", "cup-soda": "local_cafe", grape: "eco", monitor: "computer",
  gift: "redeem", popcorn: "theater_comedy", "heart-pulse": "favorite", ellipsis: "more_horiz",
  salad: "spa", shirt: "checkroom", smartphone: "smartphone", car: "directions_car",
  home: "home", banknote: "payments", coins: "savings", "trending-up": "trending_up",
  "circle-dollar-sign": "attach_money", heart: "favorite_border", "shopping-bag": "shopping_bag",
  coffee: "local_cafe",
};

export default function NewTransactionPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [transactionType, setTransactionType] = useState("0");
  const [transactionDate, setTransactionDate] = useState(new Date().toISOString().split("T")[0]);
  const [categoryId, setCategoryId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => { fetch("/api/v1/categories").then((r) => r.json()).then(setCategories); }, []);

  const filteredCategories = categories.filter((c) => c.typeData === parseInt(transactionType));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    if (!amount || !categoryId) { setError("Jumlah dan kategori harus diisi"); setLoading(false); return; }
    const res = await fetch("/api/v1/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount, description, transactionType, transactionDate, categoryId }),
    });
    if (res.ok) { router.push("/transactions"); router.refresh(); }
    else { const data = await res.json(); setError(data.error || "Terjadi kesalahan"); setLoading(false); }
  };

  return (
    <div className="max-w-lg mx-auto space-y-5 pb-20 lg:pb-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <Link href="/transactions" className="h-10 w-10 rounded-full flex items-center justify-center hover:bg-surface-container-high transition-colors">
          <span className="material-symbols-outlined text-[22px] text-on-surface">arrow_back</span>
        </Link>
        <h1 className="font-headline-sm text-on-surface">Tambah Transaksi</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="bg-error/10 border border-error/20 text-error text-sm px-4 py-3 rounded-[16px] animate-scale-in">{error}</div>}

        {/* Amount */}
        <div className="bg-surface-container-lowest rounded-[28px] shadow-elevation-1 p-5">
          <label className="text-label-sm text-on-surface-variant uppercase">Jumlah</label>
          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-xl font-semibold text-on-surface-variant/40">Rp</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              className="text-4xl font-bold text-on-surface border-0 outline-none bg-transparent w-full placeholder:text-on-surface-variant/20 tabular-nums"
              required
            />
          </div>
        </div>

        {/* Type Toggle */}
        <div className="flex gap-1.5 bg-surface-container-high p-1 rounded-full">
          {[
            { value: "0", label: "Pengeluaran", color: "bg-pengeluaran text-white" },
            { value: "1", label: "Pemasukan", color: "bg-pemasukan text-white" },
          ].map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => { setTransactionType(t.value); setCategoryId(""); }}
              className={`flex-1 py-2.5 rounded-full text-sm font-medium transition-all duration-200 ${
                transactionType === t.value ? `${t.color} shadow-sm` : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Date */}
        <div className="bg-surface-container-lowest rounded-[28px] shadow-elevation-1 p-4">
          <label className="text-label-sm text-on-surface-variant uppercase">Tanggal</label>
          <input
            type="date"
            value={transactionDate}
            onChange={(e) => setTransactionDate(e.target.value)}
            className="w-full mt-2 h-11 px-4 rounded-[16px] border border-outline-variant bg-surface text-on-surface text-sm"
          />
        </div>

        {/* Category */}
        <div className="bg-surface-container-lowest rounded-[28px] shadow-elevation-1 p-4">
          <label className="text-label-sm text-on-surface-variant uppercase mb-3 block">Kategori</label>
          <div className="grid grid-cols-4 gap-2">
            {filteredCategories.map((cat) => {
              const iconName = iconMap[cat.icon] || "shopping_bag";
              return (
                <button
                  key={cat.id} type="button" onClick={() => setCategoryId(cat.id.toString())}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-[16px] text-xs transition-all duration-200 ${
                    categoryId === cat.id.toString()
                      ? "bg-primary text-on-primary shadow-sm scale-[1.02]"
                      : "bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest"
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">{iconName}</span>
                  <span className="truncate w-full text-center leading-tight">{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Description */}
        <div className="bg-surface-container-lowest rounded-[28px] shadow-elevation-1 p-4">
          <label className="text-label-sm text-on-surface-variant uppercase">Deskripsi</label>
          <textarea
            value={description} onChange={(e) => setDescription(e.target.value)}
            placeholder="Catatan transaksi..."
            className="w-full mt-2 px-4 py-3 rounded-[16px] border border-outline-variant bg-surface text-on-surface placeholder:text-on-surface-variant/40 text-sm resize-none" rows={3}
          />
        </div>

        <button
          type="submit" disabled={loading}
          className="w-full bg-primary hover:bg-primary/90 rounded-full h-12 font-semibold text-on-primary shadow-elevation-1 hover:shadow-elevation-2 transition-all active:scale-[0.98] disabled:opacity-60 text-sm"
        >
          {loading ? (
            <div className="h-5 w-5 border-2 border-on-primary border-t-transparent rounded-full animate-spin mx-auto" />
          ) : (
            "Simpan Transaksi"
          )}
        </button>
      </form>
    </div>
  );
}
