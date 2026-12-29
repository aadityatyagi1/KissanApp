const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");

// PUT /api/users/me  (validator already dropped unknown fields like role)
exports.updateProfile = asyncHandler(async (req, res) => {
  const { privacy, ...rest } = req.body;
  Object.assign(req.user, rest);
  if (privacy) Object.assign(req.user.privacy, privacy);
  await req.user.save();
  res.json({ success: true, data: req.user });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+password");
  if (!(await user.matchPassword(req.body.currentPassword))) {
    return res.status(400).json({ success: false, message: "Current password is wrong" });
  }
  user.password = req.body.newPassword;
  await user.save();
  res.json({ success: true, message: "Password changed" });
});

exports.uploadPhoto = asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: "No image uploaded" });

  // delete the old photo file
  if (req.user.photoUrl) {
    const old = path.join(__dirname, "..", req.user.photoUrl);
    fs.unlink(old, () => {});
  }
  req.user.photoUrl = `uploads/profiles/${req.file.filename}`;
  await req.user.save();
  res.json({ success: true, data: { photoUrl: req.user.photoUrl } });
});

// GET /api/users/:id  - what OTHER farmers can see
exports.getPublicProfile = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid id" });
  }
  const u = await User.findOne({ _id: req.params.id, deletedAt: null });
  const isSelf = u && String(u._id) === String(req.user._id);

  if (!u || (!u.privacy.profilePublic && !isSelf)) {
    return res.status(404).json({ success: false, message: "Profile not found" });
  }

  const data = {
    id: u._id,
    fullName: u.fullName,
    photoUrl: u.photoUrl,
    state: u.state,
    district: u.district, // village is never shown publicly
    interests: u.interests,
    experienceYears: u.experienceYears,
    expertise: u.expertise,
    bio: u.bio,
  };
  if (u.privacy.phoneVisible) data.phone = u.phone;
  if (u.privacy.emailVisible) data.email = u.email;

  res.json({ success: true, data });
});

// soft delete account
exports.deleteAccount = asyncHandler(async (req, res) => {
  req.user.deletedAt = new Date();
  await req.user.save();
  res.json({ success: true, message: "Account deleted" });
});