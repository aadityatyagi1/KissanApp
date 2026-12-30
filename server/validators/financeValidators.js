const { z, id, blank } = require("./common");

const cropSchema = z.object({
  name: z.string().min(1).max(80),
  category: blank(z.enum(["cereal", "pulse", "oilseed", "vegetable", "fruit", "cash", "spice", "fodder", "other"])),
  field: id,
  season: z.enum(["kharif", "rabi", "zaid"]),
  year: blank(z.coerce.number().int().min(1990).max(2100)),
  sowingDate: blank(z.coerce.date()),
  expectedHarvestDate: blank(z.coerce.date()),
  actualHarvestDate: blank(z.coerce.date()),
  area: blank(z.coerce.number().positive()),
  areaUnit: blank(z.enum(["acre", "hectare", "bigha", "guntha"])),
  status: blank(z.enum(["planned", "sown", "growing", "harvested", "sold", "failed"])),
  expectedYield: blank(z.coerce.number().min(0)),
  actualYield: blank(z.coerce.number().min(0)),
  yieldUnit: blank(z.string().max(20)),
  notes: blank(z.string().max(500)),
});

const EXPENSE_CATS = ["Seeds", "Fertilizers", "Pesticides", "Irrigation", "Labour", "Machinery", "Tractor rental", "Fuel", "Transportation", "Storage", "Equipment", "Other"];
const expenseSchema = z.object({
  amount: z.coerce.number().positive(),
  date: z.coerce.date(),
  category: z.enum(EXPENSE_CATS),
  field: blank(id),
  crop: blank(id),
  paymentMethod: blank(z.enum(["cash", "upi", "bank", "credit", "other"])),
  description: blank(z.string().max(300)),
  notes: blank(z.string().max(500)),
});

const incomeSchema = z.object({
  crop: id,
  field: blank(id),
  harvestQuantity: blank(z.coerce.number().min(0)),
  quantitySold: z.coerce.number().positive(),
  unit: z.enum(["quintal", "kg", "ton", "bag"]),
  sellingPrice: z.coerce.number().min(0), // price PER unit
  date: z.coerce.date(),
  buyer: blank(z.string().max(100)),
  mandi: blank(z.string().max(100)),
  transportCost: blank(z.coerce.number().min(0)),
  paymentStatus: blank(z.enum(["paid", "pending", "partial"])),
  amountReceived: blank(z.coerce.number().min(0)),
  notes: blank(z.string().max(500)),
});

const HH_CATS = ["Household", "Healthcare", "Medicines", "Education", "Transportation", "Personal", "Utilities", "Other"];
const householdSchema = z.object({
  amount: z.coerce.number().positive(),
  date: z.coerce.date(),
  category: z.enum(HH_CATS),
  paymentMethod: blank(z.enum(["cash", "upi", "bank", "credit", "other"])),
  description: blank(z.string().max(300)),
  notes: blank(z.string().max(500)),
});

module.exports = {
  cropSchema, cropUpdate: cropSchema.partial(),
  expenseSchema, expenseUpdate: expenseSchema.partial(),
  incomeSchema, incomeUpdate: incomeSchema.partial(),
  householdSchema, householdUpdate: householdSchema.partial(),
  EXPENSE_CATS, HH_CATS,
};