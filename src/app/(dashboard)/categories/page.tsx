"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";

const iconMap: Record<string, string> = {
  utensils: "restaurant", "cup-soda": "local_cafe", grape: "eco", monitor: "computer",
  gift: "redeem", popcorn: "theater_comedy", "heart-pulse": "favorite", ellipsis: "more_horiz",
  salad: "spa", shirt: "checkroom", smartphone: "smartphone", car: "directions_car",
  home: "home", banknote: "payments", coins: "savings", "trending-up": "trending_up",
  "circle-dollar-sign": "attach_money", heart: "favorite_border", "shopping-bag": "shopping_bag",
  coffee: "local_cafe",
};

interface Category {
  id: number;
  name: string | null;
  icon: string;
  typeData: number;
  isDefault: boolean;
  _count?: { transactions: number };
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("0");

  const loadCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/categories");
      const data = await res.json();
      setCategories(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadCategories(); }, []);

  const filtered = categories.filter((c) => c.typeData === parseInt(tab));

  return (
    <div className="space-y-4 sm:space-y-5 pb-20 lg:pb-6">
      <div className="flex items-center justify-between animate-fade-in">
        <h1 className="font-headline-sm text-on-surface text-[1.25rem] sm:text-[1.5rem] leading-[1.75rem] sm:leading-[2rem]">Kategori</h1>
        <Link href="/categories/new" className="h-10 sm:h-12 px-4 sm:px-6 rounded-full bg-primary text-on-primary font-medium text-xs sm:text-sm flex items-center gap-1 sm:gap-1.5 shadow-elevation-1 hover:shadow-elevation-2 transition-shadow">
          <span className="material-symbols-outlined text-[18px] sm:text-[20px]">add</span>
          <span className="hidden sm:inline">Tambah</span>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface-container-high p-1 rounded-full animate-slide-up stagger-1">
        {[
          { value: "0", label: "Pengeluaran" },
          { value: "1", label: "Pemasukan" },
        ].map((t) => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={`flex-1 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 ${
              tab === t.value
                ? "bg-primary text-on-primary shadow-sm"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Category Grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-surface-container-lowest p-3 sm:p-4 rounded-[20px] sm:rounded-[28px] h-28 sm:h-32 shadow-elevation-1 animate-shimmer" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-surface-container-lowest rounded-[28px] shadow-elevation-1">
          <div className="p-12 text-center">
            <span className="material-symbols-outlined text-[40px] text-on-surface-variant/20 mb-3">category</span>
            <p className="text-sm text-on-surface-variant">Belum ada kategori</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
          {filtered.map((cat) => {
            const iconName = iconMap[cat.icon] || "shopping_bag";
            return (
              <Link key={cat.id} href={`/categories/${cat.id}`}>
                <div className="bg-surface-container-lowest rounded-[20px] sm:rounded-[28px] shadow-elevation-1 hover:shadow-elevation-2 transition-all duration-200 group relative overflow-hidden cursor-pointer active:scale-[0.97]">
                  <div className="p-3 sm:p-5">
                    <div className="flex items-start justify-between mb-3 sm:mb-4">
                      <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-primary-container/15 flex items-center justify-center group-hover:scale-105 transition-transform">
                        <span className="material-symbols-outlined text-[18px] sm:text-[22px] text-primary-container">{iconName}</span>
                      </div>
                    </div>
                    <h3 className="text-label-md text-on-surface truncate">{cat.name}</h3>
                    <p className="text-[10px] sm:text-xs text-on-surface-variant mt-1">
                      {cat._count?.transactions || 0} transaksi
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}

          <Link href="/categories/new">
            <div className="border-2 border-dashed border-outline-variant hover:border-primary bg-transparent rounded-[28px] transition-all duration-200 cursor-pointer h-full">
              <div className="p-5 flex flex-col items-center justify-center h-full min-h-[140px] text-on-surface-variant/30 hover:text-primary">
                <Plus className="h-7 w-7 mb-2" />
                <span className="text-xs font-medium">Tambah</span>
              </div>
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}
