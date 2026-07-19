"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { CATEGORY_ICONS } from "@/types";

const iconMaterialMap: Record<string, string> = {
  utensils: "restaurant", "cup-soda": "local_cafe", grape: "eco", monitor: "computer",
  gift: "redeem", popcorn: "theater_comedy", "heart-pulse": "favorite", ellipsis: "more_horiz",
  salad: "spa", shirt: "checkroom", smartphone: "smartphone", car: "directions_car",
  home: "home", banknote: "payments", coins: "savings", "trending-up": "trending_up",
  "circle-dollar-sign": "attach_money", heart: "favorite_border", "shopping-bag": "shopping_bag",
  coffee: "local_cafe",
};

export default function EditCategoryPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id;
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("shopping-bag");
  const [typeData, setTypeData] = useState("0");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/v1/categories/${id}`).then((r) => r.json()).then((cat) => {
      setName(cat.name || ""); setIcon(cat.icon); setTypeData(cat.typeData.toString()); setLoading(false);
    });
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError("");
    const res = await fetch(`/api/v1/categories/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, icon, typeData }),
    });
    if (res.ok) { router.push("/categories"); router.refresh(); }
    else { const data = await res.json(); setError(data.error || "Terjadi kesalahan"); setSaving(false); }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="h-7 w-7 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-lg mx-auto space-y-5 animate-fade-in">
      <div className="flex items-center gap-3">
        <Link href="/categories" className="h-10 w-10 rounded-full flex items-center justify-center hover:bg-surface-container-high transition-colors">
          <span className="material-symbols-outlined text-[22px] text-on-surface">arrow_back</span>
        </Link>
        <h1 className="font-headline-sm text-on-surface">Edit Kategori</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <div className="bg-error/10 border border-error/20 text-error text-sm px-4 py-3 rounded-[16px] animate-scale-in">{error}</div>}

        <div className="bg-surface-container-lowest rounded-[28px] shadow-elevation-1 p-5 space-y-4">
          <div className="space-y-1.5">
            <label className="text-label-sm text-on-surface-variant uppercase">Nama Kategori</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Makanan"
              className="w-full h-12 px-4 rounded-[16px] border border-outline-variant bg-surface text-on-surface placeholder:text-on-surface-variant/40 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all text-sm" required />
          </div>
          <div className="space-y-1.5">
            <label className="text-label-sm text-on-surface-variant uppercase">Tipe</label>
            <div className="flex gap-1.5 bg-surface-container-high p-1 rounded-full">
              {[
                { value: "0", label: "Pengeluaran", color: "bg-pengeluaran text-white" },
                { value: "1", label: "Pemasukan", color: "bg-pemasukan text-white" },
              ].map((t) => (
                <button key={t.value} type="button" onClick={() => setTypeData(t.value)}
                  className={`flex-1 py-2.5 rounded-full text-sm font-medium transition-all ${typeData === t.value ? `${t.color} shadow-sm` : "text-on-surface-variant"}`}>
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-[28px] shadow-elevation-1 p-5">
          <label className="text-label-sm text-on-surface-variant uppercase mb-3 block">Pilih Ikon</label>
          <div className="grid grid-cols-5 gap-2">
            {CATEGORY_ICONS.map((iconName) => {
              const materialIcon = iconMaterialMap[iconName] || "help";
              return (
                <button key={iconName} type="button" onClick={() => setIcon(iconName)}
                  className={`flex flex-col items-center gap-1.5 p-2.5 rounded-[16px] text-xs transition-all ${
                    icon === iconName ? "bg-primary text-on-primary shadow-sm scale-[1.03]" : "bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest"
                  }`}>
                  <span className="material-symbols-outlined text-[20px]">{materialIcon}</span>
                  <span className="truncate w-full text-center text-[10px] leading-tight">{iconName}</span>
                </button>
              );
            })}
          </div>
        </div>

        <button type="submit" disabled={saving}
          className="w-full bg-primary hover:bg-primary/90 rounded-full h-12 font-semibold text-on-primary shadow-elevation-1 hover:shadow-elevation-2 transition-all active:scale-[0.98] disabled:opacity-60 text-sm">
          {saving ? (
            <div className="h-5 w-5 border-2 border-on-primary border-t-transparent rounded-full animate-spin mx-auto" />
          ) : "Simpan Perubahan"}
        </button>
      </form>
    </div>
  );
}
