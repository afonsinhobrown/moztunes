-- Fix ID types to match catalog data (string IDs instead of UUID)
-- This is for testing purposes only

-- First, drop foreign key constraints
ALTER TABLE order_items DROP CONSTRAINT IF EXISTS order_items_order_id_fkey;
ALTER TABLE purchases DROP CONSTRAINT IF EXISTS purchases_order_id_fkey;
ALTER TABLE purchases DROP CONSTRAINT IF EXISTS purchases_user_id_fkey;
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_user_id_fkey;

-- Change item_id columns to VARCHAR
ALTER TABLE order_items ALTER COLUMN item_id TYPE VARCHAR(255);
ALTER TABLE purchases ALTER COLUMN item_id TYPE VARCHAR(255);

-- Also need to fix user_id since auth returns string ID "1"
ALTER TABLE orders ALTER COLUMN user_id TYPE VARCHAR(255);
ALTER TABLE purchases ALTER COLUMN user_id TYPE VARCHAR(255);

-- Update users table id to VARCHAR as well
ALTER TABLE users ALTER COLUMN id TYPE VARCHAR(255);

-- Re-add foreign key constraints (now with matching types)
ALTER TABLE orders ADD CONSTRAINT orders_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE order_items ADD CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE;
ALTER TABLE purchases ADD CONSTRAINT purchases_order_id_fkey FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE;
ALTER TABLE purchases ADD CONSTRAINT purchases_user_id_fkey FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- Re-add any necessary indexes
CREATE INDEX IF NOT EXISTS idx_order_items_item_id ON order_items(item_id);
CREATE INDEX IF NOT EXISTS idx_purchases_item_id ON purchases(item_id);