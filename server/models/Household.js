const mongoose = require("mongoose");
const S = mongoose.Schema;
const s = new S({
  owner: { type: S.Types.ObjectId, ref: "User", required: true, index: true },
  amount: { type: Number, required: true, min: 0.01 },
  date: { type: Date, required: true },
  category: { type: String, required: true },
  paymentMethod: { type: String, enum: ["cash", "upi", "bank", "credit", "other"], default: "cash" },
  description: String, notes: String,
  deletedAt: { type: Date, default: null },
}, { timestamps: true });
s.index({ owner: 1, deletedAt: 1, date: -1 });
module.exports = mongoose.model("HouseholdExpense", s);