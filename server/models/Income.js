const mongoose = require("mongoose");
const S = mongoose.Schema;
const r2 = (n) => Math.round(n * 100) / 100;

const incomeSchema = new S({
  owner: { type: S.Types.ObjectId, ref: "User", required: true, index: true },
  crop: { type: S.Types.ObjectId, ref: "Crop", required: true },
  field: { type: S.Types.ObjectId, ref: "Field", default: null },
  harvestQuantity: Number,
  quantitySold: { type: Number, required: true, min: 0.0001 },
  unit: { type: String, enum: ["quintal", "kg", "ton", "bag"], required: true },
  sellingPrice: { type: Number, required: true, min: 0 }, // per unit
  date: { type: Date, required: true },                     // sale date
  buyer: String, mandi: String,
  // Informational only. NOT subtracted from profit (avoids double counting).
  // If you want it counted, record it as a "Transportation" expense instead.
  transportCost: { type: Number, default: 0 },
  paymentStatus: { type: String, enum: ["paid", "pending", "partial"], default: "paid" },
  amountReceived: { type: Number, default: 0 },
  revenue: { type: Number, default: 0 },      // always calculated on the server
  outstanding: { type: Number, default: 0 },  // always calculated on the server
  notes: String,
  deletedAt: { type: Date, default: null },
}, { timestamps: true });

// Revenue = Quantity Sold x Selling Price. Client-sent revenue is ignored.
incomeSchema.pre("validate", function () {
  this.revenue = r2(this.quantitySold * this.sellingPrice);
  if (this.paymentStatus === "paid") { this.amountReceived = this.revenue; this.outstanding = 0; }
  else if (this.paymentStatus === "pending") { this.amountReceived = 0; this.outstanding = this.revenue; }
  else { this.amountReceived = Math.min(this.amountReceived || 0, this.revenue); this.outstanding = r2(this.revenue - this.amountReceived); }
});
incomeSchema.index({ owner: 1, deletedAt: 1, date: -1 });
incomeSchema.index({ owner: 1, crop: 1 });
module.exports = mongoose.model("Income", incomeSchema);