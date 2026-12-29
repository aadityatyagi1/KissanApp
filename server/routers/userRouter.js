const router = require("express").Router();
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { makeUploader } = require("../middleware/upload");
const { profileSchema, passwordSchema } = require("../validators/userValidator");
const c = require("../controllers/userController");

const uploadProfile = makeUploader("profiles", 2);

router.use(protect);
router.put("/me", validate(profileSchema), c.updateProfile);
router.put("/me/password", validate(passwordSchema), c.changePassword);
router.post("/me/photo", uploadProfile.single("photo"), c.uploadPhoto);
router.delete("/me", c.deleteAccount);
router.get("/:id", c.getPublicProfile); // keep last, so it does not catch "/me"

module.exports = router;