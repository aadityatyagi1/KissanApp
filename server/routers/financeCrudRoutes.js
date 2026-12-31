
const asyncHandler = require("../utils/asyncHandler");
const { makeUploader } = require("../middleware/upload");
const Expense = require("../models/Expense");
const router = require("express").Router();
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");
const crud = require("../utils/crud");
const V = require("../validators/financeValidators");
const Field = require("../models/Field");
const Crop = require("../models/crop");
const Income = require("../models/Income");
const Household = require("../models/Household");

const mount = (path, ctl, create, update) => {
  router.use(path, protect); // only THIS module's paths are protected, not every route mounted after it
  router.route(path).get(ctl.list).post(validate(create), ctl.create);
  router.route(path + "/:id").get(ctl.get).put(validate(update), ctl.update).delete(ctl.remove);
};
const pop = [{ path: "crop", select: "name season year" }, { path: "field", select: "name" }];

// ---- Crops (Day 9)
const crops = crud(Crop, { dateField: "createdAt", filters: ["field", "season", "status", "year", "category"], search: ["name"], refs: { field: Field }, populate: [{ path: "field", select: "name" }] });
mount("/crops", crops, V.cropSchema, V.cropUpdate);


// ---- Expenses (Day 10)
const expenses = crud(Expense, { filters: ["crop", "field", "category", "paymentMethod"], search: ["description", "notes"], refs: { field: Field, crop: Crop }, populate: pop });
mount("/expenses", expenses, V.expenseSchema, V.expenseUpdate);

const receipts = makeUploader("receipts", 3);
router.post("/expenses/:id/receipt", receipts.single("receipt"), asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: "No image uploaded" });
  const doc = await Expense.findOneAndUpdate(expenses.mine(req, { _id: req.params.id }), { receiptUrl: `uploads/receipts/${req.file.filename}` }, { new: true });
  if (!doc) return res.status(404).json({ success: false, message: "Not found" });
  res.json({ success: true, data: doc });
}));

// ---- Income / sales (Day 11)
const income = crud(Income, { filters: ["crop", "field", "paymentStatus"], search: ["buyer", "mandi", "notes"], refs: { field: Field, crop: Crop }, populate: pop });
mount("/income", income, V.incomeSchema, V.incomeUpdate);
// ---- Household (Day 12) - separate collection, never mixed with farming
const household = crud(Household, { filters: ["category"], search: ["description", "notes"] });
mount("/household", household, V.householdSchema, V.householdUpdate);

module.exports = router;