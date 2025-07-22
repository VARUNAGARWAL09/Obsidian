import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Create a mock client when environment variables are not available
const createMockClient = () => ({
  from: (table: string) => ({
    select: () => ({ data: [], error: null }),
    insert: () => ({ data: [], error: null }),
    update: () => ({ data: [], error: null }),
    delete: () => ({ data: [], error: null }),
    upsert: () => ({ data: [], error: null }),
    eq: () => ({ data: [], error: null }),
    single: () => ({ data: null, error: null }),
    order: () => ({ data: [], error: null }),
    limit: () => ({ data: [], error: null }),
    is: () => ({ data: [], error: null }),
    gte: () => ({ data: [], error: null }),
    in: () => ({ data: [], error: null })
  }),
  auth: {
    getSession: () => Promise.resolve({ data: { session: null }, error: null }),
    signInWithPassword: () => Promise.resolve({ data: { user: null, session: null }, error: null }),
    signUp: () => Promise.resolve({ data: { user: null, session: null }, error: null }),
    signOut: () => Promise.resolve({ error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } })
  }
});

export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : createMockClient() as any;

// Flag to check if Supabase is properly configured
export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey);

// Database types
export interface Contract {
  id: string;
  name: string;
  code: string;
  abi: any[];
  bytecode: string;
  address?: string;
  network: string;
  status: 'draft' | 'compiled' | 'deployed' | 'verified';
  gas_estimate?: number;
  created_at: string;
  updated_at: string;
  user_id?: string;
}

export interface Deployment {
  id: string;
  contract_id: string;
  network: string;
  address: string;
  transaction_hash: string;
  block_number?: number;
  gas_used?: number;
  status: 'pending' | 'confirmed' | 'failed';
  error_message?: string;
  deployed_at: string;
  user_id?: string;
}

export interface FHEKey {
  id: string;
  name: string;
  key_type: 'RSA-2048' | 'RSA-4096' | 'ECDSA-P256';
  public_key: string;
  encrypted_private_key: string;
  salt: string;
  iv: string;
  auth_tag: string;
  status: 'active' | 'inactive' | 'revoked';
  created_at: string;
  last_used?: string;
  user_id?: string;
}

export interface Transaction {
  id: string;
  contract_id: string;
  function_name: string;
  parameters: any[];
  transaction_hash?: string;
  block_number?: number;
  gas_used?: number;
  status: 'pending' | 'confirmed' | 'failed';
  error_message?: string;
  is_encrypted: boolean;
  network: string;
  created_at: string;
  user_id?: string;
}

export interface NetworkMetric {
  id: string;
  metric_type: 'cpu_usage' | 'memory_usage' | 'network_latency' | 'fhe_throughput' | 'security_score';
  value: number;
  network: string;
  timestamp: string;
}

export interface Anomaly {
  id: string;
  type: 'spike' | 'drop' | 'trend' | 'pattern';
  severity: 'critical' | 'high' | 'medium' | 'low';
  metric: string;
  description: string;
  confidence: number;
  value: number;
  threshold: number;
  network: string;
  detected_at: string;
  resolved_at?: string;
}