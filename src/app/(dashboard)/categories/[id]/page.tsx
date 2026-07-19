"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";

interface Category {
  id: number;
  name: string | null;
  icon: string;
  typeData: number;
  isDefault: boolean;
  _count?: { transactions: number };
}

interface Transaction {
  id: number;
  amount: number;
  description: string | null;
  transactionType: number;
  transactionDate: string;
}

const iconMaterialMap: Record<string, string> = {
  utensils: "restaurant", "cup-soda": "local_cafe", grape: "eco", monitor: "computer",
  gift: "redeem", popcorn: "theater_comedy", "heart-pulse": "favorite", ellipsis: "more_horiz",
  salad: "spa", shirt: "checkroom", smartphone: "smartphone", car: "directions_car",
  home: "home", banknote: "payments", coins: "savings", "trending-up": "trending_up",
  "circle-dollar-sign": "attach_money", heart: "favorite_border", "shopping-bag": "shopping_bag",
  coffee: "local_cafe",
};

export default function CategoryDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id;
  const [category, setCategory] = useState<Category | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`/api/v1/categories/${id}`).then((r) => r.json()),
      fetch(`/api/v1/transactions?categoryId=${id}&period=month`).then((r) => r.json()),
    ]).then(([cat, txns]) => {
      setCategory(cat);
      setTransactions(txns);
      setLoading(false);
    });
  }, [id]);

  const fmt = (n: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

  const totalAmount = transactions.reduce((s, t) => s + t.amount, 0);

  const grouped = transactions.reduce((acc: Record<string, Transaction[]>, t) => {
    const date = new Date(t.transactionDate).toLocaleDateString("id-ID", {
      weekday: "long", day: "numeric", month: "long", year: "numeric",
    });
    if (!acc[date]) acc[date] = [];
    acc[date].push(t);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="h-7 w-7 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!category) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-on-surface-variant">
        <span className="material-symbols-outlined text-[48px] mb-3 text-on-surface-variant/30">error</span>
        <p className="text-sm">Kategori tidak ditemukan</p>
        <Link href="/categories" className="mt-4 text-primary text-sm font-medium">Kembali</Link>
      </div>
    );
  }

  const iconName = iconMaterialMap[category.icon] || "shopping_bag";

  return (
    <div className="space-y-5 pb-20 lg:pb-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/categories" className="h-10 w-10 rounded-full flex items-center justify-center hover:bg-surface-container-high transition-colors">
          <span className="material-symbols-outlined text-[22px] text-on-surface">arrow_back</span>
        </Link>
        <h1 className="font-headline-sm text-on-surface text-[1.25rem] sm:text-[1.5rem] leading-[1.75rem] sm:leading-[2rem]">Detail Kategori</h1>
      </div>

      {/* Category Info Card */}
      <div className="bg-surface-container-lowest rounded-[24px] sm:rounded-[28px] shadow-elevation-1 p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-primary-container/15 flex items-center justify-center flex-shrink-0">
            <span className="material-symbols-outlined text-[28px] sm:text-[30px] text-primary-container">{iconName}</span>
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-headline-sm text-on-surface text-[1.25rem] sm:text-[1.5rem] leading-[1.75rem] sm:leading-[2rem] truncate">{category.name}</h2>
            <p className="text-label-sm text-on-surface-variant mt-0.5">
              {category.typeData === 0 ? "Pengeluaran" : "Pemasukan"} · {category._count?.transactions || 0} transaksi
            </p>
          </div>
          <Link href={`/categories/${id}/edit`} className="h-10 w-10 rounded-full flex items-center justify-center hover:bg-surface-container-high transition-colors flex-shrink-0">
            <span className="material-symbols-outlined text-[20px] text-on-surface-variant">edit</span>
          </Link>
        </div>

        {/* Total */}
        <div className="mt-5 pt-4 border-t border-outline-variant/20">
          <p className="text-label-sm text-on-surface-variant uppercase">Total Bulan Ini</p>
          <p className={`text-[1.25rem] sm:text-[1.5rem] font-bold tabular-nums mt-1 ${
            category.typeData === 0 ? "text-pengeluaran" : "text-pemasukan"
          }`}>
            {fmt(totalAmount)}
          </p>
        </div>
      </div>

      {/* Transactions List */}
      <div>
        <h3 className="text-label-md text-on-surface mb-3 px-1">Transaksi</h3>
        {Object.keys(grouped).length === 0 ? (
          <div className="bg-surface-container-lowest rounded-[24px] sm:rounded-[28px] shadow-elevation-1">
            <div className="p-10 text-center">
              <span className="material-symbols-outlined text-[40px] text-on-surface-variant/20 mb-3">receipt_long</span>
              <p className="text-sm text-on-surface-variant">Belum ada transaksi</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {Object.entries(grouped).map(([date, txns]) => {
              const dayTotal = txns.reduce((s, t) => s + t.amount, 0);
              return (
                <div key={date} className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-[10px] sm:text-xs font-medium text-on-surface-variant">{date}</span>
                    <span className={`text-[10px] sm:text-xs font-medium tabular-nums ${
                      category.typeData === 0 ? "text-pengeluaran" : "text-pemasukan"
                    }`}>
                      {category.typeData === 0 ? "-" : "+"}{fmt(dayTotal)}
                    </span>
                  </div>
                  {txns.map((t) => (
                    <div key={t.id} className="bg-surface-container-lowest rounded-[20px] sm:rounded-[28px] shadow-elevation-1">
                      <div className="p-3 sm:p-4">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className={`h-9 w-9 sm:h-10 sm:w-10 rounded-[12px] sm:rounded-[16px] flex items-center justify-center flex-shrink-0 ${
                            category.typeData === 0 ? "bg-pengeluaran/10" : "bg-pemasukan/10"
                          }`}>
                            <span className={`material-symbols-outlined text-[16px] sm:text-[18px] ${
                              category.typeData === 0 ? "text-pengeluaran" : "text-pemasukan"
                            }`}>
                              {category.typeData === 0 ? "arrow_upward" : "arrow_downward"}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-on-surface truncate">{t.description || "Tanpa deskripsi"}</p>
                            <p className="text-[10px] sm:text-xs text-on-surface-variant mt-0.5">
                              {new Date(t.transactionDate).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                            </p>
                          </div>
                          <span className={`text-sm font-semibold tabular-nums ${
                            category.typeData === 0 ? "text-pengeluaran" : "text-pemasukan"
                          }`}>
                            {category.typeData === 0 ? "-" : "+"}{fmt(t.amount)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
