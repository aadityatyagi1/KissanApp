const mongoose = require("mongoose");
const S = mongoose.Schema;
const expenseSchema = new S({
  owner: { type: S.Types.ObjectId, ref: "User", required: true, index: true },
  amount: { type: Number, required: true, min: 0.01 },
  date: { type: Date, required: true },
  category: { type: String, required: true },
  field: { type: S.Types.ObjectId, ref: "Field", default: null },
  crop: { type: S.Types.ObjectId, ref: "Crop", default: null },
  paymentMethod: { type: String, enum: ["cash", "upi", "bank", "credit", "other"], default: "cash" },
  description: String, notes: String,
  receiptUrl: String,
  deletedAt: { type: Date, default: null },
}, { timestamps: true });
expenseSchema.index({ owner: 1, deletedAt: 1, date: -1 });
expenseSchema.index({ owner: 1, crop: 1 });
module.exports = mongoose.model("Expense", expenseSchema);