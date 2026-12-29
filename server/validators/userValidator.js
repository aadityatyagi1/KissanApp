const { z } = require("zod");

exports.profileSchema = z.object({
  fullName: z.string().min(2).max(80).optional(),
  phone: z.string().regex(/^[6-9]\d{9}$/).optional(),
  state: z.string().max(50).optional(),
  district: z.string().max(50).optional(),
  village: z.string().max(80).optional(),
  preferredLanguage: z.enum(["en", "hi"]).optional(),
  experienceYears: z.number().min(0).max(80).optional(),
  interests: z.array(z.string()).max(20).optional(),
  cropsCultivated: z.array(z.string()).max(30).optional(),
  bio: z.string().max(500).optional(),
  expertise: z.string().max(100).optional(),
  privacy: z.object({
    phoneVisible: z.boolean().optional(),
    emailVisible: z.boolean().optional(),
    profilePublic: z.boolean().optional(),
  }).optional(),
});

exports.passwordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
});