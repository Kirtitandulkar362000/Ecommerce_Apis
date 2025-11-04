const pool = require('../config/db');

class BaseModel {
  /**
   * Execute a stored procedure
   * @param {string} procedure - The stored procedure name
   * @param {Array} params - The parameters for the stored procedure
   * @returns {Promise<Array>} - The result of the stored procedure
   */
  static async callProcedure(procedure, params = []) {
    try {
      const [result] = await pool.query(`CALL ${procedure}(${params.map(() => '?').join(',')})`, params);
      return result;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = BaseModel;