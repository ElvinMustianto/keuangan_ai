"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface Transaction {
  id: number;
  amount: number;
  description: string | null;
  transactionType: number;
  transactionDate: string;
  category: { name: string | null; icon: string };
}

export function RecentTransactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/v1/transactions?period=month")
      .then((r) => r.json())
      .then((data) => setTransactions(data.slice(0, 5)))
      .finally(() => setLoading(false));
  }, []);

  const fmt = (n: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

  return (
    <div className="bg-surface-container-lowest rounded-[28px] shadow-elevation-1">
      <div className="flex items-center justify-between px-5 pt-5 pb-0">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px] text-on-surface-variant">receipt_long</span>
          <h2 className="text-label-md text-on-surface">Transaksi Terbaru</h2>
        </div>
        <Link href="/transactions" className="text-xs text-primary font-medium hover:text-primary-container flex items-center gap-0.5 transition-colors">
          Semua <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
      <div className="pt-3 pb-4 px-5">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-3 py-2">
                <div className="h-10 w-10 rounded-[16px] animate-shimmer flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3.5 bg-surface-container-high rounded w-2/5 animate-shimmer" />
                  <div className="h-3 bg-surface-container-high rounded w-1/3 animate-shimmer" />
                </div>
                <div className="h-4 bg-surface-container-high rounded w-20 animate-shimmer" />
              </div>
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-on-surface-variant/30">
            <span className="material-symbols-outlined text-[32px] mb-2">receipt_long</span>
            <p className="text-sm">Belum ada transaksi</p>
          </div>
        ) : (
          <div className="divide-y divide-outline-variant/20">
            {transactions.map((t) => (
              <div key={t.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <div className={`h-10 w-10 rounded-[16px] flex items-center justify-center flex-shrink-0 ${
                  t.transactionType === 0 ? "bg-pengeluaran/10" : "bg-pemasukan/10"
                }`}>
                  <span className={`material-symbols-outlined text-[18px] ${
                    t.transactionType === 0 ? "text-pengeluaran" : "text-pemasukan"
                  }`}>
                    {t.transactionType === 0 ? "arrow_upward" : "arrow_downward"}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-on-surface truncate">{t.description || "Tanpa deskripsi"}</p>
                  <p className="text-xs text-on-surface-variant mt-0.5">
                    {t.category?.name || "Tanpa kategori"} ·{" "}
                    {new Date(t.transactionDate).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                  </p>
                </div>
                <span className={`text-sm font-semibold tabular-nums ${
                  t.transactionType === 0 ? "text-pengeluaran" : "text-pemasukan"
                }`}>
                  {t.transactionType === 0 ? "-" : "+"}{fmt(t.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
