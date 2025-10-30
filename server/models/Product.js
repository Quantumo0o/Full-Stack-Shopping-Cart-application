const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  imageUrl: { // Optional, but good for UI
    type: String,
    default: 'https://via.placeholder.com/150'
  }
});

module.exports = mongoose.model('Product', ProductSchema);