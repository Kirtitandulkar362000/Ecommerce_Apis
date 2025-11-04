-- Order stored procedures

-- Create order from cart (atomic transaction)
DELIMITER //
CREATE PROCEDURE sp_create_order(
  IN p_user_id VARCHAR(36),
  IN p_cart_id VARCHAR(36)
)
BEGIN
  DECLARE new_order_id VARCHAR(36);
  DECLARE exit_handler BOOLEAN DEFAULT FALSE;
  
  -- Declare handler for SQL exceptions
  DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
  BEGIN
    SET exit_handler = TRUE;
    ROLLBACK;
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error creating order. Transaction rolled back.';
  END;
  
  START TRANSACTION;
  
  -- Create new order
  INSERT INTO orders (user_id, status) VALUES (p_user_id, 'PENDING_PAYMENT');
  SET new_order_id = LAST_INSERT_ID();
  
  -- Move items from cart to order and create reserved stock
  INSERT INTO order_items (order_id, product_id, quantity, price)
  SELECT new_order_id, ci.product_id, ci.quantity, p.price
  FROM cart_items ci
  JOIN products p ON ci.product_id = p.id
  WHERE ci.cart_id = p_cart_id;
  
  -- Reserve stock for each product in the order
  INSERT INTO reserved_stock (product_id, order_id, quantity)
  SELECT product_id, new_order_id, quantity
  FROM order_items
  WHERE order_id = new_order_id;
  
  -- Move stock from available to reserved (but don't decrement yet)
  UPDATE products p
  JOIN order_items oi ON p.id = oi.product_id
  SET p.stock = p.stock - oi.quantity
  WHERE oi.order_id = new_order_id;
  
  -- Check if any product now has negative stock (not enough inventory)
  IF EXISTS (SELECT 1 FROM products WHERE stock < 0) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Not enough stock available for one or more products';
  END IF;
  
  -- Clear the cart
  DELETE FROM cart_items WHERE cart_id = p_cart_id;
  
  IF exit_handler THEN
    ROLLBACK;
  ELSE
    COMMIT;
    
    -- Return the created order with items
    SELECT o.id, o.user_id, o.status, o.created_at
    FROM orders o
    WHERE o.id = new_order_id;
    
    SELECT oi.product_id, p.name, oi.quantity, oi.price, (oi.quantity * oi.price) as total
    FROM order_items oi
    JOIN products p ON oi.product_id = p.id
    WHERE oi.order_id = new_order_id;
  END IF;
END //
DELIMITER ;

-- Process payment for order
DELIMITER //
CREATE PROCEDURE sp_process_payment(
  IN p_order_id VARCHAR(36),
  IN p_transaction_id VARCHAR(100),
  IN p_amount DECIMAL(10, 2)
)
BEGIN
  DECLARE payment_status VARCHAR(10);
  DECLARE exit_handler BOOLEAN DEFAULT FALSE;
  
  -- Declare handler for SQL exceptions
  DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
  BEGIN
    SET exit_handler = TRUE;
    ROLLBACK;
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error processing payment. Transaction rolled back.';
  END;
  
  -- Simulate payment processing
  -- In a real system, this would integrate with a payment gateway
  IF p_amount > 0 AND p_transaction_id IS NOT NULL THEN
    SET payment_status = 'SUCCESS';
  ELSE
    SET payment_status = 'FAILED';
  END IF;
  
  START TRANSACTION;
  
  -- Record the payment
  INSERT INTO payments (order_id, transaction_id, amount, status)
  VALUES (p_order_id, p_transaction_id, p_amount, payment_status);
  
  IF payment_status = 'SUCCESS' THEN
    -- Update order status to PAID
    UPDATE orders SET status = 'PAID' WHERE id = p_order_id;
    
    -- No need to modify reserved stock at this point
    -- It will be cleared when order is shipped
  ELSE
    -- If payment failed, return reserved stock to available stock
    UPDATE products p
    JOIN reserved_stock rs ON p.id = rs.product_id
    SET p.stock = p.stock + rs.quantity
    WHERE rs.order_id = p_order_id;
    
    -- Delete reserved stock entries
    DELETE FROM reserved_stock WHERE order_id = p_order_id;
    
    -- Update order status to CANCELLED
    UPDATE orders SET status = 'CANCELLED' WHERE id = p_order_id;
  END IF;
  
  IF exit_handler THEN
    ROLLBACK;
  ELSE
    COMMIT;
    
    -- Return payment result
    SELECT p.id, p.order_id, p.transaction_id, p.amount, p.status, o.status as order_status
    FROM payments p
    JOIN orders o ON p.order_id = o.id
    WHERE p.order_id = p_order_id
    ORDER BY p.created_at DESC
    LIMIT 1;
  END IF;
END //
DELIMITER ;

-- Update order status
DELIMITER //
CREATE PROCEDURE sp_update_order_status(
  IN p_order_id VARCHAR(36),
  IN p_status VARCHAR(20)
)
BEGIN
  DECLARE current_status VARCHAR(20);
  DECLARE exit_handler BOOLEAN DEFAULT FALSE;
  
  -- Declare handler for SQL exceptions
  DECLARE CONTINUE HANDLER FOR SQLEXCEPTION
  BEGIN
    SET exit_handler = TRUE;
    ROLLBACK;
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error updating order status. Transaction rolled back.';
  END;
  
  -- Get current status
  SELECT status INTO current_status FROM orders WHERE id = p_order_id;
  
  IF current_status IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Order not found';
  END IF;
  
  START TRANSACTION;
  
  -- Handle status transitions
  CASE p_status
    WHEN 'SHIPPED' THEN
      -- When shipping, clear reserved stock (it's now officially out of inventory)
      DELETE FROM reserved_stock WHERE order_id = p_order_id;
      
    WHEN 'CANCELLED' THEN
      IF current_status = 'PENDING_PAYMENT' OR current_status = 'PAID' THEN
        -- Return reserved stock to available stock
        UPDATE products p
        JOIN reserved_stock rs ON p.id = rs.product_id
        SET p.stock = p.stock + rs.quantity
        WHERE rs.order_id = p_order_id;
        
        -- Delete reserved stock entries
        DELETE FROM reserved_stock WHERE order_id = p_order_id;
      END IF;
      
    WHEN 'DELIVERED' THEN
      -- Ensure order was shipped before marking as delivered
      IF current_status != 'SHIPPED' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Order must be shipped before delivery';
      END IF;
  END CASE;
  
  -- Update order status
  UPDATE orders SET status = p_status WHERE id = p_order_id;
  
  IF exit_handler THEN
    ROLLBACK;
  ELSE
    COMMIT;
    
    -- Return updated order
    SELECT id, user_id, status, created_at, updated_at
    FROM orders
    WHERE id = p_order_id;
  END IF;
END //
DELIMITER ;

-- Get orders by user with pagination
DELIMITER //
CREATE PROCEDURE sp_get_user_orders(
  IN p_user_id VARCHAR(36),
  IN p_limit INT,
  IN p_offset INT
)
BEGIN
  -- Get orders
  SELECT o.id, o.status, o.created_at, o.updated_at,
         (SELECT SUM(oi.quantity * oi.price) FROM order_items oi WHERE oi.order_id = o.id) as total_amount
  FROM orders o
  WHERE o.user_id = p_user_id
  ORDER BY o.created_at DESC
  LIMIT p_limit OFFSET p_offset;
  
  -- Get total count for pagination
  SELECT COUNT(*) as total FROM orders WHERE user_id = p_user_id;
END //
DELIMITER ;

-- Get order details by id
DELIMITER //
CREATE PROCEDURE sp_get_order_by_id(
  IN p_order_id VARCHAR(36),
  IN p_user_id VARCHAR(36)
)
BEGIN
  -- Get order details
  SELECT o.id, o.user_id, o.status, o.created_at, o.updated_at
  FROM orders o
  WHERE o.id = p_order_id AND (o.user_id = p_user_id OR p_user_id IS NULL);
  
  -- Get order items
  SELECT oi.id, oi.product_id, p.name, oi.quantity, oi.price, (oi.quantity * oi.price) as total
  FROM order_items oi
  JOIN products p ON oi.product_id = p.id
  WHERE oi.order_id = p_order_id;
  
  -- Get payment information
  SELECT id, transaction_id, amount, status, created_at
  FROM payments
  WHERE order_id = p_order_id
  ORDER BY created_at DESC
  LIMIT 1;
END //
DELIMITER ;

-- Get all orders (admin only) with filtering and pagination
DELIMITER //
CREATE PROCEDURE sp_get_all_orders(
  IN p_status VARCHAR(20),
  IN p_limit INT,
  IN p_offset INT
)
BEGIN
  SET @query = 'SELECT o.id, o.user_id, u.name as user_name, o.status, o.created_at, o.updated_at,
                (SELECT SUM(oi.quantity * oi.price) FROM order_items oi WHERE oi.order_id = o.id) as total_amount
                FROM orders o
                JOIN users u ON o.user_id = u.id';
  
  IF p_status IS NOT NULL THEN
    SET @query = CONCAT(@query, ' WHERE o.status = "', p_status, '"');
  END IF;
  
  SET @query = CONCAT(@query, ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?');
  
  PREPARE stmt FROM @query;
  EXECUTE stmt USING p_limit, p_offset;
  DEALLOCATE PREPARE stmt;
  
  -- Get total count for pagination
  SET @count_query = 'SELECT COUNT(*) as total FROM orders o';
  
  IF p_status IS NOT NULL THEN
    SET @count_query = CONCAT(@count_query, ' WHERE o.status = "', p_status, '"');
  END IF;
  
  PREPARE stmt FROM @count_query;
  EXECUTE stmt;
  DEALLOCATE PREPARE stmt;
END //
DELIMITER ;