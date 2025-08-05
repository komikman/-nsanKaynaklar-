import { useState, useEffect } from 'react';
import { useCallback } from 'react';
import { Company } from '../types/Company';
import { supabase } from '../lib/supabase';

// Event dispatcher for cross-component communication
const companyEventDispatcher = new EventTarget();

export const companyEvents = {
  COMPANY_UPDATED: 'company-updated',
  COMPANY_ADDED: 'company-added',
  COMPANY_DELETED: 'company-deleted',
};

export const useCompanies = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load companies from Supabase
  const loadCompanies = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Companies yükleniyor...');
      
      // Check if Supabase is configured
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
      
      if (!supabaseUrl || !supabaseAnonKey || supabaseUrl === 'https://your-project.supabase.co') {
        console.warn('⚠️ Supabase yapılandırılmamış, boş firma listesi kullanılıyor');
        setCompanies([]);
        setLoading(false);
        return;
      }
      
      try {
        const { data, error } = await supabase
          .from('companies')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Supabase companies hatası:', error);
          throw error;
        }

        // Transform database format to app format
        const transformedCompanies: Company[] = (data || []).map(item => ({
          id: item.id,
          name: item.name,
          address: item.address,
          phone: item.phone,
          email: item.email,
          taxNumber: item.tax_number,
          contactPerson: item.contact_person,
          createdAt: item.created_at,
          updatedAt: item.updated_at,
        }));

        setCompanies(transformedCompanies);
        console.log('✅ Companies başarıyla yüklendi:', transformedCompanies.length, 'firma');
      } catch (fetchError) {
        console.warn('⚠️ Supabase bağlantı hatası (muhtemelen .env eksik), boş liste kullanılıyor:', fetchError);
        setCompanies([]);
        setError(null); // Don't show error for missing Supabase config
      }
    } catch (err) {
      console.warn('⚠️ Companies yükleme hatası (Supabase yapılandırma sorunu):', err);
      setCompanies([]);
      setError(null); // Don't show error for missing Supabase config
    } finally {
      setLoading(false);
    }
  }, []);

  // Load companies on mount
  useEffect(() => {
    loadCompanies();
  }, []);

  const addCompany = async (newCompany: Omit<Company, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      setError(null);
      console.log('🔄 Firma ekleniyor:', newCompany);
      
      // Check if Supabase is configured
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
      
      if (!supabaseUrl || !supabaseAnonKey || supabaseUrl === 'https://your-project.supabase.co') {
        throw new Error('Supabase yapılandırılmamış. Lütfen .env dosyasında VITE_SUPABASE_URL ve VITE_SUPABASE_ANON_KEY ayarlayın.');
      }
      
      const { data, error } = await supabase
        .from('companies')
        .insert([{
          name: newCompany.name,
          address: newCompany.address,
          phone: newCompany.phone,
          email: newCompany.email,
          tax_number: newCompany.taxNumber,
          contact_person: newCompany.contactPerson,
        }])
        .select()
        .single();

      if (error) {
        throw error;
      }

      // Transform and add to local state
      const transformedCompany: Company = {
        id: data.id,
        name: data.name,
        address: data.address,
        phone: data.phone,
        email: data.email,
        taxNumber: data.tax_number,
        contactPerson: data.contact_person,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      };

      setCompanies(prev => [transformedCompany, ...prev]);
      
      // Dispatch add event
      companyEventDispatcher.dispatchEvent(new CustomEvent(companyEvents.COMPANY_ADDED, {
        detail: { company: transformedCompany }
      }));
      
      console.log('✅ Firma Supabase\'e eklendi:', transformedCompany);
      return transformedCompany;
    } catch (err) {
      console.error('❌ Firma ekleme hatası:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    }
  };

  const updateCompany = async (id: string, updatedCompany: Omit<Company, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      setError(null);
      
      const { data, error } = await supabase
        .from('companies')
        .update({
          name: updatedCompany.name,
          address: updatedCompany.address,
          phone: updatedCompany.phone,
          email: updatedCompany.email,
          tax_number: updatedCompany.taxNumber,
          contact_person: updatedCompany.contactPerson,
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        throw error;
      }

      // Transform and update local state
      const transformedCompany: Company = {
        id: data.id,
        name: data.name,
        address: data.address,
        phone: data.phone,
        email: data.email,
        taxNumber: data.tax_number,
        contactPerson: data.contact_person,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      };

      setCompanies(prev => prev.map(c => c.id === id ? transformedCompany : c));
      
      // Dispatch update event
      companyEventDispatcher.dispatchEvent(new CustomEvent(companyEvents.COMPANY_UPDATED, {
        detail: { id, updatedCompany: transformedCompany }
      }));
      
      console.log('✅ Firma Supabase\'de güncellendi:', transformedCompany);
    } catch (err) {
      console.error('❌ Firma güncelleme hatası:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    }
  };

  const deleteCompany = async (id: string) => {
    try {
      setError(null);
      
      const { error } = await supabase
        .from('companies')
        .delete()
        .eq('id', id);

      if (error) {
        throw error;
      }

      setCompanies(prev => prev.filter(c => c.id !== id));
      
      // Dispatch delete event
      companyEventDispatcher.dispatchEvent(new CustomEvent(companyEvents.COMPANY_DELETED, {
        detail: { id }
      }));
      
     console.log('✅ Firma Supabase\'den silindi:', id);
    } catch (err) {
     console.error('❌ Firma silme hatası:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      throw err;
    }
  };

  const getCompanyById = (id: string) => {
    return companies.find(c => c.id === id);
  };

  const getCompanyByName = (name: string) => {
    return companies.find(c => c.name === name);
  };

  return {
    companies,
    loading,
    error,
    companyEventDispatcher,
    addCompany,
    updateCompany,
    deleteCompany,
    getCompanyById,
    getCompanyByName,
    refreshCompanies: loadCompanies,
  };
};