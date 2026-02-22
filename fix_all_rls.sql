-- ============================================================
-- FIX ALL RLS POLICIES FOR KIKI'S PLACE
-- Run this entire script in Supabase SQL Editor
-- Project: SQL Editor → New Query → Paste → Run (F5)
-- ============================================================

-- =====================
-- USERS TABLE
-- =====================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read of users" ON users;
CREATE POLICY "Allow public read of users"
ON users FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public insert of users" ON users;
CREATE POLICY "Allow public insert of users"
ON users FOR INSERT WITH CHECK (true);

-- =====================
-- MENU CATEGORIES TABLE
-- =====================
ALTER TABLE menu_categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read of menu_categories" ON menu_categories;
CREATE POLICY "Allow public read of menu_categories"
ON menu_categories FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow authenticated insert of menu_categories" ON menu_categories;
CREATE POLICY "Allow authenticated insert of menu_categories"
ON menu_categories FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated update of menu_categories" ON menu_categories;
CREATE POLICY "Allow authenticated update of menu_categories"
ON menu_categories FOR UPDATE TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated delete of menu_categories" ON menu_categories;
CREATE POLICY "Allow authenticated delete of menu_categories"
ON menu_categories FOR DELETE TO authenticated USING (true);

-- =====================
-- MENU ITEMS TABLE
-- =====================
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read of menu_items" ON menu_items;
CREATE POLICY "Allow public read of menu_items"
ON menu_items FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow authenticated insert of menu_items" ON menu_items;
CREATE POLICY "Allow authenticated insert of menu_items"
ON menu_items FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated update of menu_items" ON menu_items;
CREATE POLICY "Allow authenticated update of menu_items"
ON menu_items FOR UPDATE TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated delete of menu_items" ON menu_items;
CREATE POLICY "Allow authenticated delete of menu_items"
ON menu_items FOR DELETE TO authenticated USING (true);

-- =====================
-- ORDERS TABLE
-- =====================
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public insert of orders" ON orders;
CREATE POLICY "Allow public insert of orders"
ON orders FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public read of orders" ON orders;
CREATE POLICY "Allow public read of orders"
ON orders FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow authenticated update of orders" ON orders;
CREATE POLICY "Allow authenticated update of orders"
ON orders FOR UPDATE TO authenticated USING (true);

-- =====================
-- ORDER ITEMS TABLE
-- =====================
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public insert of order_items" ON order_items;
CREATE POLICY "Allow public insert of order_items"
ON order_items FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public read of order_items" ON order_items;
CREATE POLICY "Allow public read of order_items"
ON order_items FOR SELECT USING (true);

-- =====================
-- PROMOTIONS TABLE
-- =====================
ALTER TABLE promotions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read of promotions" ON promotions;
CREATE POLICY "Allow public read of promotions"
ON promotions FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow authenticated insert of promotions" ON promotions;
CREATE POLICY "Allow authenticated insert of promotions"
ON promotions FOR INSERT TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow authenticated update of promotions" ON promotions;
CREATE POLICY "Allow authenticated update of promotions"
ON promotions FOR UPDATE TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated delete of promotions" ON promotions;
CREATE POLICY "Allow authenticated delete of promotions"
ON promotions FOR DELETE TO authenticated USING (true);

-- ====================================================================
-- STORAGE: Allow public uploads & reads for menu-images and promo-images
-- ====================================================================
DROP POLICY IF EXISTS "Allow public access to menu-images" ON storage.objects;
CREATE POLICY "Allow public access to menu-images"
ON storage.objects FOR ALL
USING (bucket_id = 'menu-images')
WITH CHECK (bucket_id = 'menu-images');

DROP POLICY IF EXISTS "Allow public access to promotions-images" ON storage.objects;
CREATE POLICY "Allow public access to promotions-images"
ON storage.objects FOR ALL
USING (bucket_id = 'promotions-images')
WITH CHECK (bucket_id = 'promotions-images');

-- Done! All tables are now accessible from the frontend.
