const { z } = require("zod");

exports.fieldSchema = z.object({
  name: z.string().min(1).max(80),
  location: z.string().max(200).optional(),
  size: z.number().positive(),
  unit: z.enum(["acre", "hectare", "bigha", "guntha"]).optional(),
  soilType: z.string().max(50).optional(),
  irrigation: z.string().max(50).optional(),
  history: z.array(z.object({
    year: z.number().int().min(1990).max(2100),
    season: z.enum(["kharif", "rabi", "zaid"]),
    note: z.string().max(300).optional(),
  })).optional(),
});

exports.fieldUpdateSchema = exports.fieldSchema.partial();