const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: false },
  passwordHash: { type: String }, // optional: used for registered users
  age: Number,
  gender: String,
  heightCm: Number,
  weightKg: Number,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', UserSchema);
