/*
  # FHE Platform Database Schema

  1. New Tables
    - `contracts` - Store smart contract code, ABI, and metadata
    - `deployments` - Track contract deployments across networks
    - `fhe_keys` - Secure storage of FHE encryption keys
    - `transactions` - Log of all contract interactions
    - `network_metrics` - Real-time network performance data
    - `anomalies` - AI-detected anomalies and alerts

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users to manage their own data
    - Secure key storage with encryption
*/

-- Contracts table
CREATE TABLE IF NOT EXISTS contracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  code text NOT NULL,
  abi jsonb DEFAULT '[]'::jsonb,
  bytecode text,
  address text,
  network text NOT NULL DEFAULT 'fhevm-testnet',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'compiled', 'deployed', 'verified')),
  gas_estimate bigint,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Deployments table
CREATE TABLE IF NOT EXISTS deployments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id uuid REFERENCES contracts(id) ON DELETE CASCADE,
  network text NOT NULL,
  address text NOT NULL,
  transaction_hash text NOT NULL,
  block_number bigint,
  gas_used bigint,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'failed')),
  error_message text,
  deployed_at timestamptz DEFAULT now(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE
);

-- FHE Keys table
CREATE TABLE IF NOT EXISTS fhe_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  key_type text NOT NULL CHECK (key_type IN ('RSA-2048', 'RSA-4096', 'ECDSA-P256')),
  public_key text NOT NULL,
  encrypted_private_key text NOT NULL,
  salt text NOT NULL,
  iv text NOT NULL,
  auth_tag text NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'revoked')),
  created_at timestamptz DEFAULT now(),
  last_used timestamptz,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id uuid REFERENCES contracts(id) ON DELETE CASCADE,
  function_name text NOT NULL,
  parameters jsonb DEFAULT '[]'::jsonb,
  transaction_hash text,
  block_number bigint,
  gas_used bigint,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'failed')),
  error_message text,
  is_encrypted boolean DEFAULT false,
  network text NOT NULL DEFAULT 'fhevm-testnet',
  created_at timestamptz DEFAULT now(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Network Metrics table
CREATE TABLE IF NOT EXISTS network_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  metric_type text NOT NULL CHECK (metric_type IN ('cpu_usage', 'memory_usage', 'network_latency', 'fhe_throughput', 'security_score')),
  value numeric NOT NULL,
  network text NOT NULL DEFAULT 'fhevm-testnet',
  timestamp timestamptz DEFAULT now()
);

-- Anomalies table
CREATE TABLE IF NOT EXISTS anomalies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL CHECK (type IN ('spike', 'drop', 'trend', 'pattern')),
  severity text NOT NULL CHECK (severity IN ('critical', 'high', 'medium', 'low')),
  metric text NOT NULL,
  description text NOT NULL,
  confidence numeric NOT NULL CHECK (confidence >= 0 AND confidence <= 100),
  value numeric NOT NULL,
  threshold numeric NOT NULL,
  network text NOT NULL DEFAULT 'fhevm-testnet',
  detected_at timestamptz DEFAULT now(),
  resolved_at timestamptz
);

-- Enable Row Level Security
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE deployments ENABLE ROW LEVEL SECURITY;
ALTER TABLE fhe_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE network_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE anomalies ENABLE ROW LEVEL SECURITY;

-- RLS Policies for contracts
CREATE POLICY "Users can read own contracts"
  ON contracts
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create contracts"
  ON contracts
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own contracts"
  ON contracts
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own contracts"
  ON contracts
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for deployments
CREATE POLICY "Users can read own deployments"
  ON deployments
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create deployments"
  ON deployments
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for fhe_keys
CREATE POLICY "Users can read own keys"
  ON fhe_keys
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create keys"
  ON fhe_keys
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own keys"
  ON fhe_keys
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own keys"
  ON fhe_keys
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- RLS Policies for transactions
CREATE POLICY "Users can read own transactions"
  ON transactions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create transactions"
  ON transactions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Public read access for network metrics and anomalies (monitoring data)
CREATE POLICY "Anyone can read network metrics"
  ON network_metrics
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Anyone can read anomalies"
  ON anomalies
  FOR SELECT
  TO authenticated
  USING (true);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_contracts_user_id ON contracts(user_id);
CREATE INDEX IF NOT EXISTS idx_contracts_status ON contracts(status);
CREATE INDEX IF NOT EXISTS idx_deployments_contract_id ON deployments(contract_id);
CREATE INDEX IF NOT EXISTS idx_deployments_status ON deployments(status);
CREATE INDEX IF NOT EXISTS idx_fhe_keys_user_id ON fhe_keys(user_id);
CREATE INDEX IF NOT EXISTS idx_fhe_keys_status ON fhe_keys(status);
CREATE INDEX IF NOT EXISTS idx_transactions_contract_id ON transactions(contract_id);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status);
CREATE INDEX IF NOT EXISTS idx_network_metrics_timestamp ON network_metrics(timestamp);
CREATE INDEX IF NOT EXISTS idx_network_metrics_type ON network_metrics(metric_type);
CREATE INDEX IF NOT EXISTS idx_anomalies_detected_at ON anomalies(detected_at);
CREATE INDEX IF NOT EXISTS idx_anomalies_severity ON anomalies(severity);

-- Functions for updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_contracts_updated_at
  BEFORE UPDATE ON contracts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();