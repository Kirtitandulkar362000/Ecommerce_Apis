const BaseModel = require('./BaseModel');

class OrderModel extends BaseModel {
  /**
   * Create a new order
   * @param {number} userId - User ID
   * @param {Object} orderData - Order data
   * @returns {Promise<Object>} Created order
   */
  static async createOrder(userId, orderData) {
    const { shippingAddress, paymentMethod } = orderData;
    const result = await this.callProcedure('sp_create_order', [userId, shippingAddress, paymentMethod]);
    return result[0][0];
  }

  /**
   * Get orders by user ID
   * @param {number} userId - User ID
   * @returns {Promise<Array>} User orders
   */
  static async getOrdersByUserId(userId) {
    const result = await this.callProcedure('sp_get_orders_by_user_id', [userId]);
    return result[0];
  }

  /**
   * Get order by ID
   * @param {number} orderId - Order ID
   * @returns {Promise<Object>} Order with items
   */
  static async getOrderById(orderId) {
    const result = await this.callProcedure('sp_get_order_by_id', [orderId]);
    const order = result[0][0];
    const orderItems = result[1] || [];
    return { order, items: orderItems };
  }

  /**
   * Process payment for order
   * @param {number} orderId - Order ID
   * @param {string} transactionId - Payment transaction ID
   * @returns {Promise<Object>} Updated order
   */
  static async processPayment(orderId, transactionId) {
    const result = await this.callProcedure('sp_process_payment', [orderId, transactionId]);
    return result[0][0];
  }

  /**
   * Update order status
   * @param {number} orderId - Order ID
   * @param {string} status - New status
   * @returns {Promise<Object>} Updated order
   */
  static async updateOrderStatus(orderId, status) {
    const result = await this.callProcedure('sp_update_order_status', [orderId, status]);
    return result[0][0];
  }

  /**
   * Get all orders (admin)
   * @returns {Promise<Array>} All orders
   */
  static async getAllOrders() {
    const result = await this.callProcedure('sp_get_all_orders', []);
    return result[0];
  }
}

module.exports = OrderModel;