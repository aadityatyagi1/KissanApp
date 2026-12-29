const mongoose = require("mongoose");
const Field = require("../models/Field");
const asyncHandler = require("../utils/asyncHandler");

const mine = (req, extra = {}) => ({ owner: req.user._id, deletedAt: null, ...extra });
const badId = (id) => !mongoose.isValidObjectId(id);

exports.createField = asyncHandler(async (req, res) => {
  const field = await Field.create({ ...req.body, owner: req.user._id });
  res.status(201).json({ success: true, data: field });
});

exports.listFields = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(50, parseInt(req.query.limit) || 10);
  const filter = mine(req);
  if (req.query.search) filter.name = { $regex: req.query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };

  const [items, total] = await Promise.all([
    Field.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Field.countDocuments(filter),
  ]);
  res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

exports.getField = asyncHandler(async (req, res) => {
  if (badId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid id" });
  const field = await Field.findOne(mine(req, { _id: req.params.id }));
  if (!field) return res.status(404).json({ success: false, message: "Field not found" });
  res.json({ success: true, data: field });
});

exports.updateField = asyncHandler(async (req, res) => {
  if (badId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid id" });
  const field = await Field.findOneAndUpdate(mine(req, { _id: req.params.id }), req.body, { new: true, runValidators: true });
  if (!field) return res.status(404).json({ success: false, message: "Field not found" });
  res.json({ success: true, data: field });
});

exports.deleteField = asyncHandler(async (req, res) => {
  if (badId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid id" });
  const field = await Field.findOneAndUpdate(mine(req, { _id: req.params.id }), { deletedAt: new Date() });
  if (!field) return res.status(404).json({ success: false, message: "Field not found" });
  res.json({ success: true, message: "Field deleted" });
});