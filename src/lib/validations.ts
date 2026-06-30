import { z } from 'zod';

// Validaciones para Miembros
export const createMemberSchema = z.object({
  firstName: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  lastName: z.string().min(2, "El apellido debe tener al menos 2 caracteres"),
  email: z.string().email("Email inválido").optional().nullable(),
  phone: z.string().optional().nullable(),
  status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
  joinDate: z.string().datetime().optional()
});

export const updateMemberSchema = createMemberSchema.partial();

// Validaciones para Pagos
export const createPaymentSchema = z.object({
  memberId: z.string().nullable().optional(),
  amount: z.number().positive("El monto debe ser positivo"),
  currency: z.enum(["ARS", "USD"]).default("ARS"),
  isAnnual: z.boolean().default(false),
  month: z.number().min(0).max(12).optional(),
  months: z.array(z.number().min(1).max(12)).optional(),
  year: z.number().min(2000),
  payDate: z.string().optional(),
  method: z.enum(["CASH", "TRANSFER", "CARD", "OTHER"]).default("CASH"),
  description: z.string().optional().nullable()
});

// Validaciones para Gastos
export const createExpenseSchema = z.object({
  category: z.enum(["SUPPLIES", "MAINTENANCE", "UTILITIES", "EVENTS", "OTHER"]),
  amount: z.number().positive(),
  currency: z.enum(["ARS", "USD"]).default("ARS"),
  date: z.string().datetime().optional(),
  description: z.string().optional().nullable(),
  note: z.string().optional()
});
