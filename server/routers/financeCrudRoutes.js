// Day 9-12: crops, expenses, income, household
const router = require("express").Router();
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");
const crud = require("../utils/crud");
const V = require("../validators/financeValidators");
const Field = require("../models/Field");
const Crop = require("../models/crop");

const mount = (path, ctl, create, update) => {
  router.use(path, protect); // only THIS module's paths are protected, not every route mounted after it
  router.route(path).get(ctl.list).post(validate(create), ctl.create);
  router.route(path + "/:id").get(ctl.get).put(validate(update), ctl.update).delete(ctl.remove);
};

// ---- Crops (Day 9)
const crops = crud(Crop, { dateField: "createdAt", filters: ["field", "season", "status", "year", "category"], search: ["name"], refs: { field: Field }, populate: [{ path: "field", select: "name" }] });
mount("/crops", crops, V.cropSchema, V.cropUpdate);

module.exports = router;