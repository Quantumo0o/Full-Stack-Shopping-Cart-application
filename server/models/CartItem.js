const mongoose = require('mongoose');

const CartItemSchema = new mongoose.Schema({
  product: {
    // CRITICAL FIX: The type MUST be String (or Number) because the IDs 
    // are sourced from the external Fake Store API (e.g., "1", "2").
    // We MUST remove 'ref: "Product"' as Mongoose cannot populate non-ObjectId IDs.
    type: String, 
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1, // Validation for the Detailed Error Handling Bonus
    default: 1,
  },
  userId: {
    // Bonus Requirement: Mock User Persistence
    type: String,
    required: true,
    default: 'mock-user-vibe-123',
  },
});

module.exports = mongoose.model('CartItem', CartItemSchema);