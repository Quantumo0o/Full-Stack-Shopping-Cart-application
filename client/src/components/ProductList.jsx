import React from 'react';

/**
 * Renders the list of products with 'Add to Cart' functionality.
 * @param {array} products - The full list of products fetched from the API.
 * @param {array} cartItems - Raw cart items from the server.
 * @param {function} onAddToCart - Function to handle adding items to the cart.
 * @param {boolean} isProcessing - State to disable buttons during async operations.
 */
function ProductList({ products, cartItems, onAddToCart, isProcessing }) {
  if (products.length === 0) {
    return <p>No products found in the catalog.</p>;
  }

  /**
   * Helper function to find the current quantity of a product in the cart.
   */
  const getCartQuantity = (productId) => {
    // Looks up the raw string ID
    const item = cartItems.find(item => item.product === productId);
    return item ? item.quantity : 0;
  };

  return (
    // Uses .product-list-grid class for responsive grid layout
    <div className="product-list-grid">
      {products.map((product) => {
        // Get current cart quantity for this specific product
        const currentQty = getCartQuantity(product._id);
        
        return (
          // Uses .product-card class for modern styling
          <div key={product._id} className="product-card"> 
            
            {/* Product Image and Details */}
            <img src={product.imageUrl} alt={product.name} />
            
            <h3>{product.name}</h3>
            
            <p className="product-price">${product.price.toFixed(2)}</p>
            
            {/* UI/UX FEEDBACK: Shows current quantity instantly */}
            {currentQty > 0 && (
              <p className="in-cart-badge">In Cart: {currentQty}</p> 
            )}
            
            {/* Add to Cart Button */}
            <button 
              onClick={() => onAddToCart(product._id, currentQty)}
              className="add-to-cart-btn"
              disabled={isProcessing} // <--- CRITICAL: Button is disabled when true
            >
              {isProcessing ? 'Adding...' : 'Add to Cart'}
            </button>
          </div>
        );
      })}
    </div>
  );
}

export default ProductList;