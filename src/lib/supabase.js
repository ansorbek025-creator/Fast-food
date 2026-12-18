import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// null bo'lsa sayt mahalliy (demo) ma'lumotlar bilan ishlaydi
export const supabase = url && key ? createClient(url, key) : null;
