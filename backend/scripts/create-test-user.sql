-- Create test user with UUID that matches auth system's ID "1"
INSERT INTO users (id, name, email, password_hash, role, created_at) 
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Test User',
  'test@example.com',
  -- Hash for password "password123"
  '$2b$10$N9qo8uLOickgx2ZMRZoMye3Z6g7z6c6bB7pL3lBz7YQ9QYQYQYQYQY',
  'fan',
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- Also create test album with UUID that matches catalog ID "1"
INSERT INTO albums (id, artist_id, title, description, price, is_paid, is_promotional, allow_download, status, release_date)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000001',
  'Som de Maputo',
  'Coleção de sons urbanos moçambicanos.',
  250.00,
  true,
  false,
  true,
  'published',
  NOW()
) ON CONFLICT (id) DO NOTHING;