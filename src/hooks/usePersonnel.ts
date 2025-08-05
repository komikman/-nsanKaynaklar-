import { useState, useEffect, useCallback } from 'react';
import { Personnel } from '../types/Personnel';
import { supabase } from '../lib/supabase';

// Event dispatcher for cross-component communication
const personnelEventDispatcher = new EventTarget();

export const personnelEvents = {
  PERSONNEL_UPDATED: 'personnel-updated',
  PERSONNEL_ADDED: 'personnel-added',
  PERSONNEL_DELETED: 'personnel-deleted',
  PERSONNEL_IMPORTED: 'personnel-imported',
};

export const usePersonnel = () => {
  const [personnel, setPersonnel] = useState<Personnel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load personnel from Supabase
  const loadPersonnel = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔄 Personnel yükleniyor...');
      
      // Supabase bağlantı kontrolü
      if (!supabase) {
        console.warn('⚠️ Supabase yapılandırılmamış, demo modunda çalışılıyor');
        setPersonnel([]);
        setLoading(false);
        return;
      }
      
      try {
        // Bağlantıyı test et
        const { data: testData, error: testError } = await supabase
          .from('companies')
          .select('count')
          .limit(1);
          
        if (testError) {
          throw new Error(`Supabase bağlantı hatası: ${testError.message}`);
        }
        
        // Personnel verilerini yükle
        const { data, error } = await supabase
          .from('personnel')
          .select(`
            *,
            companies (
              name
            )
          `)
          .order('created_at', { ascending: false });

        if (error) {
          throw new Error(`Personnel yükleme hatası: ${error.message}`);
        }

        // Transform database format to app format
        const transformedPersonnel: Personnel[] = (data || []).map(item => ({
          id: item.id,
          firmaAdi: item.companies?.name || '',
          tcKimlikNo: item.tc_kimlik_no,
          ad: item.ad,
          soyad: item.soyad,
          gorev: item.gorev,
          kartNo: item.kart_no || '',
          dogumTarihi: item.dogum_tarihi || '',
          kanGrubu: item.kan_grubu || '',
          telefon: item.telefon || '',
          sgkMeslekKodu: item.sgk_meslek_kodu || '',
          sgkMeslekAdi: item.sgk_meslek_adi || '',
          sgkIseGirisTarihi: item.sgk_ise_giris_tarihi || '',
          istenCikisTarihi: item.isten_cikis_tarihi || '',
          istenCikisKodu: item.isten_cikis_kodu || '',
          kayitTarihi: item.created_at,
          customFields: item.custom_fields || {},
        }));

        setPersonnel(transformedPersonnel);
        console.log('✅ Personnel başarıyla yüklendi:', transformedPersonnel.length, 'kişi');
      } catch (fetchError) {
        console.error('❌ Personnel yükleme hatası:', fetchError);
        setPersonnel([]);
        setError(`Veri yükleme hatası: ${fetchError.message}`);
      }
    } catch (err) {
      console.error('❌ Personnel hook hatası:', err);
      setPersonnel([]);
      setError(err instanceof Error ? err.message : 'Bilinmeyen hata');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load personnel on mount
  useEffect(() => {
    loadPersonnel();
  }, []);

  const addPersonnel = async (newPersonnel: Omit<Personnel, 'id'>) => {
    try {
      setError(null);
      console.log('🔄 Personel ekleniyor:', newPersonnel);
      
      // Check if Supabase is configured
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
      
      if (!supabaseUrl || !supabaseAnonKey || supabaseUrl === 'https://your-project.supabase.co') {
        throw new Error('Supabase yapılandırılmamış. Lütfen .env dosyasında VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY ayarlayın.');
      }
      
      // First, try to get company ID by name
      let { data: companyData, error: companyError } = await supabase
        .from('companies')
        .select('id')
        .eq('name', newPersonnel.firmaAdi)
        .single();

      // If company doesn't exist, create it automatically
      if (companyError || !companyData) {
        console.log(`🏢 Firma bulunamadı, otomatik oluşturuluyor: ${newPersonnel.firmaAdi}`);
        
        const { data: newCompanyData, error: createCompanyError } = await supabase
          .from('companies')
          .insert([{
            name: newPersonnel.firmaAdi,
            address: '',
            phone: '',
            email: '',
            tax_number: '',
            contact_person: '',
          }])
          .select()
          .single();

        if (createCompanyError || !newCompanyData) {
          console.error(`❌ Firma oluşturulamadı: ${newPersonnel.firmaAdi}`, createCompanyError);
          throw new Error(`Firma oluşturulamadı: ${newPersonnel.firmaAdi}`);
        }
        
        companyData = newCompanyData;
        console.log(`✅ Firma otomatik oluşturuldu: ${newPersonnel.firmaAdi}`);
      }

      const { data, error } = await supabase
        .from('personnel')
        .insert([{
          company_id: companyData.id,
          tc_kimlik_no: newPersonnel.tcKimlikNo,
          ad: newPersonnel.ad,
          soyad: newPersonnel.soyad,
          gorev: newPersonnel.gorev,
          kart_no: newPersonnel.kartNo,
          dogum_tarihi: newPersonnel.dogumTarihi || null,
          kan_grubu: newPersonnel.kanGrubu,
          telefon: newPersonnel.telefon,
          sgk_meslek_kodu: newPersonnel.sgkMeslekKodu,
          sgk_meslek_adi: newPersonnel.sgkMeslekAdi,
          sgk_ise_giris_tarihi: newPersonnel.sgkIseGirisTarihi || null,
          isten_cikis_tarihi: newPersonnel.istenCikisTarihi || null,
          isten_cikis_kodu: newPersonnel.istenCikisKodu,
          custom_fields: newPersonnel.customFields || {},
        }])
        .select(`
          *,
          companies (
            name
          )
        `)
        .single();

      if (error) {
        console.error('❌ Supabase insert hatası:', error);
        
        throw error;
      }

      // Transform and add to local state
      const transformedPersonnel: Personnel = {
        id: data.id,
        firmaAdi: data.companies?.name || '',
        tcKimlikNo: data.tc_kimlik_no,
        ad: data.ad,
        soyad: data.soyad,
        gorev: data.gorev,
        kartNo: data.kart_no || '',
        dogumTarihi: data.dogum_tarihi || '',
        kanGrubu: data.kan_grubu || '',
        telefon: data.telefon || '',
        sgkMeslekKodu: data.sgk_meslek_kodu || '',
        sgkMeslekAdi: data.sgk_meslek_adi || '',
        sgkIseGirisTarihi: data.sgk_ise_giris_tarihi || '',
        istenCikisTarihi: data.isten_cikis_tarihi || '',
        istenCikisKodu: data.isten_cikis_kodu || '',
        kayitTarihi: data.created_at,
        customFields: data.custom_fields || {},
      };

      setPersonnel(prev => [transformedPersonnel, ...prev]);
      
      // Dispatch add event
      personnelEventDispatcher.dispatchEvent(new CustomEvent(personnelEvents.PERSONNEL_ADDED, {
        detail: { personnel: transformedPersonnel }
      }));
      
      console.log('✅ Personel Supabase\'e eklendi:', transformedPersonnel);
      return transformedPersonnel;
    } catch (err) {
      console.error('❌ Personel ekleme hatası:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    }
  };

  const updatePersonnel = async (id: string, updatedPersonnel: Omit<Personnel, 'id'>) => {
    try {
      setError(null);
      
      // Try to get company ID by name
      let { data: companyData, error: companyError } = await supabase
        .from('companies')
        .select('id')
        .eq('name', updatedPersonnel.firmaAdi)
        .single();

      // If company doesn't exist, create it automatically
      if (companyError || !companyData) {
        console.log(`🏢 Firma bulunamadı, otomatik oluşturuluyor: ${updatedPersonnel.firmaAdi}`);
        
        const { data: newCompanyData, error: createCompanyError } = await supabase
          .from('companies')
          .insert([{
            name: updatedPersonnel.firmaAdi,
            address: '',
            phone: '',
            email: '',
            tax_number: '',
            contact_person: '',
          }])
          .select()
          .single();

        if (createCompanyError || !newCompanyData) {
          throw new Error(`Firma oluşturulamadı: ${updatedPersonnel.firmaAdi}`);
        }
        
        companyData = newCompanyData;
        console.log(`✅ Firma otomatik oluşturuldu: ${updatedPersonnel.firmaAdi}`);
      }

      const { data, error } = await supabase
        .from('personnel')
        .update({
          company_id: companyData.id,
          tc_kimlik_no: updatedPersonnel.tcKimlikNo,
          ad: updatedPersonnel.ad,
          soyad: updatedPersonnel.soyad,
          gorev: updatedPersonnel.gorev,
          kart_no: updatedPersonnel.kartNo,
          dogum_tarihi: updatedPersonnel.dogumTarihi || null,
          kan_grubu: updatedPersonnel.kanGrubu,
          telefon: updatedPersonnel.telefon,
          sgk_meslek_kodu: updatedPersonnel.sgkMeslekKodu,
          sgk_meslek_adi: updatedPersonnel.sgkMeslekAdi,
          sgk_ise_giris_tarihi: updatedPersonnel.sgkIseGirisTarihi || null,
          isten_cikis_tarihi: updatedPersonnel.istenCikisTarihi || null,
          isten_cikis_kodu: updatedPersonnel.istenCikisKodu,
          custom_fields: updatedPersonnel.customFields || {},
        })
        .eq('id', id)
        .select(`
          *,
          companies (
            name
          )
        `)
        .single();

      if (error) {
        throw error;
      }

      // Transform and update local state
      const transformedPersonnel: Personnel = {
        id: data.id,
        firmaAdi: data.companies?.name || '',
        tcKimlikNo: data.tc_kimlik_no,
        ad: data.ad,
        soyad: data.soyad,
        gorev: data.gorev,
        kartNo: data.kart_no || '',
        dogumTarihi: data.dogum_tarihi || '',
        kanGrubu: data.kan_grubu || '',
        telefon: data.telefon || '',
        sgkMeslekKodu: data.sgk_meslek_kodu || '',
        sgkMeslekAdi: data.sgk_meslek_adi || '',
        sgkIseGirisTarihi: data.sgk_ise_giris_tarihi || '',
        istenCikisTarihi: data.isten_cikis_tarihi || '',
        istenCikisKodu: data.isten_cikis_kodu || '',
        kayitTarihi: data.created_at,
        customFields: data.custom_fields || {},
      };

      setPersonnel(prev => prev.map(p => p.id === id ? transformedPersonnel : p));
      
      // Dispatch update event
      personnelEventDispatcher.dispatchEvent(new CustomEvent(personnelEvents.PERSONNEL_UPDATED, {
        detail: { id, updatedPersonnel: transformedPersonnel }
      }));
      
      console.log('✅ Personel Supabase\'de güncellendi:', transformedPersonnel);
    } catch (err) {
      console.error('❌ Personel güncelleme hatası:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    }
  };

  const deletePersonnel = async (id: string) => {
    try {
      setError(null);
      
      const { error } = await supabase
        .from('personnel')
        .delete()
        .eq('id', id);

      if (error) {
        throw error;
      }

      setPersonnel(prev => prev.filter(p => p.id !== id));
      
      // Dispatch delete event
      personnelEventDispatcher.dispatchEvent(new CustomEvent(personnelEvents.PERSONNEL_DELETED, {
        detail: { id }
      }));
      
      console.log('✅ Personel Supabase\'den silindi:', id);
    } catch (err) {
      console.error('❌ Personel silme hatası:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    }
  };

  const importPersonnel = async (importedPersonnel: Omit<Personnel, 'id'>[]) => {
    try {
      setError(null);
      console.log('🔄 Toplu personel içe aktarılıyor:', importedPersonnel.length, 'kişi');
      let successCount = 0;
      
      for (const person of importedPersonnel) {
        try {
          await addPersonnel(person);
          successCount++;
          console.log(`✅ ${successCount}/${importedPersonnel.length} personel eklendi`);
        } catch (err) {
          console.error('❌ Personel içe aktarma hatası:', person.ad, person.soyad, err);
        }
      }
      
      // Dispatch import event
      personnelEventDispatcher.dispatchEvent(new CustomEvent(personnelEvents.PERSONNEL_IMPORTED, {
        detail: { count: successCount, personnel: importedPersonnel }
      }));
      
      console.log('✅ Toplu içe aktarma tamamlandı:', successCount, 'başarılı');
      return successCount;
    } catch (err) {
      console.error('❌ Toplu içe aktarma hatası:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    }
  };

  const clearAllPersonnel = async () => {
    try {
      setError(null);
      
      const { error } = await supabase
        .from('personnel')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all

      if (error) {
        throw error;
      }

      setPersonnel([]);
      console.log('All personnel cleared from Supabase');
    } catch (err) {
      console.error('Error clearing personnel:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    }
  };

  const getPersonnelById = (id: string) => {
    return personnel.find(p => p.id === id);
  };

  return {
    personnel,
    loading,
    error,
    personnelEventDispatcher,
    addPersonnel,
    updatePersonnel,
    deletePersonnel,
    importPersonnel,
    clearAllPersonnel,
    getPersonnelById,
    refreshPersonnel: loadPersonnel,
  };
};