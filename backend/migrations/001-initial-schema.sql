-- Initial database schema for MozTunes
-- Migration: 001-initial-schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (basic structure - will be enhanced from in-memory storage)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('fan', 'artist')),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Artists table (extends users)
CREATE TABLE artists (
  id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  stage_name VARCHAR(255) NOT NULL,
  bio TEXT,
  cover_image_url TEXT,
  status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  monetization_understood BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Genres table
CREATE TABLE genres (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Albums table
CREATE TABLE albums (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  artist_id UUID NOT NULL REFERENCES artists(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  cover_image_url TEXT,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL DEFAULT 0,
  is_paid BOOLEAN NOT NULL DEFAULT false,
  is_promotional BOOLEAN NOT NULL DEFAULT false,
  allow_download BOOLEAN NOT NULL DEFAULT false,
  status VARCHAR(50) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  release_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Tracks table
CREATE TABLE tracks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  album_id UUID NOT NULL REFERENCES albums(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  audio_url TEXT NOT NULL,
  duration_seconds INTEGER NOT NULL,
  genre_id UUID REFERENCES genres(id) ON DELETE SET NULL,
  is_single BOOLEAN NOT NULL DEFAULT false,
  is_preview_only BOOLEAN NOT NULL DEFAULT false,
  sample_duration_seconds INTEGER,
  producer_credits TEXT,
  author_credits TEXT,
  track_number INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Orders table
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  total_amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) NOT NULL DEFAULT 'MZN',
  status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'cancelled')),
  payment_method VARCHAR(50) NOT NULL CHECK (payment_method IN ('mpesa', 'emola')),
  pay_suite_payment_id VARCHAR(255),
  pay_suite_reference VARCHAR(255),
  checkout_url TEXT,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Order items table
CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  item_type VARCHAR(50) NOT NULL CHECK (item_type IN ('album', 'track', 'video', 'podcast')),
  item_id UUID NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Purchases table (records successful purchases for access control)
CREATE TABLE purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  item_type VARCHAR(50) NOT NULL CHECK (item_type IN ('album', 'track', 'video', 'podcast')),
  item_id UUID NOT NULL,
  license_key VARCHAR(255) UNIQUE,
  download_count INTEGER DEFAULT 0,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_albums_artist_id ON albums(artist_id);
CREATE INDEX idx_albums_status ON albums(status);
CREATE INDEX idx_tracks_album_id ON tracks(album_id);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_pay_suite_reference ON orders(pay_suite_reference);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_purchases_user_id ON purchases(user_id);
CREATE INDEX idx_purchases_license_key ON purchases(license_key);
CREATE INDEX idx_purchases_item ON purchases(item_type, item_id);

-- Insert initial genres
INSERT INTO genres (id, name) VALUES
  (gen_random_uuid(), 'Marrabenta'),
  (gen_random_uuid(), 'Pandza'),
  (gen_random_uuid(), 'Hip Hop'),
  (gen_random_uuid(), 'Gospel'),
  (gen_random_uuid(), 'Afropop'),
  (gen_random_uuid(), 'Jazz'),
  (gen_random_uuid(), 'R&B'),
  (gen_random_uuid(), 'Reggae')
ON CONFLICT (name) DO NOTHING;