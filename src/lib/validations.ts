import { z } from "zod";

const moneySchema = z.coerce
  .number({ invalid_type_error: "Enter a valid amount." })
  .positive("Amount must be greater than zero.")
  .max(999999999, "Amount is too large.");

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  email: z.string().trim().email("Enter a valid email."),
  password: z.string().min(8, "Password must be at least 8 characters.")
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email.")
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email."),
  token: z.string().min(32, "Reset token is invalid."),
  password: z.string().min(8, "Password must be at least 8 characters.")
});

export const expenseSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters.").max(80),
  amount: moneySchema,
  date: z.string().min(1, "Choose a date."),
  categoryId: z.string().min(1, "Choose a category."),
  notes: z.string().trim().max(500).optional().or(z.literal(""))
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(40),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Use a hex color.")
});

export const budgetSchema = z.object({
  categoryId: z.string().min(1, "Choose a category."),
  monthlyLimit: moneySchema,
  month: z.string().regex(/^\d{4}-\d{2}$/, "Use YYYY-MM.")
});

export const expenseFilterSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  categoryId: z.string().optional(),
  minAmount: z.coerce.number().positive().optional(),
  maxAmount: z.coerce.number().positive().optional()
});

