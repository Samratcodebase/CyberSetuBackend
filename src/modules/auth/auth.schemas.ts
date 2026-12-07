import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  email: z.email().optional(),
  password: z.string().min(8).max(72)
});

export const loginSchema = z.object({
  phone: z.string().trim().regex(/^[6-9]\d{9}$/),
  password: z.string().min(8).max(72)
});
