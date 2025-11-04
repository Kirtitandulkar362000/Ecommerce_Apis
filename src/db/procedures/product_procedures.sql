-- Product stored procedures

-- Create a new product
DELIMITER //
CREATE PROCEDURE sp_create_product(
  IN p_name VARCHAR(100),
  IN p_price DECIMAL(10, 2),
  IN p_description TEXT,
  IN p_stock INT,
  IN p_image VARCHAR(255)
)
BEGIN
  INSERT INTO products (name, price, description, stock, image)
  VALUES (p_name, p_price, p_description, p_stock, p_image);
  
  SELECT id, name, price, description, stock, image FROM products WHERE id = LAST_INSERT_ID();
END //
DELIMITER ;

-- Get all products with pagination
DELIMITER //
CREATE PROCEDURE sp_get_products(
  IN p_limit INT,
  IN p_offset INT,
  IN p_sort_by VARCHAR(50),
  IN p_sort_order VARCHAR(4)
)
BEGIN
  SET @query = CONCAT('SELECT id, name, price, description, stock, image FROM products ORDER BY ', p_sort_by, ' ', p_sort_order, ' LIMIT ', p_limit, ' OFFSET ', p_offset);
  
  PREPARE stmt FROM @query;
  EXECUTE stmt;
  DEALLOCATE PREPARE stmt;
  
  -- Get total count for pagination
  SELECT COUNT(*) as total FROM products;
END //
DELIMITER ;

-- Get product by id
DELIMITER //
CREATE PROCEDURE sp_get_product_by_id(
  IN p_id VARCHAR(36)
)
BEGIN
  SELECT id, name, price, description, stock, image FROM products WHERE id = p_id;
END //
DELIMITER ;

-- Update product
DELIMITER //
CREATE PROCEDURE sp_update_product(
  IN p_id VARCHAR(36),
  IN p_name VARCHAR(100),
  IN p_price DECIMAL(10, 2),
  IN p_description TEXT,
  IN p_stock INT,
  IN p_image VARCHAR(255)
)
BEGIN
  UPDATE products
  SET name = p_name,
      price = p_price,
      description = p_description,
      stock = p_stock,
      image = CASE WHEN p_image IS NOT NULL THEN p_image ELSE image END
  WHERE id = p_id;
  
  SELECT id, name, price, description, stock, image FROM products WHERE id = p_id;
END //
DELIMITER ;

-- Delete product
DELIMITER //
CREATE PROCEDURE sp_delete_product(
  IN p_id VARCHAR(36)
)
BEGIN
  DELETE FROM products WHERE id = p_id;
END //
DELIMITER ;