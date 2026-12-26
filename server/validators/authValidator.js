const { z } = require("zod");

exports.registerSchema = z.object({
  fullName: z.string().min(2).max(80),
  email: z.string().email(),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number").optional(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  state: z.string().optional(),
  district: z.string().optional(),
  village: z.string().optional(),
});

exports.loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

exports.forgotSchema = z.object({ email: z.string().email() });

exports.resetSchema = z.object({ password: z.string().min(8) });