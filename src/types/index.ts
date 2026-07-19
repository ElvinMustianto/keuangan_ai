export interface User {
  id: number;
  email: string;
  name?: string | null;
  image?: string | null;
  phoneNumber?: string | null;
  isPremiumUser: boolean;
}

export interface Category {
  id: number;
  name: string | null;
  icon: string;
  typeData: number;
  isDefault: boolean;
  userId: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface Transaction {
  id: number;
  amount: number;
  description: string | null;
  transactionType: number;
  transactionDate: Date | null;
  categoryId: number;
  category: Category;
  userId: number;
  rawAiResponse: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SpendingData {
  income: number;
  expense: number;
  balance: number;
}

export const CATEGORY_ICONS = [
  "utensils",
  "cup-soda",
  "grape",
  "monitor",
  "gift",
  "popcorn",
  "heart-pulse",
  "ellipsis",
  "salad",
  "shirt",
  "smartphone",
  "car",
  "home",
  "banknote",
  "coins",
  "trending-up",
  "circle-dollar-sign",
  "heart",
  "shopping-bag",
  "coffee",
] as const;

export type CategoryIcon = (typeof CATEGORY_ICONS)[number];
