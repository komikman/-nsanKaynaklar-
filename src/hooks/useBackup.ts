import { useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export interface BackupData {
  id: string;
  backupName: string;
  backupType: 'full' | 'personnel' | 'companies';
  description?: string;
  createdAt: string;
  fileCount: number;
  dataSize: number;
  backupData: any;
}

export const useBackup = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createBackup = useCallback(async (
    name: string, 
    type: 'full' | 'personnel' | 'companies' = 'full',
    description?: string
  ) => {
    try {
      setLoading(true);
      setError(null);

      console.log('🔄 Yedek oluşturuluyor:', name);

      // Collect project data based on type
      let backupData: any = {};
      let fileCount = 0;

      if (type === 'full' || type === 'personnel') {
        // Get personnel data
        const { data: personnelData } = await supabase
          .from('personnel')
          .select('*');
        
        backupData.personnel = personnelData || [];
        fileCount += (personnelData?.length || 0);
      }

      if (type === 'full' || type === 'companies') {
        // Get companies data
        const { data: companiesData } = await supabase
          .from('companies')
          .select('*');
        
        backupData.companies = companiesData || [];
        fileCount += (companiesData?.length || 0);
      }

      if (type === 'full') {
        // Get settings data
        const { data: settingsData } = await supabase
          .from('user_settings')
          .select('*');
        
        backupData.settings = settingsData || [];
        fileCount += (settingsData?.length || 0);

        // Add project metadata
        backupData.metadata = {
          version: '1.0.0',
          createdAt: new Date().toISOString(),
          projectName: 'Personel Takip Sistemi',
          totalPersonnel: backupData.personnel?.length || 0,
          totalCompanies: backupData.companies?.length || 0,
        };
      }

      const dataSize = JSON.stringify(backupData).length;

      // Save backup to database
      const { data, error } = await supabase
        .from('project_backups')
        .insert([{
          backup_name: name,
          backup_type: type,
          description: description || `${type} yedek - ${new Date().toLocaleDateString('tr-TR')}`,
          backup_data: backupData,
          file_count: fileCount,
          data_size: dataSize,
        }])
        .select()
        .single();

      if (error) {
        throw error;
      }

      console.log('✅ Yedek başarıyla oluşturuldu:', data.id);
      return data;

    } catch (err) {
      console.error('❌ Yedek oluşturma hatası:', err);
      setError(err instanceof Error ? err.message : 'Bilinmeyen hata');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const getBackups = useCallback(async () => {
    try {
      setError(null);

      const { data, error } = await supabase
        .from('project_backups')
        .select('id, backup_name, backup_type, description, created_at, file_count, data_size')
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      return data || [];
    } catch (err) {
      console.error('❌ Yedek listesi alma hatası:', err);
      setError(err instanceof Error ? err.message : 'Bilinmeyen hata');
      return [];
    }
  }, []);

  const restoreBackup = useCallback(async (backupId: string) => {
    try {
      setLoading(true);
      setError(null);

      console.log('🔄 Yedek geri yükleniyor:', backupId);

      // Get backup data
      const { data: backup, error: fetchError } = await supabase
        .from('project_backups')
        .select('*')
        .eq('id', backupId)
        .single();

      if (fetchError || !backup) {
        throw new Error('Yedek bulunamadı');
      }

      const backupData = backup.backup_data;

      // Restore personnel data
      if (backupData.personnel) {
        // Clear existing personnel
        await supabase.from('personnel').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        
        // Insert backup personnel
        if (backupData.personnel.length > 0) {
          const { error: personnelError } = await supabase
            .from('personnel')
            .insert(backupData.personnel);
          
          if (personnelError) {
            console.error('Personnel restore error:', personnelError);
          }
        }
      }

      // Restore companies data
      if (backupData.companies) {
        // Clear existing companies
        await supabase.from('companies').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        
        // Insert backup companies
        if (backupData.companies.length > 0) {
          const { error: companiesError } = await supabase
            .from('companies')
            .insert(backupData.companies);
          
          if (companiesError) {
            console.error('Companies restore error:', companiesError);
          }
        }
      }

      // Restore settings data
      if (backupData.settings) {
        // Clear existing settings
        await supabase.from('user_settings').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        
        // Insert backup settings
        if (backupData.settings.length > 0) {
          const { error: settingsError } = await supabase
            .from('user_settings')
            .insert(backupData.settings);
          
          if (settingsError) {
            console.error('Settings restore error:', settingsError);
          }
        }
      }

      console.log('✅ Yedek başarıyla geri yüklendi');
      return true;

    } catch (err) {
      console.error('❌ Yedek geri yükleme hatası:', err);
      setError(err instanceof Error ? err.message : 'Bilinmeyen hata');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteBackup = useCallback(async (backupId: string) => {
    try {
      setError(null);

      const { error } = await supabase
        .from('project_backups')
        .delete()
        .eq('id', backupId);

      if (error) {
        throw error;
      }

      console.log('✅ Yedek silindi:', backupId);
      return true;
    } catch (err) {
      console.error('❌ Yedek silme hatası:', err);
      setError(err instanceof Error ? err.message : 'Bilinmeyen hata');
      throw err;
    }
  }, []);

  const downloadBackup = useCallback(async (backupId: string) => {
    try {
      setError(null);

      const { data: backup, error } = await supabase
        .from('project_backups')
        .select('*')
        .eq('id', backupId)
        .single();

      if (error || !backup) {
        throw new Error('Yedek bulunamadı');
      }

      // Create downloadable JSON file
      const backupJson = JSON.stringify(backup, null, 2);
      const blob = new Blob([backupJson], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `${backup.backup_name}_${backup.created_at.split('T')[0]}.json`;
      link.click();
      
      URL.revokeObjectURL(url);
      
      console.log('✅ Yedek indirildi');
      return true;
    } catch (err) {
      console.error('❌ Yedek indirme hatası:', err);
      setError(err instanceof Error ? err.message : 'Bilinmeyen hata');
      throw err;
    }
  }, []);

  return {
    loading,
    error,
    createBackup,
    getBackups,
    restoreBackup,
    deleteBackup,
    downloadBackup,
  };
};