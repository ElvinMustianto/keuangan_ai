# Pengeluaran AI - Migration Guide to Next.js

Aplikasi pengelolaan pengeluaran/keuangan pribadi dengan integrasi AI dan WhatsApp.

---

## 1. Tech Stack

### Current (Rails)
- Ruby on Rails 8.1.3
- PostgreSQL
- Tailwind CSS
- Hotwire (Turbo + Stimulus)
- Devise (Authentication)

### Target (Next.js)
- Next.js 14+ (App Router)
- TypeScript
- PostgreSQL (via Prisma ORM)
- Tailwind CSS
- NextAuth.js (Authentication)
- Shadcn/UI

---

## 2. Database Schema

### Table: users
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  encrypted_password VARCHAR(255) NOT NULL,
  phone_number VARCHAR(15) UNIQUE,
  authentication_token VARCHAR(255) UNIQUE,
  wa_uploads_today INTEGER DEFAULT 0,
  last_upload_wa TIMESTAMP,
  is_sent_warning_limit BOOLEAN DEFAULT false,
  is_sent_warning_sign_up BOOLEAN DEFAULT false,
  is_premium_user BOOLEAN DEFAULT false,
  reset_password_token VARCHAR(255),
  reset_password_sent_at TIMESTAMP,
  remember_created_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL,
  updated_at TIMESTAMP NOT NULL
);
```

### Table: categories
```sql
CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255),
  icon VARCHAR(255) DEFAULT 'shopping-bag',
  type_data INTEGER DEFAULT 0,  -- 0=pengeluaran, 1=pemasukan
  is_default BOOLEAN DEFAULT false,
  user_id BIGINT REFERENCES users(id),
  created_at TIMESTAMP NOT NULL,
  updated_at TIMESTAMP NOT NULL
);
```

### Table: transactions
```sql
CREATE TABLE transactions (
  id SERIAL PRIMARY KEY,
  amount BIGINT NOT NULL,
  description VARCHAR(255),
  transaction_type INTEGER DEFAULT 0,  -- 0=pengeluaran, 1=pemasukan
  transaction_date TIMESTAMP,
  category_id BIGINT NOT NULL REFERENCES categories(id),
  user_id BIGINT NOT NULL REFERENCES users(id),
  raw_ai_response TEXT,
  created_at TIMESTAMP NOT NULL,
  updated_at TIMESTAMP NOT NULL
);
```

### Table: settings
```sql
CREATE TABLE settings (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE,
  value VARCHAR(255),
  created_at TIMESTAMP NOT NULL,
  updated_at TIMESTAMP NOT NULL
);
```

---

## 3. API Endpoints

### Web Routes
| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Dashboard (redirect to login if unauthenticated) |
| GET | `/dashboard` | Dashboard index |
| GET | `/dashboard/spending_data?period=week\|month` | Chart data |
| GET | `/transactions` | List transactions (with filters) |
| POST | `/transactions` | Create transaction |
| GET | `/transactions/new` | New transaction form |
| GET | `/transactions/:id/edit` | Edit transaction form |
| PATCH | `/transactions/:id` | Update transaction |
| DELETE | `/transactions/:id` | Delete transaction |
| GET | `/categories` | List categories (filter by type) |
| POST | `/categories` | Create category |
| GET | `/categories/new` | New category form |
| GET | `/categories/:id/edit` | Edit category form |
| PATCH | `/categories/:id` | Update category |
| DELETE | `/categories/:id` | Delete category |

### API Routes (v1)
| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/v1/login` | No | Login, returns token |
| GET | `/api/v1/transactions` | Token | List all transactions |
| GET | `/api/v1/transactions/:id` | Token | Get transaction detail |
| POST | `/api/v1/transactions` | Token | Create transaction |
| PUT | `/api/v1/transactions/:id` | Token | Update transaction |
| DELETE | `/api/v1/transactions/:id` | Token | Delete transaction |
| GET | `/api/v1/categories` | Token | List user categories |
| GET | `/api/v1/categories_all` | Token | Get all categories |
| POST | `/api/v1/categories` | Token | Create category |
| PUT | `/api/v1/categories/:id` | Token | Update category |
| DELETE | `/api/v1/categories/:id` | Token | Delete category |

