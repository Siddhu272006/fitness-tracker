const mongoose = require('mongoose');

const MealSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, default: Date.now },
  mealType: { type: String, enum: ['Breakfast','Lunch','Dinner','Snack'], default: 'Breakfast' },
  items: [String],
  calories: Number,
  notes: String
});

module.exports = mongoose.model('Meal', MealSchema);
