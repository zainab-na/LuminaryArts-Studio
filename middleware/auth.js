// Protect routes — only logged in users can access
const requireLogin = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: 'Please login first' });
  }
  next();
};

// Protect admin routes — only admins can access
const requireAdmin = (req, res, next) => {
  if (!req.session.userId || req.session.userRole !== 'admin') {
    return res.status(403).json({ message: 'Admin access only' });
  }
  next();
};

module.exports = { requireLogin, requireAdmin };