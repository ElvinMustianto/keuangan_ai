import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/session";

export async function GET(req: Request) {
  try {
    const userId = await getUserId();
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");

    const where: Record<string, unknown> = { userId };
    if (type !== null && type !== undefined && type !== "") {
      where.typeData = parseInt(type);
    }

    const categories = await prisma.category.findMany({
      where,
      orderBy: { createdAt: "asc" },
      include: { _count: { select: { transactions: true } } },
    });

    return NextResponse.json(categories);
  } catch (error) {
    console.error("GET categories error:", error);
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
    const { name, icon, typeData } = body;

    if (!name) {
      return NextResponse.json(
        { error: "Nama kategori harus diisi" },
        { status: 400 }
      );
    }

    const existing = await prisma.category.findFirst({
      where: { userId, name, typeData: parseInt(typeData) },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Kategori sudah ada" },
        { status: 400 }
      );
    }

    const category = await prisma.category.create({
      data: {
        name,
        icon: icon || "shopping-bag",
        typeData: parseInt(typeData) || 0,
        userId,
      },
    });

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error("POST category error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}
