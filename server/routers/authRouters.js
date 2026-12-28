const router = require("express").Router();
const rateLimit = require("express-rate-limit");
const validate = require("../middleware/validate");
const { protect } = require("../middleware/auth");
const { registerSchema, loginSchema, forgotSchema, resetSchema } = require("../validators/authValidator");
const { register, login, me, forgotPassword, resetPassword } = require("../controllers/authController");

// stops password-guessing: 10 tries per 15 minutes per IP
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 });

router.post("/register", authLimiter, validate(registerSchema), register);
router.post("/login", authLimiter, validate(loginSchema), login);
router.post("/forgot-password", authLimiter, validate(forgotSchema), forgotPassword);
router.post("/reset-password/:token", validate(resetSchema), resetPassword);
router.get("/me", protect, me);

module.exports = router;