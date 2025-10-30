const CartItem = require('../models/CartItem');

/**
 * @desc    Mock checkout process
 * @route   POST /api/checkout
 * @access  Public
 */
exports.mockCheckout = async (req, res) => {
  try {
    // 1. Get all cart items and safely populate 'product' details
    const cartItems = await CartItem.find({}).populate('product');

    if (cartItems.length === 0) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    let total = 0;
    const itemsCheckedOut = [];

    // Loop through items and calculate total safely
    cartItems.forEach(item => {
        // === CRITICAL SAFETY CHECK ===
        // Ensure the product object exists AND price/quantity are valid numbers
        const product = item.product;
        if (
            product && 
            product.name && // Must have a name
            typeof product.price === 'number' && 
            typeof item.quantity === 'number' && 
            item.quantity > 0
        ) {
            const itemPrice = product.price * item.quantity;
            total += itemPrice;

            itemsCheckedOut.push({
                name: product.name,
                quantity: item.quantity,
                price: product.price
            });
        } else {
             // Optional: Log any invalid item to the server console for debugging
             console.warn(`Skipping invalid cart item: ${item._id}`);
        }
        // ============================
    });

    // Check if the cart became empty due to invalid items
    if (itemsCheckedOut.length === 0) {
        return res.status(400).json({ message: 'Cart contains items, but none are valid for checkout.' });
    }

    // 2. Create a mock receipt
    const mockReceipt = {
      receiptId: `MOCK-${Date.now()}`,
      itemsCheckedOut: itemsCheckedOut,
      totalAmount: total.toFixed(2),
      timestamp: new Date().toISOString(),
    };

    // 3. Clear the cart from the database
    // Note: This must happen BEFORE sending the response, as intended for checkout.
    await CartItem.deleteMany({});

    // 4. Send the mock receipt (HTTP 200 OK)
    res.json(mockReceipt);

  } catch (error) {
    console.error('FINAL SERVER CHECKOUT ERROR:', error);
    // Send a 500 response if anything unexpected happened during the database operation
    res.status(500).json({ message: 'Internal Server Error during checkout. Check server logs.' });
  }
};