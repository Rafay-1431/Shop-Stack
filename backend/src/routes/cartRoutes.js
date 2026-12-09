const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/authMiddleware');
const { getCart, addOrUpdateCartItem, removeCartItem } = require('../controllers/cartController');

router.use(requireAuth);
router.get('/', getCart);
router.post('/', addOrUpdateCartItem);
router.delete('/:itemId', removeCartItem);

module.exports = router;