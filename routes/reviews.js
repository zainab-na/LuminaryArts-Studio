const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const { requireLogin, requireAdmin } = require('../middleware/auth');

// Get all reviews (public)
router.get('/', async (req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Submit a review (login required)
router.post('/', requireLogin, async (req, res) => {
  try {
    const { service, rating, comment } = req.body;
    const review = new Review({
      user: req.session.userId,
      userName: req.session.userName,
      service, rating, comment
    });
    await review.save();
    res.status(201).json({ message: 'Review submitted!', review });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Delete a review (admin only)
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await Review.findByIdAndDelete(req.params.id);
    res.json({ message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;