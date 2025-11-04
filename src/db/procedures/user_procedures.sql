-- User stored procedures

-- Create a new user
DELIMITER //
CREATE PROCEDURE sp_create_user(
  IN p_name VARCHAR(50),
  IN p_email VARCHAR(100),
  IN p_password VARCHAR(255),
  IN p_role VARCHAR(10)
)
BEGIN
  INSERT INTO users (name, email, password, role)
  VALUES (p_name, p_email, p_password, p_role);
  
  SELECT id, name, email, role FROM users WHERE id = LAST_INSERT_ID();
END //
DELIMITER ;

-- Get user by email
DELIMITER //
CREATE PROCEDURE sp_get_user_by_email(
  IN p_email VARCHAR(100)
)
BEGIN
  SELECT id, name, email, password, role FROM users WHERE email = p_email;
END //
DELIMITER ;

-- Get user by id
DELIMITER //
CREATE PROCEDURE sp_get_user_by_id(
  IN p_id VARCHAR(36)
)
BEGIN
  SELECT id, name, email, role FROM users WHERE id = p_id;
END //
DELIMITER ;