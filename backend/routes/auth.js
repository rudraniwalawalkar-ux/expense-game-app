const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const auth = require('../middleware/auth');

// SIGNUP
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    const user = new User({ 
      name, 
      email, 
      password: hashedPassword,
      points: 500,
      level: 1
    });
    await user.save();
    
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET);
    
    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        level: user.level,
        points: user.points,
        balance: user.balance
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// LOGIN
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET);
    
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        level: user.level,
        points: user.points,
        balance: user.balance
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET CURRENT USER
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// UPDATE BALANCE
router.put('/balance', auth, async (req, res) => {
  try {
    const { balance } = req.body;
    const user = await User.findById(req.user.userId);
    user.balance = balance;
    await user.save();
    
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        level: user.level,
        points: user.points,
        balance: user.balance
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ADD INCOME
router.post('/income', auth, async (req, res) => {
  try {
    const { amount, description } = req.body;
    const user = await User.findById(req.user.userId);
    
    user.balance = user.balance + amount;
    user.income = (user.income || 0) + amount;
    user.points = user.points + 10;
    
    let levelUp = false;
    if (user.balance >= user.savingsTarget) {
      user.level = user.level + 1;
      levelUp = true;
    }
    
    await user.save();
    
    res.json({
      success: true,
      message: `₹${amount} added as income`,
      newBalance: user.balance,
      pointsEarned: 10,
      newPoints: user.points,
      levelUp,
      newLevel: user.level
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;