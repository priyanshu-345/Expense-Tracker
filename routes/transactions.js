const express = require('express');
const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const User = require('../models/User');

const router = express.Router();

// Middleware to authenticate JWT token
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  const jwt = require('jsonwebtoken');
  const config = require('../config');
  
  jwt.verify(token, config.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
}

// Apply authentication to all routes
router.use(authenticateToken);

// Get all transactions for a user
router.get('/', async (req, res) => {
  try {
    const { type, date, limit = 50 } = req.query;
    const userId = req.user.userId;

    let query = { user: userId };

    // Filter by type
    if (type && type !== 'all') {
      query.type = type;
    }

    // Filter by date
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }

    const transactions = await Transaction.find(query)
      .sort({ date: -1 })
      .limit(parseInt(limit));

    res.json(transactions);
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get transaction summary (balance, income, expense)
router.get('/summary', async (req, res) => {
  try {
    const userId = req.user.userId;

    const summary = await Transaction.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(userId) } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' }
        }
      }
    ]);

    const income = summary.find(s => s._id === 'income')?.total || 0;
    const expense = summary.find(s => s._id === 'expense')?.total || 0;
    const balance = income - expense;

    res.json({
      balance,
      income,
      expense
    });
  } catch (error) {
    console.error('Get summary error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add new transaction
router.post('/', async (req, res) => {
  try {
    const { text, amount, type, category } = req.body;
    const userId = req.user.userId;

    if (!text || !amount || !type) {
      return res.status(400).json({ 
        message: 'Text, amount, and type are required' 
      });
    }

    const transaction = new Transaction({
      user: userId,
      text,
      amount: parseFloat(amount),
      type,
      category: category || 'general'
    });

    await transaction.save();

    res.status(201).json({
      message: 'Transaction added successfully',
      transaction
    });
  } catch (error) {
    console.error('Add transaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update transaction
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { text, amount, type, category } = req.body;
    const userId = req.user.userId;

    const transaction = await Transaction.findOneAndUpdate(
      { _id: id, user: userId },
      { text, amount: parseFloat(amount), type, category },
      { new: true }
    );

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    res.json({
      message: 'Transaction updated successfully',
      transaction
    });
  } catch (error) {
    console.error('Update transaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete transaction
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const transaction = await Transaction.findOneAndDelete({
      _id: id,
      user: userId
    });

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    res.json({ message: 'Transaction deleted successfully' });
  } catch (error) {
    console.error('Delete transaction error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Clear all transactions
router.delete('/', async (req, res) => {
  try {
    const userId = req.user.userId;

    await Transaction.deleteMany({ user: userId });

    res.json({ message: 'All transactions cleared successfully' });
  } catch (error) {
    console.error('Clear transactions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Export transactions as CSV - FIXED VERSION
router.get('/export', async (req, res) => {
  try {
    const userId = req.user.userId;
    console.log('Export request for user:', userId);
    
    const transactions = await Transaction.find({ user: userId })
      .sort({ date: -1 });

    console.log('Found transactions:', transactions.length);

    if (transactions.length === 0) {
      return res.status(404).json({ message: 'No transactions to export' });
    }

    // Create CSV content with proper formatting
    const csvHeader = 'Date,Description,Amount,Type,Category\n';
    const csvRows = transactions.map(t => {
      const date = new Date(t.date).toISOString().split('T')[0];
      const description = `"${(t.text || '').replace(/"/g, '""')}"`; // Escape quotes
      const amount = t.amount || 0;
      const type = t.type || 'expense';
      const category = t.category || 'general';
      return `${date},${description},${amount},${type},${category}`;
    }).join('\n');
    
    const csvContent = csvHeader + csvRows;

    // Set proper headers for CSV download
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="expense-tracker-data-${new Date().toISOString().split('T')[0]}.csv"`);
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');
    
    // Send CSV content with BOM for Excel compatibility
    res.send('\uFEFF' + csvContent);
    
    console.log('CSV export completed successfully');
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ message: 'Server error during export' });
  }
});

module.exports = router;