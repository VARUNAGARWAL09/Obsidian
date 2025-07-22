-- Remove authentication requirements from RLS policies
-- This allows the application to work without user authentication

-- Drop existing RLS policies that require authentication
DROP POLICY IF EXISTS "Users can read own contracts" ON contracts;
DROP POLICY IF EXISTS "Users can create contracts" ON contracts;
DROP POLICY IF EXISTS "Users can update own contracts" ON contracts;
DROP POLICY IF EXISTS "Users can delete own contracts" ON contracts;

DROP POLICY IF EXISTS "Users can read own deployments" ON deployments;
DROP POLICY IF EXISTS "Users can create deployments" ON deployments;

DROP POLICY IF EXISTS "Users can read own keys" ON fhe_keys;
DROP POLICY IF EXISTS "Users can create keys" ON fhe_keys;
DROP POLICY IF EXISTS "Users can update own keys" ON fhe_keys;
DROP POLICY IF EXISTS "Users can delete own keys" ON fhe_keys;

DROP POLICY IF EXISTS "Users can read own transactions" ON transactions;
DROP POLICY IF EXISTS "Users can create transactions" ON transactions;

-- Create new policies that allow public access (no authentication required)

-- Contracts policies
CREATE POLICY "Public read access for contracts"
  ON contracts
  FOR SELECT
  USING (true);

CREATE POLICY "Public insert access for contracts"
  ON contracts
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Public update access for contracts"
  ON contracts
  FOR UPDATE
  USING (true);

CREATE POLICY "Public delete access for contracts"
  ON contracts
  FOR DELETE
  USING (true);

-- Deployments policies
CREATE POLICY "Public read access for deployments"
  ON deployments
  FOR SELECT
  USING (true);

CREATE POLICY "Public insert access for deployments"
  ON deployments
  FOR INSERT
  WITH CHECK (true);

-- FHE Keys policies
CREATE POLICY "Public read access for fhe_keys"
  ON fhe_keys
  FOR SELECT
  USING (true);

CREATE POLICY "Public insert access for fhe_keys"
  ON fhe_keys
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Public update access for fhe_keys"
  ON fhe_keys
  FOR UPDATE
  USING (true);

CREATE POLICY "Public delete access for fhe_keys"
  ON fhe_keys
  FOR DELETE
  USING (true);

-- Transactions policies
CREATE POLICY "Public read access for transactions"
  ON transactions
  FOR SELECT
  USING (true);

CREATE POLICY "Public insert access for transactions"
  ON transactions
  FOR INSERT
  WITH CHECK (true);

-- Network metrics and anomalies already have public read access
-- No changes needed for these tables