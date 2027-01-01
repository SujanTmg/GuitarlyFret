// One shared connection for every page. Load after the library and the config
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);