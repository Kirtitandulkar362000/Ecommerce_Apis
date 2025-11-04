const BaseModel = require('./BaseModel');

class UserModel extends BaseModel {
  /**
   * Create a new user
   * @param {Object} userData - User data (name, email, hashedPassword, role)
   * @returns {Promise<Object>} Created user
   */
  static async createUser(userData) {
    const { name, email, hashedPassword, role = 'USER' } = userData;
    const result = await this.callProcedure('sp_create_user', [name, email, hashedPassword, role]);
    return result[0][0];
  }

  /**
   * Get user by email
   * @param {string} email - User email
   * @returns {Promise<Object>} User data
   */
  static async getUserByEmail(email) {
    const result = await this.callProcedure('sp_get_user_by_email', [email]);
    return result[0][0];
  }

  /**
   * Get user by ID
   * @param {number} id - User ID
   * @returns {Promise<Object>} User data
   */
  static async getUserById(id) {
    const result = await this.callProcedure('sp_get_user_by_id', [id]);
    return result[0][0];
  }
}

module.exports = UserModel;