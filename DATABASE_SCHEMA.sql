-- Distributors Table Schema
-- Create this table in your Supabase database

CREATE TABLE distributors (
  id BIGSERIAL PRIMARY KEY,
  uuid UUID UNIQUE NOT NULL DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX idx_distributors_email ON distributors(email);
CREATE INDEX idx_distributors_uuid ON distributors(uuid);

-- Sample test data
INSERT INTO distributors (name, phone, email, password, is_active)
VALUES 
  ('John Distributor', '555-1001', 'john@example.com', 'password123', true),
  ('Jane Smith', '555-1002', 'jane@example.com', 'password456', true),
  ('Mike Johnson', '555-1003', 'mike@example.com', 'password789', true);

-- View all distributors
SELECT id, uuid, name, email, phone, is_active, created_at 
FROM distributors 
ORDER BY created_at DESC;

-- Check specific distributor
SELECT id, name, email, phone, is_active, created_at 
FROM distributors 
WHERE email = 'john@example.com';

-- Deactivate a distributor
UPDATE distributors 
SET is_active = false 
WHERE email = 'john@example.com';

-- Reactivate a distributor
UPDATE distributors 
SET is_active = true 
WHERE email = 'john@example.com';

-- Update distributor password (IMPORTANT: Use bcrypt in production!)
UPDATE distributors 
SET password = 'newhashedpassword' 
WHERE email = 'john@example.com';

-- Delete a distributor
DELETE FROM distributors 
WHERE email = 'john@example.com';

-- Count active distributors
SELECT COUNT(*) as active_distributors 
FROM distributors 
WHERE is_active = true;
