const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/authMiddleware');
const { checkoutOrder, getMyOrders } = require('../controllers/orderController');

router.use(requireAuth);
router.post('/checkout', checkoutOrder);
router.get('/', getMyOrders);

module.exports = router;