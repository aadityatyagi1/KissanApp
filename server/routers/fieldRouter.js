const router = require("express").Router();
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { fieldSchema, fieldUpdateSchema } = require("../validators/fieldValidator");
const c = require("../controllers/fieldController");

router.use(protect);
router.route("/").get(c.listFields).post(validate(fieldSchema), c.createField);
router.route("/:id").get(c.getField).put(validate(fieldUpdateSchema), c.updateField).delete(c.deleteField);

module.exports = router;