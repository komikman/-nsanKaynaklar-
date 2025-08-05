import React, { useState } from 'react';
import { Settings, RotateCcw, Save, Monitor, Sliders, Eye, EyeOff, Plus, Trash2, Edit3, GripVertical, Columns, Table, Palette, Database, Filter, Grid, List, BarChart3, X, Archive } from 'lucide-react';
import { useTableSettings } from '../hooks/useTableSettings';
import { BackupManager } from './BackupManager';
import { ProjectBackupManager } from './ProjectBackupManager';
import { TableSettings, ColumnVisibility, CustomColumn, FilterSettings } from '../types/Settings';

export const SettingsPage: React.FC = () => {
  const { 
    tableSettings, 
    loading: settingsLoading,
    error: settingsError,
    updateColumnWidth, 
    updateColumnVisibility, 
    updateRowHeight, 
    addCustomColumn,
    updateCustomColumn,
    deleteCustomColumn,
    toggleColumnVisibility,
    resetColumnToDefault,
    resetToDefaults,
    updateFilterSettings,
    toggleFilterEnabled,
    toggleCustomFilterEnabled
  } = useTableSettings();
  
  const [activeTab, setActiveTab] = useState('columns');
  const [showSaveMessage, setShowSaveMessage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showAddColumnForm, setShowAddColumnForm] = useState(false);
  const [editingColumn, setEditingColumn] = useState<CustomColumn | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [newColumn, setNewColumn] = useState<Omit<CustomColumn, 'id' | 'order'>>({
    name: '',
    label: '',
    type: 'text',
    required: false,
    width: 120,
    visible: true,
   });

   // Ayar değişikliklerini takip et ve kaydetme durumunu göster
   const handleSettingChange = async (updateFn: () => Promise<void>) => {
     setSaveStatus('saving');
     try {
       await updateFn();
       setSaveStatus('saved');
       setTimeout(() => setSaveStatus('idle'), 2000);
     } catch (error) {
       console.error('Ayar kaydetme hatası:', error);
       setSaveStatus('error');
       setTimeout(() => setSaveStatus('idle'), 3000);
     }
   };

  const columnLabels = {
    tcKimlikNo: 'T.C. Kimlik No',
    ad: 'Ad',
    soyad: 'Soyad',
    firmaAdi: 'Firma Adı',
    gorev: 'Görev',
    kartNo: 'Kart No',
    telefon: 'Telefon',
    kanGrubu: 'Kan Grubu',
    sgkMeslekAdi: 'SGK Meslek Adı',
    sgkIseGirisTarihi: 'SGK İşe Giriş Tarihi',
    istenCikisTarihi: 'İşten Çıkış Tarihi',
    istenCikisKodu: 'İşten Çıkış Kodu',
    kayitTarihi: 'Kayıt Tarihi',
    actions: 'İşlemler',
  };

  const dataTypeLabels = {
    text: 'Metin',
    number: 'Sayı',
    date: 'Tarih',
    select: 'Seçim Listesi',
    boolean: 'Evet/Hayır',
    email: 'E-posta',
    phone: 'Telefon',
  };

  const tabs = [
    { id: 'columns', label: 'Sütun Yönetimi', icon: Columns },
    { id: 'visibility', label: 'Görünürlük', icon: Eye },
    { id: 'backup', label: 'Yedekleme', icon: Database },
    { id: 'project-backup', label: 'Proje Yedeği', icon: Archive },
    { id: 'filters', label: 'Filtreleme', icon: Filter },
    { id: 'appearance', label: 'Görünüm', icon: Palette },
    { id: 'data', label: 'Veri Yönetimi', icon: Database },
  ];

  const handleAddColumn = () => {
    setSaving(true);
    if (!newColumn.name.trim() || !newColumn.label.trim()) {
      alert('Sütun adı ve etiketi zorunludur!');
      setSaving(false);
      return;
    }

    // Check for duplicate names
    const existingColumn = tableSettings.customColumns.find(col => col.name === newColumn.name);
    if (existingColumn) {
      alert('Bu sütun adı zaten kullanılıyor!');
      setSaving(false);
      return;
    }

    // Validate select options
    if (newColumn.type === 'select' && (!newColumn.options || newColumn.options.length === 0)) {
      alert('Seçim listesi türü için en az bir seçenek belirtmelisiniz!');
      setSaving(false);
      return;
    }

    addCustomColumn(newColumn).then(() => {
      setNewColumn({
        name: '',
        label: '',
        type: 'text',
        required: false,
        width: 120,
        visible: true,
      });
      setShowAddColumnForm(false);
      showSuccessMessage();
      setSaving(false);
    }).catch((err) => {
      console.error('Column add error:', err);
      alert('Sütun eklenirken hata oluştu: ' + err.message);
      setSaving(false);
    });
  };

  const handleEditColumn = (column: CustomColumn) => {
    setEditingColumn(column);
    setNewColumn({
      name: column.name,
      label: column.label,
      type: column.type,
      required: column.required,
      options: column.options || [],
      defaultValue: column.defaultValue,
      width: column.width,
      visible: column.visible,
    });
    setShowAddColumnForm(true);
  };

  const handleUpdateColumn = () => {
    if (!editingColumn) return;
    setSaving(true);
    
    if (!newColumn.name.trim() || !newColumn.label.trim()) {
      alert('Sütun adı ve etiketi zorunludur!');
      setSaving(false);
      return;
    }

    // Check for duplicate names (excluding current column)
    const existingColumn = tableSettings.customColumns.find(
      col => col.name === newColumn.name && col.id !== editingColumn.id
    );
    if (existingColumn) {
      alert('Bu sütun adı zaten kullanılıyor!');
      setSaving(false);
      return;
    }

    // Validate select options
    if (newColumn.type === 'select' && (!newColumn.options || newColumn.options.length === 0)) {
      alert('Seçim listesi türü için en az bir seçenek belirtmelisiniz!');
      setSaving(false);
      return;
    }

    updateCustomColumn(editingColumn.id, newColumn).then(() => {
      setNewColumn({
        name: '',
        label: '',
        type: 'text',
        required: false,
        width: 120,
        visible: true,
      });
      setEditingColumn(null);
      setShowAddColumnForm(false);
      showSuccessMessage();
      setSaving(false);
    }).catch((err) => {
      console.error('Column update error:', err);
      alert('Sütun güncellenirken hata oluştu: ' + err.message);
      setSaving(false);
    });
  };

  const handleDeleteColumn = (columnId: string) => {
    if (window.confirm('Bu özel sütunu silmek istediğinizden emin misiniz? Bu işlem geri alınamaz ve mevcut verileri siler.')) {
      setSaving(true);
      deleteCustomColumn(columnId).then(() => {
        showSuccessMessage();
        setSaving(false);
      }).catch((err) => {
        console.error('Column delete error:', err);
        alert('Sütun silinirken hata oluştu: ' + err.message);
        setSaving(false);
      });
    }
  };

  const handleCancelForm = () => {
    setShowAddColumnForm(false);
    setEditingColumn(null);
    setNewColumn({
      name: '',
      label: '',
      type: 'text',
      required: false,
      width: 120,
      visible: true,
    });
  };

  const showSuccessMessage = () => {
    setShowSaveMessage(true);
    setTimeout(() => setShowSaveMessage(false), 3000);
  };

  const handleSaveSettings = () => {
    showSuccessMessage();
  };

  const handleResetSettings = () => {
    if (window.confirm('Tüm ayarları varsayılan değerlere sıfırlamak istediğinizden emin misiniz?')) {
      setSaving(true);
      resetToDefaults().then(() => {
        showSuccessMessage();
        setSaving(false);
      }).catch((err) => {
        console.error('Reset settings error:', err);
        alert('Ayarlar sıfırlanırken hata oluştu: ' + err.message);
        setSaving(false);
      });
    }
  };

  const handleColumnWidthChange = (columnKey: string, width: number) => {
    const validWidth = Math.max(50, Math.min(500, width));
    updateColumnWidth(columnKey as keyof TableSettings['columnWidths'], validWidth).catch((err) => {
      console.error('Column width update error:', err);
    });
  };

  const handleVisibilityToggle = (columnKey: string) => {
    updateColumnVisibility(
      columnKey as keyof ColumnVisibility, 
      !tableSettings.columnVisibility[columnKey as keyof ColumnVisibility]
    ).catch((err) => {
      console.error('Visibility toggle error:', err);
    });
  };

  const renderColumnForm = () => (
    <div className="bg-white p-4 rounded-lg border border-gray-200 mb-4">
      <h3 className="text-lg font-medium text-gray-900 mb-4">
        {editingColumn ? 'Sütunu Düzenle' : 'Yeni Sütun Ekle'}
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Sütun Adı *</label>
          <input
            type="text"
            value={newColumn.name}
            onChange={(e) => setNewColumn(prev => ({ 
              ...prev, 
              name: e.target.value.replace(/[^a-zA-Z0-9_]/g, '') 
            }))}
            placeholder="ornek_sutun"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-gray-500 mt-1">Sadece harf, rakam ve _ kullanın</p>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Görünen Ad *</label>
          <input
            type="text"
            value={newColumn.label}
            onChange={(e) => setNewColumn(prev => ({ ...prev, label: e.target.value }))}
            placeholder="Örnek Sütun"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Veri Türü</label>
          <select
            value={newColumn.type}
            onChange={(e) => setNewColumn(prev => ({ 
              ...prev, 
              type: e.target.value as CustomColumn['type'],
              options: e.target.value === 'select' ? prev.options : undefined
            }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {Object.entries(dataTypeLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Genişlik (px)</label>
          <input
            type="number"
            min="50"
            max="500"
            value={newColumn.width}
            onChange={(e) => setNewColumn(prev => ({ 
              ...prev, 
              width: Math.max(50, Math.min(500, parseInt(e.target.value) || 120))
            }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>
      
      {newColumn.type === 'select' && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Seçenekler (virgülle ayırın) *</label>
          <input
            type="text"
            value={newColumn.options?.join(', ') || ''}
            onChange={(e) => setNewColumn(prev => ({ 
              ...prev, 
              options: e.target.value.split(',').map(opt => opt.trim()).filter(Boolean)
            }))}
            placeholder="Seçenek 1, Seçenek 2, Seçenek 3"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-gray-500 mt-1">
            Mevcut seçenekler: {newColumn.options?.length || 0}
          </p>
        </div>
      )}
      
      <div className="flex items-center space-x-6 mb-4">
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={newColumn.required}
            onChange={(e) => setNewColumn(prev => ({ ...prev, required: e.target.checked }))}
            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
          />
          <span className="text-sm text-gray-700">Zorunlu Alan</span>
        </label>
        
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={newColumn.visible}
            onChange={(e) => setNewColumn(prev => ({ ...prev, visible: e.target.checked }))}
            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
          />
          <span className="text-sm text-gray-700">Görünür</span>
        </label>
      </div>
      
      <div className="flex items-center justify-end space-x-3">
        <button
          onClick={handleCancelForm}
          className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
        >
          İptal
        </button>
        <button
          onClick={editingColumn ? handleUpdateColumn : handleAddColumn}
          disabled={saving}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          {saving ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              <span>Kaydediliyor...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>{editingColumn ? 'Güncelle' : 'Sütun Ekle'}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  const renderColumnsTab = () => (
    <div className="space-y-6">
      {/* Add New Column Button */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Sütun Yönetimi</h2>
          <p className="text-sm text-gray-600">Tablo sütunlarını yönetin ve özel sütunlar ekleyin</p>
        </div>
        <button
          onClick={() => {
            setEditingColumn(null);
            setNewColumn({
              name: '',
              label: '',
              type: 'text',
              required: false,
              width: 120,
              visible: true,
            });
            setShowAddColumnForm(!showAddColumnForm);
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni Sütun Ekle</span>
        </button>
      </div>

      {/* Add/Edit Column Form */}
      {showAddColumnForm && renderColumnForm()}

      {/* Default Columns */}
      <div className="bg-blue-50 p-6 rounded-lg">
        <div className="flex items-center space-x-2 mb-4">
          <Table className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900">Varsayılan Sütunlar</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(columnLabels).map(([columnKey, label]) => {
            const isVisible = tableSettings.columnVisibility[columnKey as keyof ColumnVisibility];
            const currentWidth = tableSettings.columnWidths[columnKey as keyof TableSettings['columnWidths']];
            
            return (
              <div key={columnKey} className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200">
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => handleVisibilityToggle(columnKey)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    title={isVisible ? 'Gizle' : 'Göster'}
                  >
                    {isVisible ? (
                      <Eye className="w-5 h-5 text-green-600" />
                    ) : (
                      <EyeOff className="w-5 h-5 text-gray-400" />
                    )}
                  </button>
                  <div>
                    <div className="font-medium text-sm text-gray-900">{label}</div>
                    <div className="text-xs text-gray-500">
                      Durum: {isVisible ? 'Görünür' : 'Gizli'} | Genişlik: {currentWidth}px
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    min="50"
                    max="500"
                    value={currentWidth}
                    onChange={(e) => handleColumnWidthChange(columnKey, parseInt(e.target.value) || 50)}
                    className="w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <button
                    onClick={() => resetColumnToDefault(columnKey)}
                    disabled={saving}
                    className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                    title="Varsayılana Sıfırla"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Custom Columns */}
      <div className="bg-indigo-50 p-6 rounded-lg">
        <div className="flex items-center space-x-2 mb-4">
          <Plus className="w-5 h-5 text-indigo-600" />
          <h3 className="text-lg font-semibold text-gray-900">Özel Sütunlar</h3>
          <span className="text-sm bg-indigo-100 text-indigo-600 px-2 py-1 rounded">
            {tableSettings.customColumns.length} sütun
          </span>
        </div>
        
        {tableSettings.customColumns.length > 0 ? (
          <div className="space-y-3">
            {tableSettings.customColumns
              .sort((a, b) => a.order - b.order)
              .map((column) => {
                const isVisible = tableSettings.columnVisibility[column.id];
                const currentWidth = tableSettings.columnWidths[column.id] || column.width;
                
                return (
                  <div key={column.id} className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200">
                    <div className="flex items-center space-x-3">
                      <GripVertical className="w-4 h-4 text-gray-400" />
                      <button
                        onClick={() => toggleColumnVisibility(column.id)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        title={isVisible ? 'Gizle' : 'Göster'}
                      >
                        {isVisible ? (
                          <Eye className="w-5 h-5 text-green-600" />
                        ) : (
                          <EyeOff className="w-5 h-5 text-gray-400" />
                        )}
                      </button>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-sm text-gray-900">{column.label}</span>
                          <span className="text-xs bg-indigo-100 text-indigo-600 px-2 py-1 rounded">
                            {dataTypeLabels[column.type]}
                          </span>
                          {column.required && (
                            <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded">Zorunlu</span>
                          )}
                        </div>
                        <div className="text-xs text-gray-500">
                          Adı: {column.name} | Durum: {isVisible ? 'Görünür' : 'Gizli'} | Genişlik: {currentWidth}px
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        type="number"
                        min="50"
                        max="500"
                        value={currentWidth}
                        onChange={(e) => handleColumnWidthChange(column.id, parseInt(e.target.value) || 50)}
                        className="w-20 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                      <button
                        onClick={() => handleEditColumn(column)}
                        disabled={saving}
                        className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Düzenle"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteColumn(column.id)}
                        disabled={saving}
                        className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
                        title="Sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <Plus className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium mb-2">Henüz özel sütun eklenmemiş</p>
            <p className="text-sm">Yukarıdaki "Yeni Sütun Ekle" butonunu kullanarak başlayın</p>
          </div>
        )}
      </div>
    </div>
  );

  const renderVisibilityTab = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Sütun Görünürlük Ayarları</h2>
        <p className="text-sm text-gray-600">Tabloda hangi sütunların görüneceğini seçin</p>
      </div>

      {/* Default Columns Visibility */}
      <div className="bg-purple-50 p-6 rounded-lg">
        <div className="flex items-center space-x-2 mb-4">
          <Eye className="w-5 h-5 text-purple-600" />
          <h3 className="text-lg font-semibold text-gray-900">Varsayılan Sütunlar</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {Object.entries(columnLabels).map(([columnKey, label]) => {
            const isVisible = tableSettings.columnVisibility[columnKey as keyof ColumnVisibility];
            
            return (
              <div key={columnKey} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    id={`visibility-${columnKey}`}
                    checked={isVisible}
                    onChange={(e) => {
                      handleVisibilityToggle(columnKey);
                    }}
                    disabled={saving}
                    className="w-4 h-4 text-purple-600 bg-gray-100 border-gray-300 rounded focus:ring-purple-500"
                  />
                  <label htmlFor={`visibility-${columnKey}`} className="text-sm font-medium text-gray-700 cursor-pointer">
                    {label}
                  </label>
                </div>
                <div className="flex items-center space-x-2">
                  {isVisible ? (
                    <Eye className="w-4 h-4 text-green-600" />
                  ) : (
                    <EyeOff className="w-4 h-4 text-gray-400" />
                  )}
                  <span className="text-xs text-gray-500">
                    {tableSettings.columnWidths[columnKey as keyof TableSettings['columnWidths']]}px
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Custom Columns Visibility */}
      {tableSettings.customColumns.length > 0 && (
        <div className="bg-indigo-50 p-6 rounded-lg">
          <div className="flex items-center space-x-2 mb-4">
            <Plus className="w-5 h-5 text-indigo-600" />
            <h3 className="text-lg font-semibold text-gray-900">Özel Sütunlar</h3>
            <span className="text-sm bg-indigo-100 text-indigo-600 px-2 py-1 rounded">
              {tableSettings.customColumns.length} sütun
            </span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {tableSettings.customColumns
              .sort((a, b) => a.order - b.order)
              .map((column) => {
                const isVisible = tableSettings.columnVisibility[column.id];
                const currentWidth = tableSettings.columnWidths[column.id] || column.width;
                
                return (
                  <div key={column.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                    <div className="flex items-center space-x-3">
                      <input
                        type="checkbox"
                        id={`visibility-custom-${column.id}`}
                        checked={isVisible}
                        onChange={() => {
                          toggleColumnVisibility(column.id).catch((err) => {
                            console.error('Toggle visibility error:', err);
                          });
                        }}
                        disabled={saving}
                        className="w-4 h-4 text-indigo-600 bg-gray-100 border-gray-300 rounded focus:ring-indigo-500"
                      />
                      <label htmlFor={`visibility-custom-${column.id}`} className="text-sm font-medium text-gray-700 cursor-pointer">
                        {column.label}
                        <span className="ml-2 text-xs bg-indigo-100 text-indigo-600 px-1 py-0.5 rounded">
                          {dataTypeLabels[column.type]}
                        </span>
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      {isVisible ? (
                        <Eye className="w-4 h-4 text-green-600" />
                      ) : (
                        <EyeOff className="w-4 h-4 text-gray-400" />
                      )}
                      <span className="text-xs text-gray-500">{currentWidth}px</span>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Visibility Summary */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-yellow-800 mb-2">📊 Görünürlük Özeti:</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-yellow-700">Toplam Sütun:</span>
            <span className="ml-2 font-medium">{Object.keys(columnLabels).length + tableSettings.customColumns.length}</span>
          </div>
          <div>
            <span className="text-yellow-700">Görünür:</span>
            <span className="ml-2 font-medium text-green-600">
              {Object.values(tableSettings.columnVisibility).filter(Boolean).length}
            </span>
          </div>
          <div>
            <span className="text-yellow-700">Gizli:</span>
            <span className="ml-2 font-medium text-red-600">
              {Object.values(tableSettings.columnVisibility).filter(v => !v).length}
            </span>
          </div>
          <div>
            <span className="text-yellow-700">Özel Sütun:</span>
            <span className="ml-2 font-medium text-indigo-600">{tableSettings.customColumns.length}</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderFiltersTab = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Filtreleme Ayarları</h2>
        <p className="text-sm text-gray-600">Tablo filtreleme seçeneklerini yapılandırın</p>
      </div>

      {/* Filter Layout Settings */}
      <div className="bg-green-50 p-6 rounded-lg">
        <div className="flex items-center space-x-2 mb-4">
          <Filter className="w-5 h-5 text-green-600" />
          <h3 className="text-lg font-semibold text-gray-900">Filtreleme Düzeni</h3>
        </div>
        
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">Düzen Türü</h4>
            <div className="flex space-x-4">
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="filterLayout"
                  value="grid"
                  checked={tableSettings.filterSettings.filterLayout === 'grid'}
                  onChange={(e) => {
                    updateFilterSettings({ filterLayout: e.target.value as 'grid' | 'inline' }).catch((err) => {
                      console.error('Filter layout update error:', err);
                    });
                  }}
                  disabled={saving}
                  className="w-4 h-4 text-green-600 bg-gray-100 border-gray-300 focus:ring-green-500"
                />
                <span className="text-sm text-gray-700">Grid Düzeni (Ayrı Panel)</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="filterLayout"
                  value="inline"
                  checked={tableSettings.filterSettings.filterLayout === 'inline'}
                  onChange={(e) => {
                    updateFilterSettings({ filterLayout: e.target.value as 'grid' | 'inline' }).catch((err) => {
                      console.error('Filter layout update error:', err);
                    });
                  }}
                  disabled={saving}
                  className="w-4 h-4 text-green-600 bg-gray-100 border-gray-300 focus:ring-green-500"
                />
                <span className="text-sm text-gray-700">Satır Düzeni (Tablo İçinde)</span>
              </label>
            </div>
          </div>
          
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">Filtreleme Seçenekleri</h4>
            <div className="space-y-3">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={tableSettings.filterSettings.showFilterSummary}
                  onChange={(e) => {
                    updateFilterSettings({ showFilterSummary: e.target.checked }).catch((err) => {
                      console.error('Filter settings update error:', err);
                    });
                  }}
                  disabled={saving}
                  className="w-4 h-4 text-green-600 bg-gray-100 border-gray-300 rounded focus:ring-green-500"
                />
                <span className="text-sm text-gray-700">Filtre özetini göster</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={tableSettings.filterSettings.autoApplyFilters}
                  onChange={(e) => {
                    updateFilterSettings({ autoApplyFilters: e.target.checked }).catch((err) => {
                      console.error('Filter settings update error:', err);
                    });
                  }}
                  disabled={saving}
                  className="w-4 h-4 text-green-600 bg-gray-100 border-gray-300 rounded focus:ring-green-500"
                />
                <span className="text-sm text-gray-700">Filtreleri otomatik uygula</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Enabled Filters */}
      <div className="bg-blue-50 p-6 rounded-lg">
        <div className="flex items-center space-x-2 mb-4">
          <Settings className="w-5 h-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900">Aktif Filtreler</h3>
        </div>
        <p className="text-sm text-gray-600 mb-4">Hangi filtrelerin tabloda gösterileceğini seçin</p>
        
        {/* Default Filter Controls */}
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-700 mb-3">Varsayılan Filtreler</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {Object.entries({
              tcKimlikNo: 'T.C. Kimlik No',
              firmaAdi: 'Firma Adı',
              ad: 'Ad',
              soyad: 'Soyad',
              gorev: 'Görev',
              kartNo: 'Kart No',
              telefon: 'Telefon',
              kanGrubu: 'Kan Grubu',
              status: 'Durum (Aktif/Pasif)',
            }).map(([filterKey, label]) => {
              const isEnabled = tableSettings.filterSettings.enabledFilters[filterKey as keyof FilterSettings['enabledFilters']];
              
              return (
                <div key={filterKey} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id={`filter-${filterKey}`}
                      checked={isEnabled}
                      onChange={() => {
                        toggleFilterEnabled(filterKey as keyof FilterSettings['enabledFilters']).catch((err) => {
                          console.error('Toggle filter error:', err);
                        });
                      }}
                      disabled={saving}
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor={`filter-${filterKey}`} className="text-sm font-medium text-gray-700 cursor-pointer">
                      {label}
                    </label>
                  </div>
                  {isEnabled ? (
                    <Eye className="w-4 h-4 text-green-600" />
                  ) : (
                    <EyeOff className="w-4 h-4 text-gray-400" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
        
        {/* Custom Column Filters */}
        {tableSettings.customColumns.length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">Özel Sütun Filtreleri</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {/* Checkbox Column */}
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                <div className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={tableSettings.columnVisibility.selectCheckbox}
                    onChange={(e) => updateColumnVisibility('selectCheckbox', e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <div>
                    <p className="font-medium text-gray-900">Seçim Kutusu</p>
                    <p className="text-sm text-gray-600">Toplu işlemler için seçim kutucukları</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">Genişlik:</span>
                  <input
                    type="number"
                    min="30"
                    max="100"
                    value={tableSettings.columnWidths.selectCheckbox}
                    onChange={(e) => updateColumnWidth('selectCheckbox', parseInt(e.target.value))}
                    className="w-16 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-500">px</span>
                </div>
              </div>

              {tableSettings.customColumns.map((column) => (
                <div key={column.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                  <div className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      id={`filter-custom-${column.id}`}
                      checked={tableSettings.filterSettings.enabledFilters[column.id] || false}
                      onChange={() => {
                        toggleCustomFilterEnabled(column.id).catch((err) => {
                          console.error('Toggle custom filter error:', err);
                        });
                      }}
                      disabled={saving}
                      className="w-4 h-4 text-indigo-600 bg-gray-100 border-gray-300 rounded focus:ring-indigo-500"
                    />
                    <label htmlFor={`filter-custom-${column.id}`} className="text-sm font-medium text-gray-700 cursor-pointer">
                      {column.label}
                      <span className="ml-2 text-xs bg-indigo-100 text-indigo-600 px-1 py-0.5 rounded">
                        {dataTypeLabels[column.type]}
                      </span>
                    </label>
                  </div>
                  {tableSettings.filterSettings.enabledFilters[column.id] ? (
                    <Eye className="w-4 h-4 text-green-600" />
                  ) : (
                    <EyeOff className="w-4 h-4 text-gray-400" />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Filter Summary */}
        <div className="mt-6 p-4 bg-white rounded-lg border border-gray-200">
          <h4 className="text-sm font-medium text-gray-900 mb-2">📊 Filtre Özeti:</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Toplam Filtre:</span>
              <span className="ml-2 font-medium">
                {Object.keys(tableSettings.filterSettings.enabledFilters).length}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Aktif:</span>
              <span className="ml-2 font-medium text-green-600">
                {Object.values(tableSettings.filterSettings.enabledFilters).filter(Boolean).length}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Düzen:</span>
              <span className="ml-2 font-medium text-blue-600">
                {tableSettings.filterSettings.filterLayout === 'grid' ? 'Grid' : 'Satır'}
              </span>
            </div>
            <div>
              <span className="text-gray-600">Otomatik:</span>
              <span className="ml-2 font-medium text-purple-600">
                {tableSettings.filterSettings.autoApplyFilters ? 'Evet' : 'Hayır'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAppearanceTab = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Görünüm Ayarları</h2>
        <p className="text-sm text-gray-600">Tablo görünümünü özelleştirin</p>
      </div>

      <div className="bg-gray-50 p-6 rounded-lg">
        <div className="flex items-center space-x-2 mb-4">
          <Monitor className="w-5 h-5 text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-900">Tablo Görünüm Ayarları</h3>
        </div>

        <div className="space-y-6">
          {/* Row Height */}
          <div>
            <div className="flex items-center space-x-2 mb-3">
              <h4 className="text-sm font-medium text-gray-700">Satır Yüksekliği</h4>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <label className="text-sm text-gray-600">Yükseklik:</label>
                <input
                  type="number"
                  min="30"
                  max="100"
                  value={tableSettings.rowHeight}
                  onChange={(e) => {
                    updateRowHeight(parseInt(e.target.value) || 30).catch((err) => {
                      console.error('Row height update error:', err);
                    });
                  }}
                  disabled={saving}
                  className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-500">px</span>
              </div>
              <div className="text-xs text-gray-500">
                (Min: 30px, Max: 100px, Mevcut: {tableSettings.rowHeight}px)
              </div>
            </div>
            
            {/* Row Height Preview */}
            <div className="mt-4 p-4 bg-white rounded-lg border border-gray-200">
              <h5 className="text-sm font-medium text-gray-700 mb-2">Önizleme:</h5>
              <div className="border border-gray-300 rounded">
                <div
                  className="px-4 py-2 bg-gray-50 border-b border-gray-300 flex items-center"
                  style={{ height: `${Math.max(30, tableSettings.rowHeight)}px` }}
                >
                  <span className="text-sm text-gray-700">Örnek satır ({tableSettings.rowHeight}px)</span>
                </div>
                <div 
                  className="px-4 py-2 flex items-center"
                  style={{ height: `${Math.max(30, tableSettings.rowHeight)}px` }}
                >
                  <span className="text-sm text-gray-600">Bu yükseklikte görünecek</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderDataTab = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Veri Yönetimi</h2>
        <p className="text-sm text-gray-600">Sistem ayarlarını yönetin</p>
      </div>

      {/* Database Status */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-blue-800 mb-2">💾 Veri Saklama Durumu:</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-blue-700">Veritabanı:</span>
            <span className="ml-2 font-medium text-green-600">
              {settingsError ? (
                <span className="text-red-600">Bağlantı Hatası ❌</span>
              ) : (
                'Bağlı ✅'
              )}
            </span>
          </div>
          <div>
            <span className="text-blue-700">Yedekleme:</span>
            <span className="ml-2 font-medium text-blue-600">localStorage ✅</span>
          </div>
          <div>
            <span className="text-blue-700">Durum:</span>
            <span className="ml-2 font-medium text-purple-600">
              {saving ? 'Kaydediliyor...' : 'Hazır'}
            </span>
          </div>
        </div>
        <div className="mt-3 p-2 bg-white rounded border">
          <p className="text-xs text-blue-600">
            <strong>Nasıl Çalışır:</strong> Ayarlar önce Supabase veritabanına kaydedilir. 
            Bağlantı sorunu olursa localStorage yedek olarak kullanılır.
          </p>
          {settingsError && (
            <p className="text-xs text-red-600 mt-1">
              <strong>Mevcut Durum:</strong> Veritabanı bağlantısı yok, localStorage kullanılıyor.
            </p>
          )}
        </div>
      </div>

      <div className="bg-red-50 p-6 rounded-lg">
        <div className="flex items-center space-x-2 mb-4">
          <Database className="w-5 h-5 text-red-600" />
          <h3 className="text-lg font-semibold text-gray-900">Ayarları Sıfırla</h3>
        </div>
        
        <div className="space-y-4">
          <div className="p-4 bg-white rounded-lg border border-gray-200">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Tüm Ayarları Sıfırla</h4>
            <p className="text-sm text-gray-600 mb-4">
              Bu işlem tüm sütun ayarlarını, görünürlük tercihlerini, filtreleme ayarlarını ve özel sütunları siler.
            </p>
            <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-4">
              <p className="text-sm text-yellow-800">
                <strong>⚠️ Uyarı:</strong> Bu işlem geri alınamaz! Tüm özel sütunlar ve ayarlar silinecek.
              </p>
            </div>
            <button
              onClick={handleResetSettings}
              disabled={saving}
              className="px-4 py-2 text-red-700 bg-red-100 hover:bg-red-200 rounded-lg transition-colors flex items-center space-x-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Varsayılana Sıfırla</span>
            </button>
          </div>

          {/* Current Settings Summary */}
          <div className="p-4 bg-white rounded-lg border border-gray-200">
            <h4 className="text-sm font-medium text-gray-900 mb-3">Mevcut Ayarlar Özeti</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Özel Sütun Sayısı:</p>
                <p className="font-medium text-indigo-600">{tableSettings.customColumns.length}</p>
              </div>
              <div>
                <p className="text-gray-600">Görünür Sütun Sayısı:</p>
                <p className="font-medium text-green-600">
                  {Object.values(tableSettings.columnVisibility).filter(Boolean).length}
                </p>
              </div>
              <div>
                <p className="text-gray-600">Aktif Filtre Sayısı:</p>
                <p className="font-medium text-blue-600">
                  {Object.values(tableSettings.filterSettings.enabledFilters).filter(Boolean).length}
                </p>
              </div>
              <div>
                <p className="text-gray-600">Satır Yüksekliği:</p>
                <p className="font-medium text-gray-600">{tableSettings.rowHeight}px</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-100 p-2 rounded">
                <Settings className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Sistem Ayarları</h1>
                <p className="text-gray-600">Personel listesi ve sistem ayarlarını düzenleyin</p>
              </div>
            </div>
            
            {/* Quick Stats */}
            <div className="text-right text-sm text-gray-600">
              <p>Özel Sütun: <span className="font-medium text-indigo-600">{tableSettings.customColumns.length}</span></p>
              <p>Görünür: <span className="font-medium text-green-600">{Object.values(tableSettings.columnVisibility).filter(Boolean).length}</span></p>
            </div>
          </div>
        </div>

        {/* Save Message */}
        {showSaveMessage && (
          <div className="mx-6 mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center space-x-2">
              <Save className="w-5 h-5 text-green-600" />
              <span className="text-green-800 font-medium">Ayarlar başarıyla kaydedildi!</span>
            </div>
          </div>
        )}

        {/* Loading State */}
        {settingsLoading && (
          <div className="mx-6 mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              <span className="text-blue-800">Ayarlar yükleniyor...</span>
            </div>
          </div>
        )}

        {/* Error State */}
        {settingsError && (
          <div className="mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center space-x-2">
              <span className="text-red-600">⚠️</span>
              <div className="flex-1">
                <span className="text-red-800 font-medium">Ayarlar yüklenirken hata:</span>
                <p className="text-red-700 text-sm mt-1">{settingsError}</p>
                <p className="text-red-600 text-xs mt-2">
                  💡 Çözüm: Supabase bağlantınızı kontrol edin veya ayarlar localStorage'dan yüklenecek
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Saving State */}
        {saving && (
          <div className="mx-6 mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-600"></div>
              <span className="text-yellow-800">Ayarlar kaydediliyor...</span>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6" aria-label="Tabs">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'columns' && renderColumnsTab()}
          {activeTab === 'visibility' && renderVisibilityTab()}
          {activeTab === 'filters' && renderFiltersTab()}
          {activeTab === 'backup' && <BackupManager />}
          {activeTab === 'project-backup' && <ProjectBackupManager />}
          {activeTab === 'appearance' && renderAppearanceTab()}
          {activeTab === 'data' && renderDataTab()}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-lg">
          <div className="text-sm text-gray-600">
            Ayarlar otomatik olarak kaydedilir
            {saveStatus !== 'idle' && (
              <div className={`mt-2 text-sm ${
                saveStatus === 'saving' ? 'text-blue-600' :
                saveStatus === 'saved' ? 'text-green-600' :
                'text-red-600'
              }`}>
                {saveStatus === 'saving' && '💾 Kaydediliyor...'}
                {saveStatus === 'saved' && '✅ Kaydedildi'}
                {saveStatus === 'error' && '❌ Kaydetme hatası'}
              </div>
            )}
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => handleSettingChange(resetToDefaults)}
              disabled={saving}
              className="px-4 py-2 text-red-700 bg-red-100 hover:bg-red-200 rounded-lg transition-colors flex items-center space-x-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Sıfırla</span>
            </button>
            <button
              onClick={handleSaveSettings}
              disabled={saving}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Kaydediliyor...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Ayarları Kaydet</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};