const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const asyncHandler = require("../utils/asyncHandler");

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