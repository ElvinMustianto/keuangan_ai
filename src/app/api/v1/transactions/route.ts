import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/session";

export async function GET(req: Request) {
  try {
    const userId = await getUserId();
    const { searchParams } = new URL(req.url);
    const period = searchParams.get("period") || "month";
    const categoryId = searchParams.get("categoryId");
    const type = searchParams.get("type");

    const now = new Date();
    let startDate: Date;

    if (period === "week") {
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 7);
    } else {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    const where: Record<string, unknown> = {
      userId,
      transactionDate: { gte: startDate },
    };

    if (categoryId) {
      where.categoryId = parseInt(categoryId);
    }

    if (type !== null && type !== undefined && type !== "") {
      where.transactionType = parseInt(type);
    }

    const transactions = await prisma.transaction.findMany({
      where,
      include: { category: true },
      orderBy: { transactionDate: "desc" },
    });

    return NextResponse.json(transactions);
  } catch (error) {
    console.error("GET transactions error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const userId = await getUserId();
    const body = await req.json();
    const { amount, description, transactionType, transactionDate, categoryId } = body;

    if (!amount || !categoryId) {
      return NextResponse.json(
        { error: "Amount dan category harus diisi" },
        { status: 400 }
      );
    }

    const category = await prisma.category.findUnique({
      where: { id: parseInt(categoryId) },
    });

    if (!category) {
      return NextResponse.json(
        { error: "Kategori tidak ditemukan" },
        { status: 404 }
      );
    }

    const transaction = await prisma.transaction.create({
      data: {
        amount: parseInt(amount),
        description: description || null,
        transactionType: transactionType !== undefined ? parseInt(transactionType) : category.typeData,
        transactionDate: transactionDate ? new Date(transactionDate) : new Date(),
        categoryId: parseInt(categoryId),
        userId,
      },
      include: { category: true },
    });

    return NextResponse.json(transaction, { status: 201 });
  } catch (error) {
    console.error("POST transaction error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}