### External Webhook
| Method | Path | Description |
|--------|------|-------------|
| POST | `/parse_transaction` | WhatsApp webhook (Fonnte) |
| GET | `/parse_transaction` | Health check |

**Parse Transaction Request Body:**
```json
{
  "pesan": "makan siang 35000",
  "pengirim": "6281234567890"
}
```

---

## 4. Pages / Views

### Layout
- **Dashboard Layout**: Sidebar (desktop) + Bottom nav (mobile) + Header with user dropdown
- **Auth Layout**: Standalone login/register pages

### Pages
1. **Login / Register** - Devise auth (email + password + phone_number)
2. **Dashboard**
   - Balance card (total pemasukan - pengeluaran bulan ini)
   - Income/expense summary cards
   - Bar chart (pengeluaran per hari/minggu)
   - Recent transactions list (top 3)
3. **Transactions**
   - Filter bar: month, category, transaction type (semua/pemasukan/pengeluaran)
   - Grouped by date with daily income/expense summary
   - Desktop: table view | Mobile: card list
   - Sidebar: net balance card + top 3 categories
4. **Transaction Form (New/Edit)**
   - Amount input (large, Rp prefix)
   - Type toggle (pengeluaran/pemasukan)
   - Date picker
   - Category grid selection (radio buttons with icons)
   - Description textarea
   - Info card with monthly balance
5. **Categories**
   - Tab toggle (pengeluaran/pemasukan)
   - Category cards with icon, name, monthly total, progress bar
   - Add category card at end
6. **Category Form (New/Edit)**
   - Name input
   - Icon selection grid
   - Type selection

---

## 5. Business Logic

### Transaction Parsing (AI)
Flow: WhatsApp message → Fonnte webhook → Parse text with Gemini AI → Create transaction → Send notification back via Fonnte

**Gemini Prompt:**
```
Extract transaction: "{text}"
return nil if the text does not contain a valid transaction. valid transaction must include amount, description
Categories: {categories}
Output JSON: {"amount":integer,"description":string,"category":string,"type":"pengeluaran"|"pemasukan"} only one, not array
```

**Rate Limiting:**
- Max 10 uploads per user per day via WhatsApp
- Counter resets daily (checks `last_upload_wa`)
- Premium users bypass this limit
- Warning sent via Fonnte when limit reached

### Auto-sync Transaction Type
When creating a transaction, `transaction_type` is automatically set from the category's `type_data`.

### Default Categories
On user registration, all default categories (`is_default: true`) are copied to the user's categories.

### Available Icons (for categories)
```
utensils, cup-soda, grape, monitor, gift, popcorn, heart-pulse,
ellipsis, salad, shirt, smartphone, car, home, banknote, coins,
trending-up, circle-dollar-sign, heart
```

---

## 6. Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/pengeluaran_ai

# Gemini AI
FREE_GEMINI_API_KEY=
FREE_GEMINI_API_MODEL=gemini-2.0-flash-lite
PAID_GEMINI_API_KEY=
PAID_GEMINI_API_MODEL=gemini-2.5-flash

# Fonnte (WhatsApp)
FONNTE_API_TOKEN=

