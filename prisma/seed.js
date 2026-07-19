/* eslint-disable @typescript-eslint/no-require-imports */
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

const defaultCategories = [
  { name: "Makanan", icon: "utensils", typeData: 0 },
  { name: "Minuman", icon: "cup-soda", typeData: 0 },
  { name: "Buah", icon: "grape", typeData: 0 },
  { name: "Elektronik", icon: "monitor", typeData: 0 },
  { name: "Hadiah", icon: "gift", typeData: 0 },
  { name: "Hiburan", icon: "popcorn", typeData: 0 },
  { name: "Kesehatan", icon: "heart-pulse", typeData: 0 },
  { name: "Lainnya", icon: "ellipsis", typeData: 0 },
  { name: "Sayuran", icon: "salad", typeData: 0 },
  { name: "Pakaian", icon: "shirt", typeData: 0 },
  { name: "Pulsa", icon: "smartphone", typeData: 0 },
  { name: "Transportasi", icon: "car", typeData: 0 },
  { name: "Rumah", icon: "home", typeData: 0 },
  { name: "Gaji", icon: "banknote", typeData: 1 },
  { name: "Investasi", icon: "coins", typeData: 1 },
  { name: "Bonus", icon: "trending-up", typeData: 1 },
  { name: "Freelance", icon: "circle-dollar-sign", typeData: 1 },
  { name: "Hadiah Masuk", icon: "heart", typeData: 1 },
];

async function main() {
  console.log("Seeding database...");

  for (const cat of defaultCategories) {
    await prisma.category.upsert({
      where: {
        userId_typeData_name: {
          userId: 0,
          typeData: cat.typeData,
          name: cat.name,
        },
      },
      update: {},
      create: {
        name: cat.name,
        icon: cat.icon,
        typeData: cat.typeData,
        isDefault: true,
        userId: null,
      },
    });
  }

  console.log("Default categories seeded!");

  const existingAdmin = await prisma.user.findUnique({
    where: { email: "admin@pengeluaran.ai" },
  });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash("password123", 12);
    const admin = await prisma.user.create({
      data: {
        email: "admin@pengeluaran.ai",
        password: hashedPassword,
        name: "Admin",
      },
    });

    const defaultCats = await prisma.category.findMany({
      where: { isDefault: true },
    });

    await prisma.category.createMany({
      data: defaultCats.map((cat) => ({
        name: cat.name,
        icon: cat.icon,
        typeData: cat.typeData,
        isDefault: false,
        userId: admin.id,
      })),
    });

    console.log("Admin user created: admin@pengeluaran.ai / password123");
  }

  console.log("Seeding completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
