import React, { useState } from 'react';

/**
 * Renders the shopping cart view.
 * @param {object} cartData - The raw cart data ({ cartItems, total }) from the API.
 * @param {array} productsList - The full list of products fetched from the API (for client-side lookup).
 * @param {function} onRemove - Function to remove an item entirely (Remove All).
 * @param {function} onRemoveOneUnit - Function to decrease item quantity by one (-1).
 * @param {function} onCheckout - Function to initiate the mock checkout.
 * @param {object} receipt - The mock receipt data after a successful checkout.
 * @param {function} setReceipt - Function to clear the receipt modal.
 */
function Cart({ cartData, productsList, onRemove, onRemoveOneUnit, onCheckout, receipt, setReceipt }) {
  const { cartItems } = cartData;

  // State for the checkout form (mock data)
  const [formData, setFormData] = useState({ name: '', email: '' });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // --- 1. ENHANCE AND RECALCULATE CART DATA ---
  const enhancedCartItems = cartItems
    .map(item => {
      // Look up product details from the client-side list (Fix for external IDs)
      const product = productsList.find(p => p._id === item.product); 
      
      if (!product) return null;

      return {
        ...item,
        productDetails: product,
        totalPrice: product.price * item.quantity,
      };
    })
    .filter(item => item !== null);

  const cartTotal = enhancedCartItems.reduce((sum, item) => sum + item.totalPrice, 0).toFixed(2);


  // --- Receipt Modal Component (Nested) ---
  const ReceiptModal = () => (
    <div style={modalOverlayStyle}>
      <div style={modalContentStyle}>
        <h3>✅ Checkout Successful!</h3>
        <p>Thank you for your mock purchase, **{formData.name}**!</p>
        <hr />
        <h4>Order Summary (ID: {receipt.receiptId.substring(0, 15)}...)</h4>
        <ul style={{ listStyleType: 'none', padding: 0 }}>
          {receipt.itemsCheckedOut.map((item, index) => (
            <li key={index} style={{ marginBottom: '5px', display: 'flex', justifyContent: 'space-between' }}>
              <span>{item.name} x {item.quantity}</span>
              <span>${(item.price * item.quantity).toFixed(2)}</span>
            </li>
          ))}
        </ul>
        <h4 style={{ color: 'var(--color-success)', display: 'flex', justifyContent: 'space-between', marginTop: '15px' }}>
            <span>Final Total:</span>
            <span>**${receipt.totalAmount}**</span>
        </h4>
        <p style={{ fontSize: 'small', color: '#666' }}>Processed at: {new Date(receipt.timestamp).toLocaleTimeString()}</p>
        <button onClick={() => setReceipt(null)} className="add-to-cart-btn" style={{ 
            marginTop: '15px', 
            backgroundColor: 'var(--color-primary)', 
        }}>
          Close
        </button>
      </div>
    </div>
  );

  // --- Main Cart Render ---
  return (
    // Uses .cart-container from App.css
    <div className="cart-container">
      {/* 1. Item List */}
      <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
        {enhancedCartItems.length === 0 ? (
          <p style={{ color: '#666', fontStyle: 'italic', textAlign: 'center' }}>Your cart is empty. Add items!</p>
        ) : (
          enhancedCartItems.map((item) => (
            // Uses .cart-item from App.css - set to display: flex
            <div key={item._id} className="cart-item">
              
              {/* === COLUMN 1 (Left): Item Details (Name and Unit Price/Qty) === */}
              <div className="cart-item-details" style={{ 
                  flex: '1', /* Allow this column to grow */
                  minWidth: '150px',
                  paddingRight: '10px' 
              }}>
                {/* Product Name */}
                <p style={{ margin: '0', fontSize: '0.9em', fontWeight: '500', lineHeight: '1.3' }}>
                    {item.productDetails.name}
                </p>
                {/* Base Price and Quantity */}
                <span style={{ fontWeight: '400', color: '#555', fontSize: '0.85em', display: 'block', marginTop: '3px' }}>
                    ${item.productDetails.price.toFixed(2)} x {item.quantity}
                </span>
              </div>
              
              {/* === COLUMN 2 (Right): Item Total and Controls (Fixed Width Group) === */}
              <div style={{ 
                  flex: 'none', /* Do not let this column shrink */
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px' 
              }}>
                  
                  {/* Total Item Price - CRITICAL FIX: Ensure no margin conflict */}
                  <p style={{ fontWeight: '700', whiteSpace: 'nowrap', color: '#333', fontSize: '1em', margin: 0 }}>
                      ${item.totalPrice.toFixed(2)}
                  </p>
                  
                  {/* Controls */}
                  <div style={{ display: 'flex', gap: '5px' }}>
                      <button 
                          onClick={() => onRemoveOneUnit(item.productDetails._id, item.quantity, item._id)} 
                          style={smallControlButtonStyle('minus')}
                      >
                          -1
                      </button>
                      <button 
                          onClick={() => onRemove(item._id)} 
                          style={smallControlButtonStyle('remove')}
                      >
                          Remove All
                      </button>
                  </div>
              </div>
            </div>
          ))
        )}
      </div>

      <hr style={{ margin: '15px 0', borderTop: '1px solid #eee' }} />

      {/* 2. Total */}
      <div className="cart-total-line">
        <span>Cart Total:</span>
        <span style={{ fontSize: '1.5em' }}>${cartTotal}</span>
      </div>

      <hr style={{ margin: '15px 0', borderTop: '1px solid #eee' }} />

      {/* 3. Checkout Form */}
      <h4>Mock Checkout</h4>
      <form onSubmit={onCheckout} className="checkout-form">
        <input
          type="text"
          name="name"
          placeholder="Name"
          value={formData.name}
          onChange={handleInputChange}
          required
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleInputChange}
          required
        />
        <button 
          type="submit" 
          disabled={enhancedCartItems.length === 0}
          className="proceed-to-checkout-btn"
        >
          {enhancedCartItems.length === 0 ? 'Cart Empty' : `Proceed to Checkout`}
        </button>
      </form>

      {/* 4. Receipt Modal */}
      {receipt && <ReceiptModal />}
    </div>
  );
}

export default Cart;


// --- Helper Styling for Small Controls (UX Fix) ---
const smallControlButtonStyle = (type) => ({
    border: 'none',
    borderRadius: '5px',
    padding: '5px 8px',
    cursor: 'pointer',
    fontSize: '0.75em',
    backgroundColor: type === 'minus' ? '#ff9800' : '#dc3545',
    color: 'white',
    fontWeight: 'bold',
    boxShadow: '0 1px 2px rgba(0,0,0,0.1)'
});

// Modal Styling (remains inline)
const modalOverlayStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
};

const modalContentStyle = {
    backgroundColor: 'white',
    padding: '30px',
    borderRadius: '12px',
    width: '400px',
    maxWidth: '90%',
    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
    color: '#333',
    textAlign: 'left',
};