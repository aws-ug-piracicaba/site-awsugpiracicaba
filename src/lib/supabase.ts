// Cliente Supabase usado no navegador pelo formulário de Call for Papers.
// Só a chave anônima (pública) roda aqui — ela só tem permissão de INSERT
// na tabela speaker_submissions (veja supabase/schema.sql).
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = import.meta.env.PUBLIC_SUPABASE_ANON_KEY ?? '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
