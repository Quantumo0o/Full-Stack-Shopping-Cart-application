const express = require('express');
const dotenv = require('dotenv');
// We are NOT using 'const cors = require('cors');' to avoid network issues
const path = require('path');
const connectDB = require('./config/db');
const apiRoutes = require('./routes/api');
const Product = require('./models/Product'); 

// ===============================================
// 1. Load Environment Variables
// ===============================================
dotenv.config({ path: path.resolve(__dirname, '.env') }); 

// Connect to database
connectDB();

// --- Seed Database Function ---
const seedProducts = async () => {
  try {
    const count = await Product.countDocuments();
    if (count > 0) {
      return;
    }
    const mockProducts = [
      { name: 'Vibe T-Shirt', price: 29.99, imageUrl: 'https://placehold.co/400x400/9333ea/white?text=Vibe+T-Shirt' },
      { name: 'Vibe Hoodie', price: 59.99, imageUrl: 'https://placehold.co/400x400/9333ea/white?text=Vibe+Hoodie' },
      { name: 'Vibe Cap', price: 19.99, imageUrl: 'https://placehold.co/400x400/9333ea/white?text=Vibe+Cap' },
      { name: 'Vibe Mug', price: 14.99, imageUrl: 'https://placehold.co/400x400/9333ea/white?text=Vibe+Mug' },
      { name: 'Vibe Sticker Pack', price: 9.99, imageUrl: 'https://placehold.co/400x400/9333ea/white?text=Vibe+Stickers' },
    ];
    await Product.insertMany(mockProducts);
    console.log('Database seeded with mock products');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};
seedProducts();
// --- End Seed ---

// Initialize Express app
const app = express();


// ==================================================
// Middleware
// ================== MANUAL CORS FIX (Must be EXACTLY this) ==================
app.use((req, res, next) => {
    // This explicitly tells the browser to allow ALL origins (*), 
    // which is the most reliable fix for your environment.
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET,POST,DELETE,PUT,OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    // Handle pre-flight requests (OPTIONS method)
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});
// ==============================================================================
app.use(express.json()); // Body parser for JSON

// Mount API routes

app.use('/api', apiRoutes);

// Define Port
const PORT = process.env.PORT || 5001; 

// Start the server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));