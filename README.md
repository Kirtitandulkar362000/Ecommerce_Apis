# Advanced E-Commerce API

A robust e-commerce API with asynchronous processing and stock management, built with Node.js, Express, and MySQL.

## Features

- **User Authentication**: JWT-based authentication with role-based access control
- **Product Management**: CRUD operations for products with validation
- **Cart Operations**: Add, view, and remove items from cart with stock validation
- **Order Processing**: Atomic transactions for order creation and payment processing
- **Stock Management**: Automatic stock reservation and release during the order lifecycle

## Core Concepts

- **Transactional Integrity**: All critical operations use database transactions to ensure data consistency
- **Role-Based Authorization**: Different access levels for regular users and administrators
- **Asynchronous Processing**: Order status transitions with proper stock management
- **Error Handling**: Centralized error handling with meaningful responses

## System Workflow

1. User registers/logs in and receives a JWT token
2. User browses products and adds items to cart
3. User creates an order from cart items (stock is reserved)
4. User processes payment for the order
5. Admin can update order status (PAID → SHIPPED → DELIVERED)
6. If payment fails or order is cancelled, reserved stock is returned to available stock

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create a new user account
- `POST /api/auth/login` - Login with email and password
- `GET /api/auth/profile` - Get user profile (protected)

### Products
- `GET /api/products` - Get all products with pagination
- `GET /api/products/:id` - Get a single product by ID
- `POST /api/products` - Create a new product (admin only)
- `PUT /api/products/:id` - Update a product (admin only)
- `DELETE /api/products/:id` - Delete a product (admin only)

### Cart
- `GET /api/cart` - View the contents of the user's cart
- `POST /api/cart` - Add an item to the cart
- `DELETE /api/cart/:productId` - Remove an item from the cart

### Orders
- `POST /api/orders` - Create a new order from cart
- `GET /api/orders` - Get all orders for the current user
- `GET /api/orders/:id` - Get details for a single order
- `POST /api/orders/:id/pay` - Process payment for an order
- `PUT /api/orders/:id/status` - Update order status (admin only)
- `GET /api/orders/admin` - Get all orders (admin only)

## Setup Instructions

1. Clone the repository
2. Install dependencies:
   ```
   npm install
   ```
3. Create a `.env` file with the following variables:
   ```
   NODE_ENV=development
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=ecommerce_db
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRES_IN=30d
   ```
4. Set up the database:
   ```
   mysql -u root -p < src/db/schema.sql
   ```
5. Import stored procedures:
   ```
   mysql -u root -p ecommerce_db < src/db/procedures/user_procedures.sql
   mysql -u root -p ecommerce_db < src/db/procedures/product_procedures.sql
   mysql -u root -p ecommerce_db < src/db/procedures/cart_procedures.sql
   mysql -u root -p ecommerce_db < src/db/procedures/order_procedures.sql
   ```
6. Start the server:
   ```
   npm start
   ```

## Testing

Import the included Postman collection to test all API endpoints.

## Technical Details

- **Framework**: Node.js with Express
- **Database**: MySQL with stored procedures for complex operations
- **Authentication**: JWT-based with bcrypt for password hashing
- **Validation**: Joi for request validation
- **Error Handling**: Centralized error handling middleware

## License

MIT