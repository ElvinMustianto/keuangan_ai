"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PwaInstall } from "@/components/pwa-install";

const sidebarItems = [
  { href: "/", label: "Dashboard", icon: "space_dashboard" },
  { href: "/transactions", label: "Transaksi", icon: "receipt_long" },
  { href: "/categories", label: "Kategori", icon: "category" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 rounded-[28px] bg-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-on-primary text-[22px]">account_balance_wallet</span>
          </div>
          <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  if (!session) return null;

  const userInitials = session.user?.name
    ? session.user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : session.user?.email?.[0]?.toUpperCase() || "U";

  return (
    <div className="min-h-screen bg-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-[280px] lg:flex-col bg-surface-container-low border-r border-outline-variant/30">
        {/* Logo */}
        <div className="flex h-16 items-center gap-3 px-6">
          <div className="h-10 w-10 rounded-[28px] bg-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-on-primary text-[20px]">account_balance_wallet</span>
          </div>
          <div>
            <span className="text-[15px] font-semibold text-on-surface block leading-tight">Pengeluaran</span>
            <span className="text-[11px] font-semibold text-primary uppercase tracking-widest">AI</span>
          </div>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 px-3 py-3 space-y-1">
          {sidebarItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center gap-3 px-4 py-3 rounded-[28px] text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? "text-primary"
                    : "text-on-surface-variant hover:bg-surface-container-high"
                }`}
              >
                <span className={`material-symbols-outlined text-[22px] ${isActive ? "text-primary" : "text-on-surface-variant group-hover:text-on-surface"}`}>
                  {item.icon}
                </span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className="p-4 border-t border-outline-variant/30">
          <div className="flex items-center gap-3 px-2">
            <Avatar className="h-10 w-10">
              <AvatarImage src={session.user?.image || ""} />
              <AvatarFallback className="bg-primary text-on-primary text-xs font-semibold">
                {userInitials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-on-surface truncate">{session.user?.name || "User"}</p>
              <p className="text-xs text-on-surface-variant truncate">{session.user?.email}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-50 bg-surface/80 backdrop-blur-xl border-b border-outline-variant/30 h-12 sm:h-14 flex items-center justify-between px-3 sm:px-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-[20px] bg-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-on-primary text-[16px]">account_balance_wallet</span>
          </div>
          <span className="font-semibold text-on-surface text-sm">Pengeluaran<span className="text-primary">AI</span></span>
        </Link>
        <DropdownMenu>
          <DropdownMenuTrigger className="rounded-full p-1">
            <Avatar className="h-9 w-9">
              <AvatarImage src={session.user?.image || ""} />
              <AvatarFallback className="bg-primary text-on-primary text-[10px] font-semibold">{userInitials}</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 rounded-[16px] border-outline-variant/30">
            <div className="px-3 py-2">
              <p className="text-sm font-medium">{session.user?.name || "User"}</p>
              <p className="text-xs text-on-surface-variant">{session.user?.email}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="flex items-center gap-2 text-error rounded-lg cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              Keluar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 animate-fade-in">
          <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="fixed inset-y-0 left-0 w-72 bg-surface shadow-2xl animate-slide-in-left">
            <div className="flex h-16 items-center justify-between px-6 border-b border-outline-variant/30">
              <Link href="/" className="flex items-center gap-2" onClick={() => setSidebarOpen(false)}>
                <div className="h-9 w-9 rounded-[28px] bg-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-on-primary text-[18px]">account_balance_wallet</span>
                </div>
                <span className="font-semibold text-on-surface text-sm">Pengeluaran<span className="text-primary">AI</span></span>
              </Link>
              <button onClick={() => setSidebarOpen(false)} className="p-2 rounded-full hover:bg-surface-container-high">
                <span className="material-symbols-outlined text-[20px] text-on-surface-variant">close</span>
              </button>
            </div>
            <nav className="px-3 py-3 space-y-1">
              {sidebarItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-[28px] text-sm font-medium transition-all ${
                      isActive
                        ? "text-primary"
                        : "text-on-surface-variant hover:bg-surface-container-high"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Desktop Header */}
      <div className="hidden lg:block lg:pl-[280px]">
        <div className="sticky top-0 z-40 flex h-16 items-center justify-end gap-4 border-b border-outline-variant/30 bg-surface/80 backdrop-blur-xl px-6">
          <DropdownMenu>
            <DropdownMenuTrigger className="rounded-full gap-2.5 flex items-center hover:bg-surface-container-high px-2 py-1.5 transition-colors">
              <Avatar className="h-9 w-9">
                <AvatarImage src={session.user?.image || ""} />
                <AvatarFallback className="bg-primary text-on-primary text-xs font-semibold">{userInitials}</AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium text-on-surface">{session.user?.name || session.user?.email}</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-[16px] border-outline-variant/30">
              <div className="px-3 py-2">
                <p className="text-sm font-medium">{session.user?.name || "User"}</p>
                <p className="text-xs text-on-surface-variant">{session.user?.email}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="flex items-center gap-2 text-error rounded-lg cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">logout</span>
                Keluar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Main Content */}
      <main className="lg:pl-[280px] pt-14 lg:pt-0 min-h-screen">
        <div className="p-3 sm:p-4 lg:p-8 max-w-6xl">{children}</div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-surface-container-low/90 backdrop-blur-xl border-t border-outline-variant/30 safe-area-pb">
        <div className="flex items-center justify-around h-14 sm:h-16 px-1 sm:px-2">
          {sidebarItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-0.5 px-2 sm:px-4 py-1.5 text-[10px] sm:text-[11px] font-medium transition-all ${
                  isActive ? "text-primary" : "text-on-surface-variant active:text-on-surface"
                }`}
              >
                <div className="p-1 sm:p-1.5 rounded-full transition-colors">
                  <span className="material-symbols-outlined text-[20px] sm:text-[22px]">{item.icon}</span>
                </div>
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      <style>{`
        @keyframes slide-in-left {
          from { transform: translateX(-100%); }
          to { transform: translateX(0); }
        }
        .animate-slide-in-left {
          animation: slide-in-left 0.25s cubic-bezier(0.16, 1, 0.3, 1);
        }
      `}</style>

      <PwaInstall />
    </div>
  );
}
