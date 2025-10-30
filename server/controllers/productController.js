const axios = require('axios'); // Need axios to fetch external data

/**
 * @desc    Get mock products from an external API (Fake Store API)
 * @route   GET /api/products
 * @access  Public
 */
exports.getProducts = async (req, res) => {
  try {
    // 1. Fetch the data from the external source
    const externalApiUrl = 'https://fakestoreapi.com/products?limit=5';
    const response = await axios.get(externalApiUrl);
    
    // 2. Map the external data to match the structure expected by the frontend
    //    We must ensure we provide _id, name, price, and imageUrl.
    const products = response.data.map(item => ({
        // Use the external 'id' as our internal '_id' (must be a string for React keys)
        _id: item.id.toString(), 
        name: item.title,
        price: item.price ? Number(item.price.toFixed(2)) : 0, // Ensure price is number and formatted
        imageUrl: item.image,
    }));

    // If the external API is down or returns no data, provide a fallback.
    if (!products || products.length === 0) {
        return res.json([
            { _id: 'fallback-1', name: 'Fallback T-Shirt', price: 19.99, imageUrl: 'https://via.placeholder.com/150/0000FF/FFFFFF?text=Fallback+Product' }
        ]);
    }

    res.json(products);
    
  } catch (error) {
    console.error('EXTERNAL API FETCH FAILED:', error);
    
    // 3. Implement robust error handling (Bonus requirement)
    res.status(503).json({ 
        message: 'Failed to fetch products from the external source. Please check the API status.',
        details: error.message 
    });
  }
};