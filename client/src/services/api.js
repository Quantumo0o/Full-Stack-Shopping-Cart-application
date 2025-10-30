import axios from 'axios';

// Define the base URL for your backend API
const API_BASE_URL = '/api';

// Create an axios instance with the base URL

const api = axios.create({
  baseURL: API_BASE_URL,
});

/**
 * Fetches all products from the server.
 * Corresponds to: GET /api/products
 */
export const getProducts = () => api.get('/products');

/**
 * Fetches all items in the cart and the total.
 * Corresponds to: GET /api/cart
 */
export const getCart = () => api.get('/cart');

/**
 * Adds or updates an item in the cart.
 * Corresponds to: POST /api/cart
 * @param {string} productId - The ID of the product to add
 * @param {number} quantity - The quantity to add/set
 */
export const addToCart = (productId, quantity) => {
  return api.post('/cart', { productId, quantity });
};

/**
 * Removes an item from the cart.
 * Corresponds to: DELETE /api/cart/:id
 * @param {string} cartItemId - The _id of the cart item (not the product)
 */
export const removeFromCart = (cartItemId) => {
  return api.delete(`/cart/${cartItemId}`);
};

/**
 * Processes a mock checkout and clears the cart.
 * Corresponds to: POST /api/checkout
 */
export const checkout = () => api.post('/checkout');

// Export the api instance if you need it directly
export default api;