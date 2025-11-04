-- Cart stored procedures

-- Create a new cart for user
DELIMITER //
CREATE PROCEDURE sp_create_cart(
  IN p_user_id VARCHAR(36)
)
BEGIN
  -- Check if user already has a cart
  DECLARE existing_cart_id VARCHAR(36);
  
  SELECT id INTO existing_cart_id FROM carts WHERE user_id = p_user_id LIMIT 1;
  
  IF existing_cart_id IS NULL THEN
    INSERT INTO carts (user_id) VALUES (p_user_id);
    SELECT id FROM carts WHERE id = LAST_INSERT_ID();
  ELSE
    SELECT id FROM carts WHERE id = existing_cart_id;
  END IF;
END //
DELIMITER ;

-- Get cart by user id
DELIMITER //
CREATE PROCEDURE sp_get_cart_by_user_id(
  IN p_user_id VARCHAR(36)
)
BEGIN
  SELECT c.id as cart_id, c.user_id
  FROM carts c
  WHERE c.user_id = p_user_id
  LIMIT 1;
  
  SELECT ci.id, ci.product_id, p.name, p.price, ci.quantity, (p.price * ci.quantity) as total
  FROM cart_items ci
  JOIN products p ON ci.product_id = p.id
  JOIN carts c ON ci.cart_id = c.id
  WHERE c.user_id = p_user_id;
END //
DELIMITER ;

-- Add item to cart
DELIMITER //
CREATE PROCEDURE sp_add_to_cart(
  IN p_cart_id VARCHAR(36),
  IN p_product_id VARCHAR(36),
  IN p_quantity INT
)
BEGIN
  DECLARE product_stock INT;
  DECLARE existing_quantity INT DEFAULT 0;
  DECLARE item_exists INT DEFAULT 0;
  
  -- Check if product exists and has enough stock
  SELECT stock INTO product_stock FROM products WHERE id = p_product_id;
  
  IF product_stock IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Product not found';
  ELSEIF product_stock < p_quantity THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Not enough stock available';
  ELSE
    -- Check if item already exists in cart (compatible with ONLY_FULL_GROUP_BY)
    SELECT COUNT(*), IFNULL(MAX(quantity), 0)
    INTO item_exists, existing_quantity
    FROM cart_items
    WHERE cart_id = p_cart_id AND product_id = p_product_id;
    
    IF item_exists > 0 THEN
      -- Update existing item
      UPDATE cart_items 
      SET quantity = existing_quantity + p_quantity
      WHERE cart_id = p_cart_id AND product_id = p_product_id;
    ELSE
      -- Add new item
      INSERT INTO cart_items (cart_id, product_id, quantity)
      VALUES (p_cart_id, p_product_id, p_quantity);
    END IF;
    
    -- Return updated cart items
    SELECT ci.id, ci.product_id, p.name, p.price, ci.quantity, (p.price * ci.quantity) as total
    FROM cart_items ci
    JOIN products p ON ci.product_id = p.id
    WHERE ci.cart_id = p_cart_id;
  END IF;
END //
DELIMITER ;

-- Remove item from cart
DELIMITER //
CREATE PROCEDURE sp_remove_from_cart(
  IN p_cart_id VARCHAR(36),
  IN p_product_id VARCHAR(36)
)
BEGIN
  DELETE FROM cart_items 
  WHERE cart_id = p_cart_id AND product_id = p_product_id;
  
  -- Return remaining cart items
  SELECT ci.id, ci.product_id, p.name, p.price, ci.quantity, (p.price * ci.quantity) as total
  FROM cart_items ci
  JOIN products p ON ci.product_id = p.id
  WHERE ci.cart_id = p_cart_id;
END //
DELIMITER ;