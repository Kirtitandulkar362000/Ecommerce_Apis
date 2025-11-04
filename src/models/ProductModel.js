const BaseModel = require('./BaseModel');

class ProductModel extends BaseModel {
  /**
   * Get all products with pagination
   * @param {number} limit - Number of products per page
   * @param {number} offset - Offset for pagination
   * @param {string} sortBy - Column to sort by (default: 'id')
   * @param {string} sortOrder - Sort order ASC or DESC (default: 'ASC')
   * @returns {Promise<Array>} - Products and total count
   */
  static async getProducts(limit = 10, offset = 0, sortBy = 'id', sortOrder = 'ASC') {
    const result = await this.callProcedure('sp_get_products', [limit, offset, sortBy, sortOrder]);
    return {
      products: result[0],
      totalCount: result[1][0].total
    };
  }

  /**
   * Get a product by ID
   * @param {number} id - Product ID
   * @returns {Promise<Object>} - Product details
   */
  static async getProductById(id) {
    const result = await this.callProcedure('sp_get_product_by_id', [id]);
    return result[0][0];
  }

  /**
   * Create a new product
   * @param {Object} productData - Product data
   * @returns {Promise<Object>} - Created product
   */
  static async createProduct(productData) {
    const { name, price, description, stock, image } = productData;
    console.log(productData,"product")
    const result = await this.callProcedure('sp_create_product', [
      name,
      price,
      description,
      stock,
      image
    ]);
    return result[0][0];
  }

  /**
   * Update a product
   * @param {number} id - Product ID
   * @param {Object} productData - Product data to update
   * @returns {Promise<Object>} - Updated product
   */
  static async updateProduct(id, productData) {
    const { name, price, description, stock, image } = productData;
    const result = await this.callProcedure('sp_update_product', [
      id,
      name,
      price,
      description,
      stock,
      image
    ]);
    return result[0][0];
  }

  /**
   * Delete a product
   * @param {number} id - Product ID
   * @returns {Promise<Object>} - Deleted product
   */
  static async deleteProduct(id) {
    const result = await this.callProcedure('sp_delete_product', [id]);
    return result[0][0];
  }
}

module.exports = ProductModel;