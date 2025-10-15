const express = require('express');
const router = express.Router();

const User = require('../models/User');
const Exercise = require('../models/Exercise');
const Meal = require('../models/Meal');

const auth = require('../middleware/auth');

/** Users **/
// Create user (public, for quick local testing)
router.post('/users', async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.json(user);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.get('/users', async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json(users);
});

router.get('/users/:id', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

router.put('/users/:id', async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(user);
});

router.delete('/users/:id', async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

/** Exercises **/
// Protected: require token to add or delete exercises
router.post('/exercises', auth, async (req, res) => {
  try {
    const data = req.body;
    data.userId = req.userId; // enforce user from token
    const ex = new Exercise(data);
    await ex.save();
    res.json(ex);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.get('/exercises/user/:userId', async (req, res) => {
  const exs = await Exercise.find({ userId: req.params.userId }).sort({ date: -1 });
  res.json(exs);
});

router.delete('/exercises/:id', auth, async (req, res) => {
  // allow delete if owned by user
  const ex = await Exercise.findById(req.params.id);
  if (!ex) return res.status(404).json({ error: 'Not found' });
  if (ex.userId.toString() !== req.userId) return res.status(403).json({ error: 'Not allowed' });
  await ex.remove();
  res.json({ success: true });
});

/** Meals **/
router.post('/meals', auth, async (req, res) => {
  try {
    const data = req.body;
    data.userId = req.userId;
    const m = new Meal(data);
    await m.save();
    res.json(m);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.get('/meals/user/:userId', async (req, res) => {
  const meals = await Meal.find({ userId: req.params.userId }).sort({ date: -1 });
  res.json(meals);
});

router.delete('/meals/:id', auth, async (req, res) => {
  const m = await Meal.findById(req.params.id);
  if (!m) return res.status(404).json({ error: 'Not found' });
  if (m.userId.toString() !== req.userId) return res.status(403).json({ error: 'Not allowed' });
  await m.remove();
  res.json({ success: true });
});

module.exports = router;
