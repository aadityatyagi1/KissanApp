const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: ["farmer", "admin", "moderator"], default: "farmer" },

    state: String,
    district: String,
    village: String,
    preferredLanguage: { type: String, enum: ["en", "hi"], default: "en" },
    experienceYears: { type: Number, min: 0 },
    interests: [String],
    cropsCultivated: [String],
    bio: { type: String, maxlength: 500 },
    expertise: String,
    photoUrl: String,

    // privacy: private by default
    privacy: {
      phoneVisible: { type: Boolean, default: false },
      emailVisible: { type: Boolean, default: false },
      profilePublic: { type: Boolean, default: true },
    },

    isSuspended: { type: Boolean, default: false },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    deletedAt: Date, // soft delete
  },
  { timestamps: true }
);

userSchema.index({ state: 1, district: 1 });

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model("User", userSchema);