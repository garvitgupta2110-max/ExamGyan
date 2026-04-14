const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
  },
  googleId: String,
  profilePicture: String,
  loginMethods: {
    type: [String],
    default: ["email"],
  },
  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user",
  },
  subscriptionPlan: {
    type: String,
    enum: ["free", "standard", "paid"],
    default: "standard",
  },
  freeAccessGrantedAt: {
    type: Date,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  lastLogin: {
    type: Date,
    default: Date.now,
  },
  remember: {
    type: Boolean,
    default: false,
  },
  isOAuthUser: {
    type: Boolean,
    default: false,
  },
});

// Virtual for id
userSchema.virtual("id").get(function () {
  return this._id.toHexString();
});

userSchema.set("toJSON", {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret._id;
    delete ret.__v;
    delete ret.password; // Don't return password hash
  },
});

module.exports = mongoose.model("User", userSchema);
