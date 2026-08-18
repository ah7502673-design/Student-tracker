import { z } from "zod";

export const transactionTypeSchema = z.enum(["income", "expense"]);
export const recurrenceFreqSchema = z.enum(["weekly", "monthly"]);

export const categoryInputSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(50),
  type: transactionTypeSchema,
  color: z
    .string()
    .regex(/^#([0-9a-fA-F]{6})$/, "Must be a hex color like #6366f1"),
  icon: z.string().trim().min(1).max(40),
});
export type CategoryInput = z.infer<typeof categoryInputSchema>;

const transactionShape = {
  categoryId: z.string().uuid().nullable().optional(),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  type: transactionTypeSchema,
  note: z.string().trim().max(280).optional().nullable(),
  date: z.string().min(1, "Date is required"), // ISO date (yyyy-MM-dd)
  isRecurring: z.boolean().optional().default(false),
  recurrenceFreq: recurrenceFreqSchema.optional().nullable(),
  recurrenceEndDate: z.string().optional().nullable(),
};

function requiresFreqWhenRecurring(v: { isRecurring?: boolean; recurrenceFreq?: unknown }) {
  return !v.isRecurring || !!v.recurrenceFreq;
}
const recurrenceFreqIssue = {
  message: "Recurrence frequency is required for recurring transactions",
  path: ["recurrenceFreq"] as (string | number)[],
};

export const transactionInputSchema = z
  .object(transactionShape)
  .refine(requiresFreqWhenRecurring, recurrenceFreqIssue);
export type TransactionInput = z.infer<typeof transactionInputSchema>;

// Used by PATCH routes — every field optional, but the recurring/frequency
// pairing is still enforced when both happen to be present.
export const transactionUpdateSchema = z
  .object(transactionShape)
  .partial()
  .refine(requiresFreqWhenRecurring, recurrenceFreqIssue);

export const budgetInputSchema = z.object({
  categoryId: z.string().uuid(),
  monthlyLimit: z.coerce.number().positive("Limit must be greater than 0"),
});
export type BudgetInput = z.infer<typeof budgetInputSchema>;

export const profileInputSchema = z.object({
  name: z.string().trim().max(80).optional().nullable(),
  currency: z.string().trim().length(3),
});
export type ProfileInput = z.infer<typeof profileInputSchema>;

export const transactionQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  type: transactionTypeSchema.optional(),
  categoryId: z.string().uuid().optional(),
  from: z.string().optional(), // yyyy-MM-dd
  to: z.string().optional(), // yyyy-MM-dd
  search: z.string().optional(),
  sort: z.enum(["date_desc", "date_asc", "amount_desc", "amount_asc"]).default("date_desc"),
});
export type TransactionQuery = z.infer<typeof transactionQuerySchema>;
