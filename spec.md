# TrendyWear

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Buyer and Seller roles with separate login/signup flows
- Seller dashboard: upload products with images, set price, description, category, stock
- Buyer homepage: browse products, search, filter by category
- Product detail page with faster delivery option (standard vs express)
- Shopping cart and checkout with Stripe payment
- Order management for both buyers (order history) and sellers (manage orders)
- Order status tracking (pending, confirmed, shipped, delivered)
- Seller profile with their listed products
- Sample product seed data

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Use `authorization` component for role-based access (buyer/seller roles)
2. Use `blob-storage` for product image uploads
3. Use `stripe` for payment processing
4. Backend entities: User (role: buyer/seller), Product (title, description, price, category, images, stock, sellerId), Order (buyerId, items, total, deliveryType, status)
5. Backend APIs: CRUD for products, place order, get orders by buyer/seller, update order status
6. Frontend pages: Home/Browse, Product Detail, Cart, Checkout, Seller Dashboard (upload product, manage listings, orders), Buyer Dashboard (order history), Auth pages
