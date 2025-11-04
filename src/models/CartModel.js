const BaseModel = require('./BaseModel');

class CartModel extends BaseModel {
  /**
   * Get cart by user ID
   * @param {number} userId - User ID
   * @returns {Promise<Object>} Cart data with items
   */
  static async getCartByUserId(userId) {
    const result = await this.callProcedure('sp_get_cart_by_user_id', [userId]);
    const cart = result[0][0] || null;
    const cartItems = result[1] || [];
    const total = cartItems.reduce((sum, item) => sum + parseFloat(item.total), 0);
    
    return { cart, items: cartItems, total };
  }

  /**
   * Create cart for user
   * @param {number} userId - User ID
   * @returns {Promise<Object>} Created cart
   */
  static async createCart(userId) {
    const result = await this.callProcedure('sp_create_cart', [userId]);
    return result[0][0];
  }

  /**
   * Add item to cart
   * @param {number} cartId - Cart ID
   * @param {number} productId - Product ID
   * @param {number} quantity - Quantity
   * @returns {Promise<Array>} Updated cart items
   */
  static async addToCart(cartId, productId, quantity) {
    const result = await this.callProcedure('sp_add_to_cart', [cartId, productId, quantity]);
    return result[0];
  }

  /**
   * Remove item from cart
   * @param {string} cartId - Cart ID
   * @param {string} productId - Product ID
   * @returns {Promise<Array>} Updated cart items
   */
  static async removeFromCart(cartId, productId) {
    const result = await this.callProcedure('sp_remove_from_cart', [cartId, productId]);
    return result[0];
  }
}

module.exports = CartModel;