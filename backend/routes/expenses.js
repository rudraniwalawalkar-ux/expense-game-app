const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const User = require('../models/User');
const auth = require('../middleware/auth');

// Get all expenses
router.get('/', auth, async (req, res) => {
  try {
    const expenses = await Expense.find({ userId: req.user.userId }).sort({ date: -1 });
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Add expense - THIS IS THE ONE YOU CARE ABOUT
router.post('/', auth, async (req, res) => {
  try {
    const { title, amount, category } = req.body;
    const user = await User.findById(req.user.userId);
    
    if (user.balance < amount) {
      return res.status(400).json({ message: 'Insufficient balance!' });
    }
    
    // 1. Deduct expense amount
    user.balance = user.balance - amount;
    
    // 2. Deduct 10 points
    user.points = user.points - 10;
    if (user.points < 0) user.points = 0;
    
    // 3. LEVEL DOWN IF BALANCE < TARGET
    let levelDown = false;
    if (user.balance < user.savingsTarget) {
      if (user.level > 1) {
        user.level = user.level - 1;
        levelDown = true;
      }
    }
    
    await user.save();
    
    const expense = new Expense({
      userId: req.user.userId,
      title,
      amount,
      category
    });
    await expense.save();
    
    res.status(201).json({ 
      success: true,
      expense, 
      newBalance: user.balance,
      pointsDeducted: 10,
      newPoints: user.points,
      levelDown: levelDown,
      newLevel: user.level
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete expense
router.delete('/:id', auth, async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }
    
    const user = await User.findById(req.user.userId);
    user.balance = user.balance + expense.amount;
    await user.save();
    
    await Expense.findByIdAndDelete(req.params.id);
    res.json({ message: 'Expense deleted', newBalance: user.balance });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;