import { useState, useEffect } from 'react';
import { useCallback } from 'react';
import { TableSettings, defaultTableSettings, ColumnVisibility, CustomColumn, FilterSettings } from '../types/Settings';

export const useTableSettings = () => {
  const [tableSettings, setTableSettings] = useState<TableSettings>(defaultTableSettings);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [useLocalStorage, setUseLocalStorage] = useState(false);

  // Load settings from Supabase on mount
  const loadSettingsFromDatabase = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔄 Ayarlar yükleniyor...');
      
      // Önce Supabase'i dene
      let supabaseWorking = false;
      try {
        const { supabase } = await import('../lib/supabase');
        const { data, error } = await supabase
          .from('user_settings')
          .select('*')
          .eq('setting_key', 'table_settings')
          .maybeSingle();

        if (error && error.code !== 'PGRST116') {
          throw error;
        }

        supabaseWorking = true;
        
        if (data && data.setting_value) {
          const savedSettings = data.setting_value as TableSettings;
          const mergedSettings: TableSettings = {
            ...defaultTableSettings,
            ...savedSettings,
            customColumns: savedSettings.customColumns || [],
            filterSettings: {
              ...defaultTableSettings.filterSettings,
              ...savedSettings.filterSettings,
              enabledFilters: {
                ...defaultTableSettings.filterSettings.enabledFilters,
                ...savedSettings.filterSettings?.enabledFilters,
              },
            },
            columnWidths: {
              ...defaultTableSettings.columnWidths,
              ...savedSettings.columnWidths,
            },
            columnVisibility: {
              ...defaultTableSettings.columnVisibility,
              ...savedSettings.columnVisibility,
            },
          };
          
          setTableSettings(mergedSettings);
          console.log('✅ Ayarlar Supabase\'den yüklendi');
          return;
        }
      } catch (supabaseError) {
        console.log('⚠️ Supabase kullanılamıyor, localStorage\'a geçiliyor:', supabaseError);
        supabaseWorking = false;
      }

      // Supabase çalışmıyorsa localStorage kullan
      setUseLocalStorage(true);
      const saved = localStorage.getItem('tableSettings');
      if (saved) {
        const parsedSettings = JSON.parse(saved);
        const mergedSettings: TableSettings = {
          ...defaultTableSettings,
          ...parsedSettings,
          customColumns: parsedSettings.customColumns || [],
          filterSettings: {
            ...defaultTableSettings.filterSettings,
            ...parsedSettings.filterSettings,
            enabledFilters: {
              ...defaultTableSettings.filterSettings.enabledFilters,
              ...parsedSettings.filterSettings?.enabledFilters,
            },
          },
          columnWidths: {
            ...defaultTableSettings.columnWidths,
            ...parsedSettings.columnWidths,
          },
          columnVisibility: {
            ...defaultTableSettings.columnVisibility,
            ...parsedSettings.columnVisibility,
          },
        };
        
        setTableSettings(mergedSettings);
        console.log('✅ Ayarlar localStorage\'dan yüklendi');
      } else {
        console.log('📝 Varsayılan ayarlar kullanılıyor');
        setTableSettings(defaultTableSettings);
        // Varsayılan ayarları kaydet
        localStorage.setItem('tableSettings', JSON.stringify(defaultTableSettings));
      }
    } catch (err) {
      console.error('❌ Ayarlar yükleme hatası, localStorage kullanılıyor:', err);
      setUseLocalStorage(true);
      const saved = localStorage.getItem('tableSettings');
      if (saved) {
        try {
          const parsedSettings = JSON.parse(saved);
          const mergedSettings = {
            ...defaultTableSettings,
            ...parsedSettings,
            customColumns: parsedSettings.customColumns || [],
            filterSettings: {
              ...defaultTableSettings.filterSettings,
              ...parsedSettings.filterSettings,
            },
          };
          setTableSettings(mergedSettings);
          console.log('📦 localStorage\'dan yedek ayarlar yüklendi');
        } catch (parseError) {
          console.error('localStorage parse hatası:', parseError);
          setTableSettings(defaultTableSettings);
        }
      } else {
        setTableSettings(defaultTableSettings);
        localStorage.setItem('tableSettings', JSON.stringify(defaultTableSettings));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettingsFromDatabase();
  }, []);

  const saveSettingsToDatabase = async (settings: TableSettings) => {
    try {
      // Her zaman localStorage'a kaydet
      localStorage.setItem('tableSettings', JSON.stringify(settings));
      console.log('💾 Ayarlar localStorage\'a kaydedildi');
      
      // Eğer Supabase kullanılabilirse oraya da kaydet
      if (!useLocalStorage) {
        try {
          const { supabase } = await import('../lib/supabase');
          const { data, error } = await supabase
            .from('user_settings')
            .upsert({
              setting_key: 'table_settings',
              setting_value: settings,
              user_id: null,
            }, {
              onConflict: 'user_id,setting_key',
              ignoreDuplicates: false
            })
            .select();

          if (error) {
            console.log('Supabase kaydetme hatası, sadece localStorage kullanılıyor:', error);
            setUseLocalStorage(true);
          } else {
            console.log('✅ Ayarlar Supabase\'e de kaydedildi');
          }
        } catch (supabaseError) {
          console.log('Supabase kaydetme hatası, sadece localStorage kullanılıyor:', supabaseError);
          setUseLocalStorage(true);
        }
      }
    } catch (err) {
      console.error('❌ Ayarlar kaydetme hatası, sadece localStorage kullanılıyor:', err);
      localStorage.setItem('tableSettings', JSON.stringify(settings));
      console.log('📦 Ayarlar localStorage\'a kaydedildi');
    }
  };

  const updateSettings = async (newSettings: TableSettings) => {
    setTableSettings(newSettings);
    try {
      await saveSettingsToDatabase(newSettings);
    } catch (err) {
      console.error('Settings save error:', err);
      // Settings are still updated in state, just not persisted to DB
    }
  };

  const updateColumnWidth = async (column: keyof TableSettings['columnWidths'], width: number) => {
    const newSettings = {
      ...tableSettings,
      columnWidths: {
        ...tableSettings.columnWidths,
        [column]: Math.max(50, Math.min(500, width)),
      },
    };
    await updateSettings(newSettings);
  };

  const updateColumnVisibility = async (column: keyof ColumnVisibility, visible: boolean) => {
    const newSettings = {
      ...tableSettings,
      columnVisibility: {
        ...tableSettings.columnVisibility,
        [column]: visible,
      },
    };
    await updateSettings(newSettings);
  };

  const updateRowHeight = async (height: number) => {
    const newSettings = {
      ...tableSettings,
      rowHeight: Math.max(30, Math.min(100, height)),
    };
    await updateSettings(newSettings);
  };

  const addCustomColumn = async (column: Omit<CustomColumn, 'id' | 'order'>) => {
    const newColumn: CustomColumn = {
      ...column,
      id: `custom_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      order: tableSettings.customColumns.length,
    };

    const newSettings = {
      ...tableSettings,
      customColumns: [...tableSettings.customColumns, newColumn],
      columnWidths: {
        ...tableSettings.columnWidths,
        [newColumn.id]: newColumn.width,
      },
      columnVisibility: {
        ...tableSettings.columnVisibility,
        [newColumn.id]: newColumn.visible,
      },
      filterSettings: {
        ...tableSettings.filterSettings,
        enabledFilters: {
          ...tableSettings.filterSettings.enabledFilters,
          [newColumn.id]: true,
        },
      },
    };

    await updateSettings(newSettings);
    return newColumn.id;
  };

  const updateCustomColumn = async (id: string, updates: Partial<CustomColumn>) => {
    const newSettings = {
      ...tableSettings,
      customColumns: tableSettings.customColumns.map(col =>
        col.id === id ? { ...col, ...updates } : col
      ),
    };
    await updateSettings(newSettings);
  };

  const deleteCustomColumn = async (id: string) => {
    const newColumnWidths = { ...tableSettings.columnWidths };
    const newColumnVisibility = { ...tableSettings.columnVisibility };
    const newEnabledFilters = { ...tableSettings.filterSettings.enabledFilters };
    delete newColumnWidths[id];
    delete newColumnVisibility[id];
    delete newEnabledFilters[id];

    const newSettings = {
      ...tableSettings,
      customColumns: tableSettings.customColumns.filter(col => col.id !== id),
      columnWidths: newColumnWidths,
      columnVisibility: newColumnVisibility,
      filterSettings: {
        ...tableSettings.filterSettings,
        enabledFilters: newEnabledFilters,
      },
    };

    await updateSettings(newSettings);
  };

  const reorderCustomColumns = async (startIndex: number, endIndex: number) => {
    const newColumns = [...tableSettings.customColumns];
    const [removed] = newColumns.splice(startIndex, 1);
    newColumns.splice(endIndex, 0, removed);
    
    const updatedColumns = newColumns.map((col, index) => ({
      ...col,
      order: index,
    }));

    const newSettings = {
      ...tableSettings,
      customColumns: updatedColumns,
    };

    await updateSettings(newSettings);
  };

  const toggleColumnVisibility = async (columnId: string) => {
    const newSettings = {
      ...tableSettings,
      columnVisibility: {
        ...tableSettings.columnVisibility,
        [columnId]: !tableSettings.columnVisibility[columnId as keyof ColumnVisibility],
      },
    };
    await updateSettings(newSettings);
  };

  const resetColumnToDefault = async (columnId: string) => {
    const defaultWidth = defaultTableSettings.columnWidths[columnId as keyof TableSettings['columnWidths']];
    if (defaultWidth) {
      const newSettings = {
        ...tableSettings,
        columnWidths: {
          ...tableSettings.columnWidths,
          [columnId]: defaultWidth,
        },
      };
      await updateSettings(newSettings);
    }
  };

  const resetToDefaults = async () => {
    await updateSettings(defaultTableSettings);
  };

  const updateFilterSettings = async (updates: Partial<FilterSettings>) => {
    const newSettings = {
      ...tableSettings,
      filterSettings: {
        ...tableSettings.filterSettings,
        ...updates,
      },
    };
    await updateSettings(newSettings);
  };

  const toggleFilterEnabled = async (filterKey: keyof FilterSettings['enabledFilters']) => {
    const newSettings = {
      ...tableSettings,
      filterSettings: {
        ...tableSettings.filterSettings,
        enabledFilters: {
          ...tableSettings.filterSettings.enabledFilters,
          [filterKey]: !tableSettings.filterSettings.enabledFilters[filterKey],
        },
      },
    };
    await updateSettings(newSettings);
  };

  const toggleCustomFilterEnabled = async (columnId: string) => {
    const newSettings = {
      ...tableSettings,
      filterSettings: {
        ...tableSettings.filterSettings,
        enabledFilters: {
          ...tableSettings.filterSettings.enabledFilters,
          [columnId]: !tableSettings.filterSettings.enabledFilters[columnId],
        },
      },
    };
    await updateSettings(newSettings);
  };

  return {
    tableSettings,
    loading,
    error,
    updateColumnWidth,
    updateColumnVisibility,
    updateRowHeight,
    addCustomColumn,
    updateCustomColumn,
    deleteCustomColumn,
    reorderCustomColumns,
    toggleColumnVisibility,
    resetColumnToDefault,
    resetToDefaults,
    updateFilterSettings,
    toggleFilterEnabled,
    toggleCustomFilterEnabled,
    refreshSettings: loadSettingsFromDatabase,
  };
};