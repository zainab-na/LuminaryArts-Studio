const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { requireLogin, requireAdmin } = require('../middleware/auth');

// Place a new order (login required)
router.post('/', requireLogin, async (req, res) => {
  try {
    const { service, category, description, package: pkg, price } = req.body;
    const order = new Order({
      user: req.session.userId,
      userName: req.session.userName,
      userEmail: req.session.userEmail,
      service, category, description,
      package: pkg, price,
      paymentStatus: 'Paid'
    });
    await order.save();
    res.status(201).json({ message: 'Order placed!', order });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get logged-in user's orders
router.get('/my', requireLogin, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.session.userId }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin — get all orders
router.get('/admin/all', requireAdmin, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Cancel order (user)
router.patch('/:id/cancel', requireLogin, async (req, res) => {
  try {
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, user: req.session.userId, status: 'Pending' },
      { status: 'Cancelled' },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found or cannot be cancelled' });
    res.json({ message: 'Order cancelled', order });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update order status (admin)
router.patch('/:id/status', requireAdmin, async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json({ message: 'Status updated', order });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;