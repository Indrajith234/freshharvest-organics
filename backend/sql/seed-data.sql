-- Sample products data
INSERT INTO products (name, description, price, image_url, category, unit, stock_quantity) VALUES
('Organic Apples', 'Fresh, crisp organic apples from local farms. Rich in fiber and vitamins.', 4.99, '/images/apples.jpg', 'fruits', 'kg', 50),
('Fresh Carrots', 'Sweet organic carrots, rich in beta-carotene and vitamins. Perfect for salads and cooking.', 3.49, '/images/carrots.jpg', 'vegetables', 'kg', 30),
('Organic Milk', 'Pure organic milk from grass-fed cows. Rich in calcium and protein.', 5.99, '/images/milk.jpg', 'dairy', 'L', 20),
('Brown Rice', 'Healthy organic brown rice. High in fiber and essential nutrients.', 8.99, '/images/rice.jpg', 'grains', 'kg', 40),
('Organic Eggs', 'Farm-fresh organic eggs from free-range chickens. Rich in protein and omega-3.', 6.99, '/images/eggs.jpg', 'dairy', 'dozen', 25),
('Spinach Leaves', 'Fresh organic spinach leaves. Packed with iron and vitamins.', 2.99, '/images/spinach.jpg', 'vegetables', 'bunch', 35),
('Bananas', 'Sweet organic bananas. Great source of potassium and natural energy.', 1.99, '/images/bananas.jpg', 'fruits', 'kg', 60),
('Whole Wheat Bread', 'Freshly baked organic whole wheat bread. High in fiber and nutrients.', 3.99, '/images/bread.jpg', 'grains', 'loaf', 15),
('Greek Yogurt', 'Creamy organic Greek yogurt. High in protein and probiotics.', 4.49, '/images/yogurt.jpg', 'dairy', 'kg', 20),
('Tomatoes', 'Juicy organic tomatoes. Perfect for salads, sauces, and cooking.', 2.49, '/images/tomatoes.jpg', 'vegetables', 'kg', 45)
ON CONFLICT DO NOTHING;

-- Sample orders data
INSERT INTO orders (user_id, total_amount, status, shipping_address) 
SELECT 
    2, -- Using the customer user ID
    28.45,
    'delivered',
    '123 Green Street, Organic City, OC 12345'
WHERE EXISTS (SELECT 1 FROM users WHERE id = 2);

-- Sample order items
INSERT INTO order_items (order_id, product_id, quantity, price)
SELECT 
    1, -- Assuming order ID 1 exists
    id,
    2,
    price
FROM products 
WHERE name = 'Organic Apples'
UNION ALL
SELECT 
    1,
    id,
    1,
    price
FROM products 
WHERE name = 'Fresh Carrots'
UNION ALL
SELECT 
    1,
    id,
    1,
    price
FROM products 
WHERE name = 'Organic Milk';