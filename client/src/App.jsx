import React, { useState, useEffect, useCallback } from 'react';
import { getProducts, getCart, addToCart, removeFromCart, checkout } from './services/api';
import ProductList from './components/ProductList'; 
import Cart from './components/Cart';             
import './App.css'; 

function App() {
  // --- State Management ---
  const [products, setProducts] = useState([]);
  const [cartData, setCartData] = useState({ cartItems: [], total: '0.00' });
  const [error, setError] = useState(null);
  const [receipt, setReceipt] = useState(null); 
  
  // CRITICAL FIX: Global state to prevent rapid double-clicks (race condition)
  const [isProcessing, setIsProcessing] = useState(false); 

  // --- Utility Function for Detailed Error Extraction ---
  const extractErrorMessage = (err) => {
    return err.response && err.response.data && err.response.data.message
      ? err.response.data.message 
      : "A server error occurred. Check console for details.";
  };

  // --- Fetching Logic ---

  const fetchProducts = useCallback(async () => {
    try {
      const response = await getProducts();
      setProducts(response.data);
      setError(null); 
    } catch (err) {
      console.error('Error fetching products:', err);
      setError('Could not load products. Please check server status and configuration.');
    }
  }, []);

  const fetchCart = useCallback(async () => {
    try {
      const response = await getCart();
      setCartData(response.data);
    } catch (err) {
      console.error('Error fetching cart:', err);
    }
  }, []);
  
  // Initial data load on component mount
  useEffect(() => {
    fetchProducts();
    fetchCart();
  }, [fetchProducts, fetchCart]); 

  // --- Cart Actions ---

  const handleAddToCart = async (productId, currentQuantity) => {
    if (isProcessing) return; // Ignore simultaneous clicks
    setIsProcessing(true); // Disable buttons immediately

    try {
      const newQuantity = currentQuantity + 1; 
      await addToCart(productId, newQuantity);
      fetchCart();
    } catch (err) {
      console.error('Error adding to cart:', err);
      const errorMessage = extractErrorMessage(err);
      alert("Error adding item: " + errorMessage); 
    } finally {
      setIsProcessing(false); // Re-enable buttons
    }
  };

  const handleRemoveFromCart = async (cartItemId) => {
    if (isProcessing) return;
    setIsProcessing(true);

    try {
      await removeFromCart(cartItemId);
      fetchCart();
    } catch (err) {
      console.error('Error removing entire item:', err);
      // Ignore Not Found (404) errors that occur from double-clicking a DELETE request
      if (err.response && err.response.status !== 404) {
        const errorMessage = extractErrorMessage(err);
        alert("Error removing item: " + errorMessage); 
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRemoveOneUnit = async (productId, currentQuantity, cartItemId) => {
    if (isProcessing) return;
    setIsProcessing(true);

    try {
      if (currentQuantity <= 1) {
          await removeFromCart(cartItemId);
      } else {
          const newQuantity = currentQuantity - 1;
          await addToCart(productId, newQuantity);
      }
      fetchCart();
    } catch (err) {
      console.error('Error removing one unit:', err);
      if (err.response && err.response.status !== 404) {
        const errorMessage = extractErrorMessage(err);
        alert("Error updating quantity: " + errorMessage);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cartData.cartItems.length === 0) {
        alert("Your cart is empty!");
        return;
    }
    if (isProcessing) return;
    setIsProcessing(true);

    try {
        const response = await checkout();
        setReceipt(response.data); 
        setCartData({ cartItems: [], total: '0.00' }); 
        
    } catch (err) {
        console.error('Error during checkout:', err);
        const errorMessage = extractErrorMessage(err);
        alert("Checkout failed: " + errorMessage); 
    } finally {
        setIsProcessing(false);
    }
  };

  // --- Loading and Error Views ---

  if (error) {
    return (
      <div className="App" style={{ padding: '40px', textAlign: 'center' }}>
        <h1 style={{ color: '#dc3545' }}>⚠️ Vibe Commerce Error</h1>
        <p style={{ color: 'red', fontWeight: 'bold', maxWidth: '400px', margin: '20px auto' }}>{error}</p>
      </div>
    );
  }

  if (products.length === 0 && !error) {
     return <div className="App"><header><h1>🛍️ Vibe Commerce Shopping Cart</h1></header><p style={{textAlign: 'center'}}>Loading products...</p></div>;
  }

  // --- Main Render ---

  return (
    <div className="App">
      <header>
        <h1>🛍️ Vibe Commerce Shopping Cart</h1>
      </header>

      {/* Main Layout defined in App.css: .main-layout */}
      <main className="main-layout">
        {/* Product List (Left Side) */}
        <div className="products-section">
          <h2>Products</h2>
          <ProductList 
            products={products} 
            cartItems={cartData.cartItems}
            onAddToCart={handleAddToCart}
            isProcessing={isProcessing} // <--- PASS LOADING STATE
          />
        </div>

        {/* Cart View (Right Side) */}
        <div className="cart-section">
          <h2>Your Cart</h2>
          <Cart 
            cartData={cartData}
            productsList={products} 
            onRemove={handleRemoveFromCart}
            onRemoveOneUnit={handleRemoveOneUnit}
            onCheckout={handleCheckout}
            receipt={receipt}
            setReceipt={setReceipt}
            isProcessing={isProcessing} // <--- PASS LOADING STATE
          />
        </div>
      </main>
    </div>
  );
}

export default App;