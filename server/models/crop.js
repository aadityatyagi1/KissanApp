const mongoose = require("mongoose");
const S = mongoose.Schema;
const cropSchema = new S({
  owner: { type: S.Types.ObjectId, ref: "User", required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  category: { type: String, enum: ["cereal", "pulse", "oilseed", "vegetable", "fruit", "cash", "spice", "fodder", "other"], default: "other" },
  field: { type: S.Types.ObjectId, ref: "Field", required: true },
  season: { type: String, enum: ["kharif", "rabi", "zaid"], required: true },
  year: { type: Number, default: () => new Date().getFullYear() },
  sowingDate: Date, expectedHarvestDate: Date, actualHarvestDate: Date,
  area: Number, areaUnit: { type: String, enum: ["acre", "hectare", "bigha", "guntha"], default: "acre" },
  status: { type: String, enum: ["planned", "sown", "growing", "harvested", "sold", "failed"], default: "planned" },
  expectedYield: Number, actualYield: Number, yieldUnit: String,
  notes: String,
  deletedAt: { type: Date, default: null },
}, { timestamps: true });
cropSchema.index({ owner: 1, field: 1, season: 1, year: 1 });
module.exports = mongoose.model("Crop", cropSchema);