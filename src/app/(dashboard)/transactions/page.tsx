"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { TrendingUp, TrendingDown } from "lucide-react";

interface Category { id: number; name: string | null; icon: string; typeData: number }
interface Transaction { id: number; amount: number; description: string | null; transactionType: number; transactionDate: string; category: Category }

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("month");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const loadData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ period });
      if (typeFilter !== "all") params.set("type", typeFilter);
      if (categoryFilter !== "all") params.set("categoryId", categoryFilter);
      const [txnsRes, catsRes] = await Promise.all([
        fetch(`/api/v1/transactions?${params}`), fetch("/api/v1/categories"),
      ]);
      setTransactions(await txnsRes.json());
      setCategories(await catsRes.json());
    } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, [period, typeFilter, categoryFilter]);

  const handleDelete = async (id: number) => {
    if (!confirm("Hapus transaksi ini?")) return;
    await fetch(`/api/v1/transactions/${id}`, { method: "DELETE" });
    loadData();
  };

  const fmt = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

  const grouped = transactions.reduce((acc: Record<string, Transaction[]>, t) => {
    const date = new Date(t.transactionDate).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    if (!acc[date]) acc[date] = [];
    acc[date].push(t);
    return acc;
  }, {});

  const totalIncome = transactions.filter((t) => t.transactionType === 1).reduce((s, t) => s + t.amount, 0);
  const totalExpense = transactions.filter((t) => t.transactionType === 0).reduce((s, t) => s + t.amount, 0);

  const categoryTotals = transactions.filter((t) => t.transactionType === 0).reduce((acc: Record<string, number>, t) => {
    const name = t.category?.name || "Lainnya";
    acc[name] = (acc[name] || 0) + t.amount;
    return acc;
  }, {});
  const topCategories = Object.entries(categoryTotals).sort(([, a], [, b]) => b - a).slice(0, 3);

  return (
    <div className="space-y-4 sm:space-y-5 pb-20 lg:pb-6">
      {/* Header */}
      <div className="flex items-center justify-between animate-fade-in">
        <h1 className="font-headline-sm text-on-surface text-[1.25rem] sm:text-[1.5rem] leading-[1.75rem] sm:leading-[2rem]">Transaksi</h1>
        <Link href="/transactions/new" className="h-10 sm:h-12 px-4 sm:px-6 rounded-full bg-primary text-on-primary font-medium text-xs sm:text-sm flex items-center gap-1 sm:gap-1.5 shadow-elevation-1 hover:shadow-elevation-2 transition-shadow">
          <span className="material-symbols-outlined text-[18px] sm:text-[20px]">add</span>
          <span className="hidden sm:inline">Tambah</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-1.5 sm:gap-2 animate-slide-up stagger-1">
        <Select value={period} onValueChange={(v) => setPeriod(v || "month")}>
          <SelectTrigger className="w-auto min-w-[120px] rounded-full border-outline-variant bg-surface-container-lowest h-9 sm:h-10 text-xs sm:text-sm"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="week">Minggu Ini</SelectItem>
            <SelectItem value="month">Bulan Ini</SelectItem>
          </SelectContent>
        </Select>
        <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v || "all")}>
          <SelectTrigger className="w-auto min-w-[130px] rounded-full border-outline-variant bg-surface-container-lowest h-9 sm:h-10 text-xs sm:text-sm"><SelectValue placeholder="Semua Tipe" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Tipe</SelectItem>
            <SelectItem value="0">Pengeluaran</SelectItem>
            <SelectItem value="1">Pemasukan</SelectItem>
          </SelectContent>
        </Select>
        <Select value={categoryFilter} onValueChange={(v) => setCategoryFilter(v || "all")}>
          <SelectTrigger className="w-auto min-w-[140px] rounded-full border-outline-variant bg-surface-container-lowest h-9 sm:h-10 text-xs sm:text-sm"><SelectValue placeholder="Semua Kategori" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Kategori</SelectItem>
            {categories.map((c) => <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        {/* Transaction List */}
        <div className="lg:col-span-2 space-y-3 sm:space-y-4">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-surface-container-lowest p-3 sm:p-4 rounded-[20px] sm:rounded-[28px] shadow-elevation-1">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 sm:h-11 sm:w-11 rounded-[12px] sm:rounded-[16px] bg-surface-container-high" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-surface-container-high rounded w-1/3" />
                      <div className="h-3 bg-surface-container-high rounded w-1/2" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : Object.keys(grouped).length === 0 ? (
            <div className="bg-surface-container-lowest rounded-[28px] shadow-elevation-1">
              <div className="p-12 text-center">
                <span className="material-symbols-outlined text-[40px] text-on-surface-variant/20 mb-3">receipt_long</span>
                <p className="text-sm text-on-surface-variant">Belum ada transaksi</p>
              </div>
            </div>
          ) : (
            Object.entries(grouped).map(([date, txns]) => {
              const dayIncome = txns.filter((t) => t.transactionType === 1).reduce((s, t) => s + t.amount, 0);
              const dayExpense = txns.filter((t) => t.transactionType === 0).reduce((s, t) => s + t.amount, 0);
              return (
                <div key={date} className="space-y-2">
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-medium text-on-surface-variant">{date}</span>
                    <div className="flex gap-3 text-xs">
                      {dayIncome > 0 && <span className="text-pemasukan font-medium">+{fmt(dayIncome)}</span>}
                      {dayExpense > 0 && <span className="text-pengeluaran font-medium">-{fmt(dayExpense)}</span>}
                    </div>
                  </div>
                  {txns.map((t) => (
                    <div key={t.id} className="bg-surface-container-lowest rounded-[20px] sm:rounded-[28px] shadow-elevation-1 hover:shadow-elevation-2 transition-shadow">
                      <div className="p-3 sm:p-4">
                        <div className="flex items-center gap-2 sm:gap-3">
                          <div className={`h-9 w-9 sm:h-11 sm:w-11 rounded-[12px] sm:rounded-[16px] flex items-center justify-center flex-shrink-0 ${
                            t.transactionType === 0 ? "bg-pengeluaran/10" : "bg-pemasukan/10"
                          }`}>
                            <span className={`material-symbols-outlined text-[16px] sm:text-[18px] ${
                              t.transactionType === 0 ? "text-pengeluaran" : "text-pemasukan"
                            }`}>
                              {t.transactionType === 0 ? "arrow_upward" : "arrow_downward"}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-on-surface truncate">{t.description || "Tanpa deskripsi"}</p>
                            <p className="text-xs text-on-surface-variant mt-0.5">{t.category?.name || "Tanpa kategori"}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className={`text-sm font-semibold tabular-nums ${
                              t.transactionType === 0 ? "text-pengeluaran" : "text-pemasukan"
                            }`}>
                              {t.transactionType === 0 ? "-" : "+"}{fmt(t.amount)}
                            </span>
                            <Link href={`/transactions/${t.id}/edit`} className="p-2 rounded-full hover:bg-surface-container-high transition-colors">
                              <span className="material-symbols-outlined text-[16px] text-on-surface-variant">edit</span>
                            </Link>
                            <button onClick={() => handleDelete(t.id)} className="p-2 rounded-full hover:bg-pengeluaran/10 transition-colors">
                              <span className="material-symbols-outlined text-[16px] text-on-surface-variant/50 hover:text-pengeluaran">delete</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Net Balance */}
          <div className="bg-surface-container-lowest rounded-[28px] shadow-elevation-1 p-5">
            <div className="flex items-center gap-2 mb-3">
              <div className={`h-9 w-9 rounded-[12px] flex items-center justify-center ${totalIncome - totalExpense >= 0 ? "bg-pemasukan/10" : "bg-pengeluaran/10"}`}>
                {totalIncome - totalExpense >= 0
                  ? <TrendingUp className="h-[18px] w-[18px] text-pemasukan" />
                  : <TrendingDown className="h-[18px] w-[18px] text-pengeluaran" />}
              </div>
              <span className="text-label-sm text-on-surface-variant uppercase tracking-wider">Saldo Bersih</span>
            </div>
            <p className={`text-2xl font-bold tabular-nums ${totalIncome - totalExpense >= 0 ? "text-pemasukan" : "text-pengeluaran"}`}>
              {fmt(totalIncome - totalExpense)}
            </p>
          </div>

          {/* Top Categories */}
          <div className="bg-surface-container-lowest rounded-[28px] shadow-elevation-1 p-5">
            <h3 className="text-label-sm text-on-surface-variant uppercase tracking-wider mb-3">Top Kategori</h3>
            {topCategories.length === 0 ? (
              <p className="text-sm text-on-surface-variant/40">Belum ada data</p>
            ) : (
              <div className="space-y-3">
                {topCategories.map(([name, amount]) => (
                  <div key={name}>
                    <div className="flex items-center justify-between text-sm mb-1.5">
                      <span className="font-medium text-on-surface">{name}</span>
                      <span className="text-on-surface-variant tabular-nums text-xs">{fmt(amount)}</span>
                    </div>
                    <div className="h-1.5 bg-surface-container-high rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${(amount / topCategories[0][1]) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
