import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, numeric, integer, timestamp, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const accounts = pgTable("accounts", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'checking' | 'savings' | 'credit' | 'loan'
  balance: numeric("balance", { precision: 15, scale: 2 }).notNull(),
  currency: text("currency").notNull().default('RUB'),
  limit: numeric("limit", { precision: 15, scale: 2 }),
  interestRate: numeric("interest_rate", { precision: 5, scale: 2 }),
  dueDate: integer("due_date"),
  minPayment: numeric("min_payment", { precision: 15, scale: 2 }),
  color: text("color").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  date: date("date").notNull(),
  amount: numeric("amount", { precision: 15, scale: 2 }).notNull(),
  description: text("description").notNull(),
  categoryId: text("category_id").notNull(),
  accountId: integer("account_id").notNull().references(() => accounts.id, { onDelete: 'cascade' }),
  type: text("type").notNull(), // 'income' | 'expense' | 'payment' | 'transfer'
  paymentMethod: text("payment_method").notNull(), // 'cash' | 'card' | 'transfer'
  status: text("status").notNull(), // 'completed' | 'pending' | 'planned'
  isRecurring: integer("is_recurring").default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertAccountSchema = createInsertSchema(accounts).omit({
  id: true,
  createdAt: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertAccount = z.infer<typeof insertAccountSchema>;
export type Account = typeof accounts.$inferSelect;

export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactions.$inferSelect;
