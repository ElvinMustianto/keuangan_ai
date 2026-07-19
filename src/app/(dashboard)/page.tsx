"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { SpendingChart } from "@/components/dashboard/spending-chart";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";

interface SpendingData {
  income: number;
  expense: number;
  balance: number;
}

export default function DashboardPage() {
  const { data: session } = useSession();
  const [spending, setSpending] = useState<SpendingData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard?period=month")
      .then((r) => r.json())
      .then(setSpending)
      .finally(() => setLoading(false));
  }, []);

  const fmt = (n: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

  const now = new Date();
  const monthName = now.toLocaleDateString("id-ID", { month: "long", year: "numeric" });

  return (
    <div className="space-y-4 sm:space-y-5 pb-24 lg:pb-6">
      {/* Greeting */}
      <div className="animate-fade-in">
        <p className="text-label-sm text-on-surface-variant">{monthName}</p>
        <h1 className="font-headline-sm text-on-surface mt-0.5 text-[1.25rem] sm:text-[1.5rem] leading-[1.75rem] sm:leading-[2rem]">
          Halo, {session?.user?.name || session?.user?.email?.split("@")[0]}
        </h1>
      </div>

      {/* Balance Card */}
      <div className="animate-slide-up stagger-1 relative rounded-[24px] sm:rounded-[32px] overflow-hidden bg-gradient-to-br from-primary via-primary to-[#1a5cd6] p-4 sm:p-6 text-white shadow-elevation-2">
        <div className="absolute -right-10 -top-10 h-40 w-40 bg-white/8 rounded-full blur-2xl" />
        <div className="absolute -right-4 bottom-0 h-24 w-24 bg-white/5 rounded-full blur-xl" />
        <div className="relative">
          <div className="flex items-center gap-2 text-white/70 text-label-sm mb-1">
            <span className="material-symbols-outlined text-[16px] sm:text-[18px]">account_balance_wallet</span>
            Saldo Bersih
          </div>
          <div className="font-currency-display mt-1 text-[1.5rem] sm:text-[2rem] leading-[2rem] sm:leading-[2.5rem]">
            {loading ? (
              <div className="h-8 sm:h-9 w-32 sm:w-40 bg-white/10 rounded-lg animate-shimmer" />
            ) : (
              fmt(spending?.balance || 0)
            )}
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-2 sm:gap-3 animate-slide-up stagger-2">
        <div className="bg-surface-container-lowest rounded-[20px] sm:rounded-[28px] p-3 sm:p-4 shadow-elevation-1">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="h-9 w-9 sm:h-11 sm:w-11 rounded-[12px] sm:rounded-[16px] bg-pemasukan/10 flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-[16px] sm:text-[20px] text-pemasukan">arrow_downward</span>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-label-sm text-on-surface-variant uppercase">Pemasukan</p>
              <p className="text-[13px] sm:text-[15px] font-semibold text-pemasukan truncate mt-0.5 tabular-nums">
                {loading ? <span className="inline-block h-4 sm:h-5 w-16 sm:w-20 bg-surface-container-high rounded animate-shimmer" /> : fmt(spending?.income || 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-[20px] sm:rounded-[28px] p-3 sm:p-4 shadow-elevation-1">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="h-9 w-9 sm:h-11 sm:w-11 rounded-[12px] sm:rounded-[16px] bg-pengeluaran/10 flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-[16px] sm:text-[20px] text-pengeluaran">arrow_upward</span>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-label-sm text-on-surface-variant uppercase">Pengeluaran</p>
              <p className="text-[13px] sm:text-[15px] font-semibold text-pengeluaran truncate mt-0.5 tabular-nums">
                {loading ? <span className="inline-block h-4 sm:h-5 w-16 sm:w-20 bg-surface-container-high rounded animate-shimmer" /> : fmt(spending?.expense || 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="animate-slide-up stagger-3">
        <SpendingChart />
      </div>

      {/* Recent Transactions */}
      <div className="animate-slide-up stagger-4">
        <RecentTransactions />
      </div>
    </div>
  );
}
