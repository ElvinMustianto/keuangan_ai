import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseTransactionWithAI } from "@/services/gemini";
import { sendWhatsAppMessage } from "@/services/fonnte";

const recentWebhooks = new Map<string, number>();

function dedupeKey(pesan: string, pengirim: string): string {
  return `${pengirim}:${pesan.trim().toLowerCase()}`;
}

export async function GET() {
  return NextResponse.json({ status: "ok", message: "Parse transaction webhook is running" });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    console.log("=== WEBHOOK MASUK ===");
    console.log("Body:", JSON.stringify(body));
    const pesan = body.pesan || body.message || body.text || "";
    const pengirim = body.pengirim || body.sender || body.from || "";
    console.log("pesan:", pesan, "| pengirim:", pengirim);

    const key = dedupeKey(pesan, pengirim);
    const timestamp = Date.now();
    const lastSeen = recentWebhooks.get(key);
    if (lastSeen && timestamp - lastSeen < 30000) {
      console.log("Duplicate webhook ignored:", key);
      return NextResponse.json({ message: "Duplicate ignored" });
    }
    recentWebhooks.set(key, timestamp);

    for (const [k, t] of recentWebhooks) {
      if (timestamp - t > 60000) recentWebhooks.delete(k);
    }

    if (!pesan || !pengirim) {
      return NextResponse.json(
        { error: "pesan dan pengirim harus diisi" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findFirst({
      where: { phoneNumber: pengirim },
    });

    if (!user) {
      await sendWhatsAppMessage(
        pengirim,
        "Akun Anda tidak ditemukan. Silakan daftar terlebih dahulu."
      );
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const now = new Date();

    // Rekap Pengeluaran
    const rekapMatch = pesan.trim().toLowerCase().match(/^rekap(?:\s+(hari|minggu|bulan))?(?:\s+ini)?$/);
    if (rekapMatch) {
      const period = rekapMatch[1] || "hari";
      let startDate: Date;
      let periodLabel: string;

      if (period === "minggu") {
        startDate = new Date(now);
        startDate.setDate(now.getDate() - now.getDay());
        startDate.setHours(0, 0, 0, 0);
        periodLabel = "Minggu Ini";
      } else if (period === "bulan") {
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        periodLabel = "Bulan Ini";
      } else {
        startDate = new Date(now);
        startDate.setHours(0, 0, 0, 0);
        periodLabel = "Hari Ini";
      }

      const transactions = await prisma.transaction.findMany({
        where: {
          userId: user.id,
          transactionDate: { gte: startDate },
        },
        include: { category: true },
        orderBy: { transactionDate: "asc" },
      });

      if (transactions.length === 0) {
        await sendWhatsAppMessage(pengirim, `📋 *Rekap ${periodLabel}*\n\nBelum ada transaksi.`);
        return NextResponse.json({ message: "No transactions" });
      }

      const pemasukan = transactions.filter((t) => t.transactionType === 1);
      const pengeluaran = transactions.filter((t) => t.transactionType === 0);

      const totalPemasukan = pemasukan.reduce((s, t) => s + t.amount, 0);
      const totalPengeluaran = pengeluaran.reduce((s, t) => s + t.amount, 0);

      // Group pengeluaran by category
      const byCategory: Record<string, number> = {};
      pengeluaran.forEach((t) => {
        const name = t.category?.name || "Lainnya";
        byCategory[name] = (byCategory[name] || 0) + t.amount;
      });

      const sorted = Object.entries(byCategory).sort(([, a], [, b]) => b - a);

      const fmt = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

      let msg = `📋 *Rekap ${periodLabel}*\n`;
      msg += `📅 ${startDate.toLocaleDateString("id-ID", { day: "numeric", month: "long" })} - ${now.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}\n\n`;

      msg += `💰 *Pemasukan:* ${fmt(totalPemasukan)} (${pemasukan.length} transaksi)\n`;
      msg += `💸 *Pengeluaran:* ${fmt(totalPengeluaran)} (${pengeluaran.length} transaksi)\n`;
      msg += `📊 *Saldo:* ${fmt(totalPemasukan - totalPengeluaran)}\n\n`;

      if (sorted.length > 0) {
        msg += `*Pengeluaran per Kategori:*\n`;
        sorted.forEach(([name, amount]) => {
          const pct = Math.round((amount / totalPengeluaran) * 100);
          msg += `• ${name}: ${fmt(amount)} (${pct}%)\n`;
        });
      }

      await sendWhatsAppMessage(pengirim, msg);
      return NextResponse.json({ message: "Rekap sent" });
    }

    const lastUpload = user.lastUploadWa ? new Date(user.lastUploadWa) : null;
    const isSameDay = lastUpload &&
      lastUpload.getDate() === now.getDate() &&
      lastUpload.getMonth() === now.getMonth() &&
      lastUpload.getFullYear() === now.getFullYear();

    if (!isSameDay) {
      await prisma.user.update({
        where: { id: user.id },
        data: { waUploadsToday: 0, lastUploadWa: now },
      });
    }

    if (user.waUploadsToday >= 25 && !user.isPremiumUser) {
      if (!user.isSentWarningLimit) {
        await sendWhatsAppMessage(
          pengirim,
          "Anda telah mencapai batas 25 transaksi hari ini. Upgrade ke premium untuk transaksi tanpa batas."
        );
        await prisma.user.update({
          where: { id: user.id },
          data: { isSentWarningLimit: true },
        });
      }
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
    }

    const categories = await prisma.category.findMany({
      where: { userId: user.id },
    });

    const categoryNames = categories.map((c) => c.name).filter(Boolean).join(", ");

    const parsed = await parseTransactionWithAI(pesan, categoryNames);

    if (!parsed) {
      return NextResponse.json({ message: "Tidak dapat mem-parse transaksi" });
    }

    const matchedCategory = categories.find(
      (c) => c.name?.toLowerCase() === parsed.category.toLowerCase()
    );

    if (!matchedCategory) {
      await sendWhatsAppMessage(
        pengirim,
        `Kategori "${parsed.category}" tidak ditemukan. Buat kategori baru atau gunakan kategori yang tersedia.`
      );
      return NextResponse.json({ error: "Category not found" });
    }

    const transaction = await prisma.transaction.create({
      data: {
        amount: parsed.amount,
        description: parsed.description,
        transactionType: parsed.type === "pemasukan" ? 1 : 0,
        transactionDate: new Date(),
        categoryId: matchedCategory.id,
        userId: user.id,
        rawAiResponse: JSON.stringify(parsed),
      },
      include: { category: true },
    });

    await prisma.user.update({
      where: { id: user.id },
      data: {
        waUploadsToday: { increment: 1 },
        lastUploadWa: new Date(),
        isSentWarningLimit: false,
      },
    });

    const typeLabel = transaction.transactionType === 1 ? "Pemasukan" : "Pengeluaran";
    const message = `${typeLabel} berhasil dicatat!\n\nRp ${transaction.amount.toLocaleString("id-ID")}\n${transaction.description || ""}\nKategori: ${transaction.category.name}\n\nSisa kuota hari ini: ${25 - user.waUploadsToday - 1}`;

    await sendWhatsAppMessage(pengirim, message);

    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    console.error("Parse transaction error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}
