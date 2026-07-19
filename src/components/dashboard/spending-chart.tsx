"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface ChartData {
  date: string;
  pengeluaran: number;
  pemasukan: number;
}

export function SpendingChart() {
  const [data, setData] = useState<ChartData[]>([]);
  const [period, setPeriod] = useState<"week" | "month">("month");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/v1/transactions?period=${period}`)
      .then((r) => r.json())
      .then((transactions) => {
        const grouped: Record<string, ChartData> = {};
        transactions.forEach((t: { transactionDate: string; transactionType: number; amount: number }) => {
          const date = new Date(t.transactionDate);
          const key = date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
          if (!grouped[key]) grouped[key] = { date: key, pengeluaran: 0, pemasukan: 0 };
          if (t.transactionType === 0) grouped[key].pengeluaran += t.amount;
          else grouped[key].pemasukan += t.amount;
        });
        setData(Object.values(grouped).slice(-7));
      })
      .finally(() => setLoading(false));
  }, [period]);

  return (
    <div className="bg-surface-container-lowest rounded-[28px] shadow-elevation-1">
      <div className="flex items-center justify-between px-5 pt-5 pb-0">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px] text-on-surface-variant">bar_chart</span>
          <h2 className="text-label-md text-on-surface">Grafik</h2>
        </div>
        <div className="flex gap-0.5 bg-surface-container-high rounded-full p-0.5">
          {(["week", "month"] as const).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                period === p
                  ? "bg-primary text-on-primary shadow-sm"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {p === "week" ? "Minggu" : "Bulan"}
            </button>
          ))}
        </div>
      </div>
      <div className="pt-3 pb-4 px-5">
        {loading ? (
          <div className="h-[180px] flex items-center justify-center">
            <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : data.length === 0 ? (
          <div className="h-[180px] flex flex-col items-center justify-center text-on-surface-variant/40">
            <span className="material-symbols-outlined text-[32px] mb-2">bar_chart</span>
            <p className="text-sm">Belum ada data</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={data} barGap={3}>
              <CartesianGrid strokeDasharray="3 3" stroke="#c4c6cf" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#44474e" }} axisLine={false} tickLine={false} />
              <YAxis
                tick={{ fontSize: 10, fill: "#44474e" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) =>
                  v >= 1000000 ? `${(v / 1000000).toFixed(0)}jt` : v >= 1000 ? `${(v / 1000).toFixed(0)}rb` : v
                }
              />
              <Tooltip
                cursor={{ fill: "rgba(0,48,154,0.04)" }}
                contentStyle={{ borderRadius: "16px", border: "none", boxShadow: "0 2px 6px 2px rgba(0,0,0,0.15)", fontSize: "12px" }}
                formatter={(value) =>
                  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(Number(value))
                }
              />
              <Bar dataKey="pengeluaran" fill="#f43f5e" radius={[8, 8, 0, 0]} name="Pengeluaran" maxBarSize={28} />
              <Bar dataKey="pemasukan" fill="#10b981" radius={[8, 8, 0, 0]} name="Pemasukan" maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
