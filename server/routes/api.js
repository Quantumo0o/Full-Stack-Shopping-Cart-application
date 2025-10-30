const express = require('express');
const router = express.Router(); // <-- This creates the router instance

// Import controllers
const { getProducts } = require('../controllers/productController');
const { getCart, addToCart, removeFromCart } = require('../controllers/cartController');
const { mockCheckout } = require('../controllers/checkoutController');

// --- Product Routes ---
router.get('/products', getProducts);

// --- Cart Routes ---
router.get('/cart', getCart);
router.post('/cart', addToCart);
router.delete('/cart/:id', removeFromCart); // :id is the CartItem's _id

// --- Checkout Route ---
router.post('/checkout', mockCheckout);

// This exports the router instance itself, not the whole module object.
module.exports = router;