# NextAuth
NEXTAUTH_SECRET=
NEXTAUTH_URL=http://localhost:3000
```

---

## 7. Suggested Next.js Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx          # Dashboard layout with sidebar
│   │   ├── page.tsx            # Dashboard
│   │   ├── transactions/
│   │   │   ├── page.tsx        # Transaction list
│   │   │   ├── new/page.tsx    # Create transaction
│   │   │   └── [id]/edit/page.tsx
│   │   └── categories/
│   │       ├── page.tsx        # Category list
│   │       ├── new/page.tsx
│   │       └── [id]/edit/page.tsx
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts
│   │   ├── parse/route.ts      # WhatsApp webhook
│   │   └── v1/
│   │       ├── login/route.ts
│   │       ├── transactions/route.ts
│   │       ├── transactions/[id]/route.ts
│   │       ├── categories/route.ts
│   │       └── categories/[id]/route.ts
│   └── layout.tsx
├── components/
│   ├── ui/                     # Shadcn components
│   ├── dashboard/
│   │   ├── sidebar.tsx
│   │   ├── header.tsx
│   │   ├── balance-card.tsx
│   │   ├── spending-chart.tsx
│   │   └── recent-transactions.tsx
│   ├── transactions/
│   │   ├── transaction-list.tsx
│   │   ├── transaction-form.tsx
│   │   └── transaction-filters.tsx
│   └── categories/
│       ├── category-list.tsx
│       └── category-form.tsx
├── lib/
│   ├── prisma.ts               # Prisma client
│   ├── gemini.ts               # Gemini AI service
│   ├── fonnte.ts               # Fonnte WhatsApp service
│   └── utils.ts
├── types/
│   └── index.ts
└── middleware.ts                # Auth middleware
```

---

## 8. Prisma Schema (Suggested)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id                    Int          @id @default(autoincrement())
  email                 String       @unique
  password              String
  phoneNumber           String?      @unique @map("phone_number")
  authenticationToken   String?      @unique @map("authentication_token")
  waUploadsToday        Int          @default(0) @map("wa_uploads_today")
  lastUploadWa          DateTime?    @map("last_upload_wa")
  isSentWarningLimit    Boolean      @default(false) @map("is_sent_warning_limit")
  isSentWarningSignUp   Boolean      @default(false) @map("is_sent_warning_sign_up")
  isPremiumUser         Boolean      @default(false) @map("is_premium_user")
  createdAt             DateTime     @default(now()) @map("created_at")
  updatedAt             DateTime     @updatedAt @map("updated_at")
  transactions          Transaction[]
  categories            Category[]

  @@map("users")
}

model Category {
  id        Int           @id @default(autoincrement())
  name      String?
  icon      String        @default("shopping-bag")
  typeData  Int           @default(0) @map("type_data")  // 0=pengeluaran, 1=pemasukan
  isDefault Boolean       @default(false) @map("is_default")
  userId    Int?          @map("user_id")
  user      User?         @relation(fields: [userId], references: [id])
  transactions Transaction[]
  createdAt DateTime      @default(now()) @map("created_at")
  updatedAt DateTime      @updatedAt @map("updated_at")

  @@unique([userId, typeData, name])
  @@map("categories")
}

model Transaction {
  id              Int       @id @default(autoincrement())
  amount          Int
  description     String?
  transactionType Int       @default(0) @map("transaction_type")  // 0=pengeluaran, 1=pemasukan
  transactionDate DateTime? @map("transaction_date")
  categoryId      Int       @map("category_id")
  category        Category  @relation(fields: [categoryId], references: [id])
  userId          Int       @map("user_id")
  user            User      @relation(fields: [userId], references: [id])
  rawAiResponse   String?   @map("raw_ai_response")
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")

  @@map("transactions")
}

model Setting {
  id        Int      @id @default(autoincrement())
  name      String   @unique
  value     String?
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("settings")
}
```

---

## 9. Key Features to Implement

| Feature | Priority | Notes |
|---------|----------|-------|
| Auth (login/register) | High | Email + password + phone |
| Dashboard | High | Balance, chart, recent transactions |
| Transaction CRUD | High | With filters and grouping |
| Category CRUD | High | With icon picker |
| AI Parse (WhatsApp) | Medium | Gemini API integration |
| Fonnte notifications | Medium | Send/receive via WhatsApp |
| API v1 (token auth) | Medium | For mobile app |
| Rate limiting | Medium | 10/day per user via WA |
| Premium user flag | Low | Bypass rate limit |
| PWA support | Low | Service worker + manifest |

---

## 10. Design Tokens

```
Primary Blue: #0844cc
Background: #f8fafc (slate-50)
Card Border: #f1f5f9 (slate-100)
Card Radius: 32px (rounded-[32px])
Font: Inter (400, 500, 600, 700, 800)
Currency Format: Rp {amount} (Indonesian Rupiah)
Language: Indonesian (Bahasa Indonesia)
```
