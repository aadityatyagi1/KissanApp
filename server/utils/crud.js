// Generic owner-scoped CRUD. Every query includes owner + deletedAt:null,
// and every referenced document (field, crop...) must belong to the same farmer.
const mongoose = require("mongoose");
const asyncHandler = require("./asyncHandler");

const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const isId = (v) => mongoose.isValidObjectId(v);

module.exports = function crud(Model, opt = {}) {
  const { filters = [], search = [], populate = [], refs = {}, dateField = "date" } = opt;
  const mine = (req, extra = {}) => ({ owner: req.user._id, deletedAt: null, ...extra });

  const badRef = async (req) => {
    for (const [key, RefModel] of Object.entries(refs)) {
      const v = req.body[key];
      if (v === undefined || v === null) continue;
      if (!isId(v) || !(await RefModel.exists({ _id: v, owner: req.user._id, deletedAt: null }))) return key;
    }
    return null;
  };

  return {
    mine,
    create: asyncHandler(async (req, res) => {
      const bad = await badRef(req);
      if (bad) return res.status(400).json({ success: false, message: `Invalid ${bad}` });
      const doc = await Model.create({ ...req.body, owner: req.user._id });
      res.status(201).json({ success: true, data: doc });
    }),

    list: asyncHandler(async (req, res) => {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.min(100, parseInt(req.query.limit) || 10);
      const f = mine(req);
      for (const k of filters) {
        const v = req.query[k];
        if (typeof v !== "string" || !v) continue; // typeof check blocks operator injection
        if (refs[k] && !isId(v)) return res.status(400).json({ success: false, message: `Invalid ${k}` });
        f[k] = v;
      }
      const { from, to } = req.query;
      if ((from && isNaN(new Date(from))) || (to && isNaN(new Date(to)))) {
        return res.status(400).json({ success: false, message: "Invalid date" });
      }
      if (from || to) {
        f[dateField] = {};
        if (from) f[dateField].$gte = new Date(from);
        if (to) { const t = new Date(to); t.setHours(23, 59, 59, 999); f[dateField].$lte = t; }
      }
      if (typeof req.query.search === "string" && req.query.search && search.length) {
        const rx = new RegExp(esc(req.query.search), "i");
        f.$or = search.map((s) => ({ [s]: rx }));
      }
      const [items, total] = await Promise.all([
        Model.find(f).populate(populate).sort({ [dateField]: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit),
        Model.countDocuments(f),
      ]);
      res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
    }),

    get: asyncHandler(async (req, res) => {
      if (!isId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid id" });
      const doc = await Model.findOne(mine(req, { _id: req.params.id })).populate(populate);
      if (!doc) return res.status(404).json({ success: false, message: "Not found" });
      res.json({ success: true, data: doc });
    }),

    // find + assign + save, so model hooks (e.g. revenue calculation) run on update
    update: asyncHandler(async (req, res) => {
      if (!isId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid id" });
      const bad = await badRef(req);
      if (bad) return res.status(400).json({ success: false, message: `Invalid ${bad}` });
      const doc = await Model.findOne(mine(req, { _id: req.params.id }));
      if (!doc) return res.status(404).json({ success: false, message: "Not found" });
      Object.assign(doc, req.body);
      await doc.save();
      res.json({ success: true, data: doc });
    }),

    remove: asyncHandler(async (req, res) => {
      if (!isId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid id" });
      const doc = await Model.findOneAndUpdate(mine(req, { _id: req.params.id }), { deletedAt: new Date() });
      if (!doc) return res.status(404).json({ success: false, message: "Not found" });
      res.json({ success: true, message: "Deleted" });
    }),
  };
};