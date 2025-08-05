import { createClient } from '@supabase/supabase-js';

// Supabase bağlantı bilgileri
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Bağlantı kontrolü
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Supabase yapılandırması eksik!');
  console.error('Lütfen .env dosyasında VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY ayarlayın');
  
  // Demo modunda çalışmaya devam et
  console.warn('🔄 Demo modunda çalışılıyor - veriler geçici');
}

// Supabase client oluştur
export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    })
  : null;

// Bağlantı test fonksiyonu
export const testSupabaseConnection = async () => {
  if (!supabase) {
    return { success: false, error: 'Supabase yapılandırılmamış' };
  }
  
  try {
    const { data, error } = await supabase.from('companies').select('count').limit(1);
    if (error) throw error;
    
    console.log('✅ Supabase bağlantısı başarılı');
    return { success: true, data };
  } catch (error) {
    console.error('❌ Supabase bağlantı hatası:', error);
    return { success: false, error: error.message };
  }
};