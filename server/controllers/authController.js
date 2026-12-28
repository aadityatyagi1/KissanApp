const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const asyncHandler = require("../utils/asyncHandler");
const crypto = require("crypto");

const publicUser = (u) => ({
  id: u._id,
  fullName: u.fullName,
  email: u.email,
  role: u.role,
  preferredLanguage: u.preferredLanguage,
});

exports.register = asyncHandler(async (req, res) => {
  const { fullName, email, phone, password, state, district, village } = req.body;

  if (await User.findOne({ email })) {
    return res.status(409).json({ success: false, message: "Email already registered" });
  }

  // role is NEVER taken from the request body: everyone registers as farmer
  const user = await User.create({ fullName, email, phone, password, state, district, village });

  res.status(201).json({
    success: true,
    data: { token: generateToken(user._id), user: publicUser(user) },
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email, deletedAt: null }).select("+password");

  // same message for wrong email or wrong password
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }
  if (user.isSuspended) {
    return res.status(403).json({ success: false, message: "Account suspended" });
  }

  res.json({
    success: true,
    data: { token: generateToken(user._id), user: publicUser(user) },
  });
});



exports.me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  // always same response so attackers cannot discover which emails exist
  if (user) {
    const token = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = crypto.createHash("sha256").update(token).digest("hex");
    user.resetPasswordExpire = Date.now() + 15 * 60 * 1000;
    await user.save({ validateBeforeSave: false });

    const link = `${process.env.CLIENT_URL}/reset-password/${token}`;
    console.log("RESET LINK (dev only, replace with email service):", link);
  }
  res.json({ success: true, message: "If that email exists, a reset link has been sent" });
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const hashed = crypto.createHash("sha256").update(req.params.token).digest("hex");
  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpire: { $gt: Date.now() },
  });
  if (!user) {
    return res.status(400).json({ success: false, message: "Token invalid or expired" });
  }
  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();
  res.json({ success: true, message: "Password updated. Please log in." });
});