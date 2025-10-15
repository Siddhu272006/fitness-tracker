const mongoose = require('mongoose');

const ExerciseSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, default: Date.now },
  activity: { type: String, required: true },
  durationMin: Number,
  caloriesBurned: Number,
  notes: String
});

module.exports = mongoose.model('Exercise', ExerciseSchema);
