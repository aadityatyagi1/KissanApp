const mongoose = require("mongoose");

const fieldSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    location: { type: String, trim: true, maxlength: 200 },
    size: { type: Number, required: true, min: 0.01 },
    unit: { type: String, enum: ["acre", "hectare", "bigha", "guntha"], default: "acre" },
    soilType: { type: String, trim: true },
    irrigation: { type: String, trim: true }, // e.g. tubewell, canal, rain-fed
    history: [
      {
        year: Number,
        season: { type: String, enum: ["kharif", "rabi", "zaid"] },
        note: { type: String, maxlength: 300 },
      },
    ],
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

fieldSchema.index({ owner: 1, deletedAt: 1, createdAt: -1 });

module.exports = mongoose.model("Field", fieldSchema);