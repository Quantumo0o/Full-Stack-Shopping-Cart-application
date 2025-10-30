const CartItem = require('../models/CartItem');

// --- Bonus Requirement: Mock User ID for Persistence ---
// This constant ensures the cart is unique to a single mock session.
const MOCK_USER_ID = 'mock-user-vibe-123'; 
// ------------------------------------------------------

/**
 * @desc    Get all cart items for the mock user (without population)
 * @route   GET /api/cart
 * @access  Public
 */
exports.getCart = async (req, res) => {
  try {
    // 1. Find cart items filtered by MOCK_USER_ID
    // CRITICAL FIX: Removed .populate('product') because product ID is now a simple String
    const cartItems = await CartItem.find({ userId: MOCK_USER_ID }); 

    // NOTE: The total calculation is handled on the frontend (App.jsx/Cart.jsx)
    // using the client-side products list for lookup, as the backend no longer 
    // has the product price details easily available without population.

    // Send the raw cart items back, let the client perform the lookup and total calculation
    res.json({ cartItems, total: '0.00' }); 
  } catch (error) {
    console.error('CART FETCH ERROR:', error);
    res.status(500).json({ message: 'Server Error retrieving cart items.' });
  }
};

/**
 * @desc    Add or update an item in the cart for the mock user
 * @route   POST /api/cart
 * @access  Public
 */
exports.addToCart = async (req, res) => {
  // productId is now a simple string (e.g., "3") from the external API
  const { productId, quantity } = req.body; 

  try {
    // We skip the Product.findById check, as products are managed externally now.
    // The focus is on ensuring the CartItem document is valid.

    // 1. Find existing cart item for THIS product AND THIS mock user
    let cartItem = await CartItem.findOne({ product: productId, userId: MOCK_USER_ID });

    if (cartItem) {
      // 2a. If item exists, update its quantity
      cartItem.quantity = Number(quantity);
      await cartItem.save();
    } else {
      // 2b. If item doesn't exist, create it, assigning the mock user ID
      cartItem = new CartItem({
        product: productId,
        quantity: Number(quantity),
        userId: MOCK_USER_ID, // <-- Persistence implementation
      });
      await cartItem.save();
    }

    // 3. Respond with the raw cart item (no population needed)
    res.status(201).json(cartItem);

  } catch (error) {
    console.error('ADD TO CART ERROR:', error);
    // --- Bonus Requirement: Detailed Error Handling ---
    if (error.name === 'ValidationError') {
        return res.status(400).json({ message: 'Validation failed: Quantity must be a positive number.' });
    }
    // Note: CastError is unlikely here since product is a String, but keep the try/catch.
    // ----------------------------------------------------
    res.status(500).json({ message: 'Server Error processing cart update.' });
  }
};

/**
 * @desc    Remove an item from the cart for the mock user
 * @route   DELETE /api/cart/:id
 * @access  Public
 */
exports.removeFromCart = async (req, res) => {
  try {
    const cartItemId = req.params.id;

    // 1. Ensure the item belongs to the MOCK_USER before deleting
    const cartItem = await CartItem.findOneAndDelete({ _id: cartItemId, userId: MOCK_USER_ID });

    if (!cartItem) {
      return res.status(404).json({ message: 'Cart item not found or unauthorized.' });
    }

    res.json({ message: 'Item removed from cart' });
  } catch (error) {
    console.error('REMOVE FROM CART ERROR:', error);
    if (error.name === 'CastError') {
        return res.status(400).json({ message: 'Invalid cart item ID format submitted.' });
    }
    res.status(500).json({ message: 'Server Error removing item.' });
  }
};