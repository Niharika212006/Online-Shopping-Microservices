-- Sample seed data for testing the storefront and Postman APIs

USE productdb;
INSERT INTO products (name, description, category, price, quantity, image_url) VALUES
('Dell Inspiron Laptop', '15.6-inch FHD display, Intel Core i5 13th Gen, 16GB RAM, 512GB SSD. Great for coding and everyday college or office work.', 'Laptops', 55000, 10, '/images/laptop-dell.jpg'),
('HP Pavilion Laptop', 'Slim aluminum chassis, AMD Ryzen 5, 16GB RAM, 512GB NVMe SSD, backlit keyboard and fast charging.', 'Laptops', 60000, 15, '/images/laptop-hp.jpg'),
('Sony Wireless Headphones', 'Over-ear Bluetooth 5.2 headphones with active noise cancellation and up to 35 hours battery life.', 'Audio', 12999, 25, '/images/headphones.jpg'),
('Mechanical Keyboard', 'Compact 75% tactile mechanical keyboard with warm white backlight and detachable USB-C cable.', 'Accessories', 4499, 30, '/images/keyboard.jpg'),
('Fitness Smartwatch', 'AMOLED touchscreen watch with heart-rate tracking, SpO2 monitor, GPS and 7-day battery backup.', 'Wearables', 7999, 18, '/images/smartwatch.jpg'),
('Noise Cancelling Earbuds', 'True wireless earbuds with crisp vocals, low-latency mode and wireless charging case.', 'Audio', 3499, 40, '/images/earbuds.jpg'),
('USB-C Laptop Backpack', 'Water-resistant 22L commuter backpack with padded 16-inch laptop sleeve and built-in charging port.', 'Accessories', 2199, 22, '/images/backpack.jpg'),
('Ergonomic Wireless Mouse', 'Silent click optical mouse with adjustable DPI and dual Bluetooth + 2.4GHz receiver support.', 'Accessories', 1299, 35, '/images/mouse.jpg');

USE userdb;
INSERT INTO users (name, email, password, phone, address, role) VALUES
('Aarav Sharma', 'aarav.sharma@example.com', 'pass1234', '9876543210', '42 MG Road, Bengaluru, Karnataka', 'CUSTOMER'),
('Niharika Reddy', 'niharika@example.com', 'admin123', '9123456780', '18 Jubilee Hills, Hyderabad, Telangana', 'ADMIN');

-- Quick check queries
USE productdb; SELECT * FROM products;
USE userdb; SELECT id, name, email, role FROM users;
