const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/adminMiddleware');
const { createProduct, updateProduct, deleteProduct } = require('../controllers/adminProductController');
const { getAllOrders, updateOrderStatus } = require('../controllers/adminOrderController');

// Every route below requires a valid token AND role === 'admin'
router.use(requireAuth, requireAdmin);

router.get('/access', (req, res) => {
  res.status(200).json({ success: true, role: 'admin' });
});

// Products CRUD
router.post('/products', createProduct);
router.patch('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

// Orders management
router.get('/orders', getAllOrders);
router.patch('/orders/:id/status', updateOrderStatus);

module.exports = router;