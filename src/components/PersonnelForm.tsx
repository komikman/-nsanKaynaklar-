import React, { useState, useEffect } from 'react';
import { Personnel } from '../types/Personnel';
import { useCompanies, companyEvents } from '../hooks/useCompanies';
import { useTableSettings } from '../hooks/useTableSettings';
import { X, Save, User, Building, Calendar, Phone, Heart, Briefcase } from 'lucide-react';

interface PersonnelFormProps {
  personnel?: Personnel;
  onSave: (personnel: Omit<Personnel, 'id'>) => void;
  onCancel: () => void;
  isOpen: boolean;
}

export const PersonnelForm: React.FC<PersonnelFormProps> = ({
  personnel,
  onSave,
  onCancel,
  isOpen,
}) => {
  const { companies, companyEventDispatcher } = useCompanies();
  const { tableSettings } = useTableSettings();
  const [refreshKey, setRefreshKey] = useState(0);
  const [formData, setFormData] = useState({
    firmaAdi: '',
    tcKimlikNo: '',
    ad: '',
    soyad: '',
    gorev: '',
    kartNo: '',
    dogumTarihi: '',
    kanGrubu: '',
    telefon: '',
    sgkMeslekKodu: '',
    sgkMeslekAdi: '',
    sgkIseGirisTarihi: '',
    istenCikisTarihi: '',
    istenCikisKodu: '',
    kayitTarihi: '',
    customFields: {} as { [key: string]: any },
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Listen for company changes to update dropdown
  useEffect(() => {
    const handleCompanyUpdate = () => {
      setRefreshKey(prev => prev + 1);
    };

    companyEventDispatcher.addEventListener(companyEvents.COMPANY_UPDATED, handleCompanyUpdate);
    companyEventDispatcher.addEventListener(companyEvents.COMPANY_ADDED, handleCompanyUpdate);
    companyEventDispatcher.addEventListener(companyEvents.COMPANY_DELETED, handleCompanyUpdate);

    return () => {
      companyEventDispatcher.removeEventListener(companyEvents.COMPANY_UPDATED, handleCompanyUpdate);
      companyEventDispatcher.removeEventListener(companyEvents.COMPANY_ADDED, handleCompanyUpdate);
      companyEventDispatcher.removeEventListener(companyEvents.COMPANY_DELETED, handleCompanyUpdate);
    };
  }, [companyEventDispatcher]);

  useEffect(() => {
    if (personnel) {
      setFormData({
        firmaAdi: personnel.firmaAdi,
        tcKimlikNo: personnel.tcKimlikNo,
        ad: personnel.ad,
        soyad: personnel.soyad,
        gorev: personnel.gorev,
        kartNo: personnel.kartNo,
        dogumTarihi: personnel.dogumTarihi,
        kanGrubu: personnel.kanGrubu,
        telefon: personnel.telefon,
        sgkMeslekKodu: personnel.sgkMeslekKodu,
        sgkMeslekAdi: personnel.sgkMeslekAdi,
        sgkIseGirisTarihi: personnel.sgkIseGirisTarihi,
        istenCikisTarihi: personnel.istenCikisTarihi || '',
        istenCikisKodu: personnel.istenCikisKodu || '',
        kayitTarihi: personnel.kayitTarihi,
        customFields: personnel.customFields || {},
      });
    } else {
      const today = new Date().toISOString().split('T')[0];
      const initialCustomFields: { [key: string]: any } = {};
      
      // Initialize custom fields with default values
      tableSettings.customColumns.forEach(column => {
        initialCustomFields[column.id] = column.defaultValue || '';
      });
      
      setFormData({
        firmaAdi: '',
        tcKimlikNo: '',
        ad: '',
        soyad: '',
        gorev: '',
        kartNo: '',
        dogumTarihi: '',
        kanGrubu: '',
        telefon: '',
        sgkMeslekKodu: '',
        sgkMeslekAdi: '',
        sgkIseGirisTarihi: today,
        istenCikisTarihi: '',
        istenCikisKodu: '',
        kayitTarihi: today,
        customFields: initialCustomFields,
      });
    }
    setErrors({});
  }, [personnel]);

  // Update custom fields when tableSettings change
  useEffect(() => {
    if (!personnel) {
      const initialCustomFields: { [key: string]: any } = {};
      
      // Initialize custom fields with default values
      tableSettings.customColumns.forEach(column => {
        initialCustomFields[column.id] = column.defaultValue || '';
      });
      
      setFormData(prev => ({
        ...prev,
        customFields: initialCustomFields,
      }));
    }
  }, [tableSettings.customColumns, personnel]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Zorunlu alanlar
    if (!formData.firmaAdi.trim()) newErrors.firmaAdi = 'Firma Adı zorunludur';
    if (!formData.tcKimlikNo.trim()) newErrors.tcKimlikNo = 'T.C. Kimlik No zorunludur';
    if (!formData.ad.trim()) newErrors.ad = 'Ad zorunludur';
    if (!formData.soyad.trim()) newErrors.soyad = 'Soyad zorunludur';
    if (!formData.gorev.trim()) newErrors.gorev = 'Görev zorunludur';

    // T.C. Kimlik No kontrolü (11 haneli sayı)
    if (formData.tcKimlikNo && (formData.tcKimlikNo.length !== 11 || !/^\d+$/.test(formData.tcKimlikNo))) {
      newErrors.tcKimlikNo = 'T.C. Kimlik No 11 haneli sayı olmalıdır';
    }

    // Custom field validation
    tableSettings.customColumns.forEach(column => {
      if (column.required && !formData.customFields[column.id]) {
        newErrors[`custom_${column.id}`] = `${column.label} zorunludur`;
      }
      
      // Type-specific validation
      const value = formData.customFields[column.id];
      if (value) {
        switch (column.type) {
          case 'email':
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
              newErrors[`custom_${column.id}`] = 'Geçerli bir e-posta adresi girin';
            }
            break;
          case 'phone':
            if (!/^[\d\s\-\(\)\+]+$/.test(value)) {
              newErrors[`custom_${column.id}`] = 'Geçerli bir telefon numarası girin';
            }
            break;
          case 'number':
            if (isNaN(Number(value))) {
              newErrors[`custom_${column.id}`] = 'Geçerli bir sayı girin';
            }
            break;
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      onSave(formData);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // T.C. Kimlik No için sadece sayı girişi
    if (name === 'tcKimlikNo' && value && !/^\d*$/.test(value)) {
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleCustomFieldChange = (columnId: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      customFields: {
        ...prev.customFields,
        [columnId]: value,
      },
    }));
    
    // Clear error when user starts typing
    const errorKey = `custom_${columnId}`;
    if (errors[errorKey]) {
      setErrors(prev => ({ ...prev, [errorKey]: '' }));
    }
  };

  const renderCustomField = (column: any) => {
    const value = formData.customFields[column.id] || '';
    const errorKey = `custom_${column.id}`;
    const hasError = !!errors[errorKey];

    switch (column.type) {
      case 'text':
      case 'email':
      case 'phone':
        return (
          <input
            type={column.type === 'email' ? 'email' : column.type === 'phone' ? 'tel' : 'text'}
            value={value}
            onChange={(e) => handleCustomFieldChange(column.id, e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              hasError ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder={`${column.label} girin`}
          />
        );
      
      case 'number':
        return (
          <input
            type="number"
            value={value}
            onChange={(e) => handleCustomFieldChange(column.id, e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              hasError ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder={`${column.label} girin`}
          />
        );
      
      case 'date':
        return (
          <input
            type="date"
            value={value}
            onChange={(e) => handleCustomFieldChange(column.id, e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              hasError ? 'border-red-500' : 'border-gray-300'
            }`}
          />
        );
      
      case 'select':
        return (
          <select
            value={value}
            onChange={(e) => handleCustomFieldChange(column.id, e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              hasError ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">{column.label} seçin</option>
            {column.options?.map((option: string) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        );
      
      case 'boolean':
        return (
          <select
            value={value}
            onChange={(e) => handleCustomFieldChange(column.id, e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              hasError ? 'border-red-500' : 'border-gray-300'
            }`}
          >
            <option value="">Seçin</option>
            <option value="true">Evet</option>
            <option value="false">Hayır</option>
          </select>
        );
      
      default:
        return null;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-5xl max-h-[95vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-xl">
          <div className="flex items-center space-x-3">
            <User className="w-6 h-6 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-900">
              {personnel ? 'Personel Bilgilerini Düzenle' : 'Yeni Personel Ekle'}
            </h2>
          </div>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Firma Bilgileri */}
          <div className="bg-blue-50 p-3 rounded-lg">
            <div className="flex items-center space-x-2 mb-3">
              <Building className="w-5 h-5 text-blue-600" />
              <h3 className="text-base font-semibold text-gray-900">Firma Bilgileri</h3>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Firma Adı *
              </label>
              <div className="relative">
                <input
                  type="text"
                  name="firmaAdi"
                  value={formData.firmaAdi}
                  onChange={handleChange}
                  list="companies-list"
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.firmaAdi ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Firma adı yazın veya listeden seçin"
                />
                <datalist id="companies-list">
                  {companies.map((company) => (
                    <option key={company.id} value={company.name} />
                  ))}
                </datalist>
              </div>
              {errors.firmaAdi && <p className="text-red-500 text-sm mt-1">{errors.firmaAdi}</p>}
              <p className="text-blue-600 text-sm mt-1">
                <Building className="w-4 h-4 inline mr-1" />
                Yeni firma adı yazarsanız otomatik oluşturulur
              </p>
            </div>
          </div>

          {/* Kişisel Bilgiler */}
          <div className="bg-green-50 p-3 rounded-lg">
            <div className="flex items-center space-x-2 mb-3">
              <User className="w-5 h-5 text-green-600" />
              <h3 className="text-base font-semibold text-gray-900">Kişisel Bilgiler</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  T.C. Kimlik No *
                </label>
                <input
                  type="text"
                  name="tcKimlikNo"
                  value={formData.tcKimlikNo}
                  onChange={handleChange}
                  maxLength={11}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.tcKimlikNo ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="12345678901"
                />
                {errors.tcKimlikNo && <p className="text-red-500 text-sm mt-1">{errors.tcKimlikNo}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Doğum Tarihi
                </label>
                <input
                  type="date"
                  name="dogumTarihi"
                  value={formData.dogumTarihi}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kart No
                </label>
                <input
                  type="text"
                  name="kartNo"
                  value={formData.kartNo}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Personel kart numarası"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ad *
                </label>
                <input
                  type="text"
                  name="ad"
                  value={formData.ad}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.ad ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Adını girin"
                />
                {errors.ad && <p className="text-red-500 text-sm mt-1">{errors.ad}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Soyad *
                </label>
                <input
                  type="text"
                  name="soyad"
                  value={formData.soyad}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.soyad ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Soyadını girin"
                />
                {errors.soyad && <p className="text-red-500 text-sm mt-1">{errors.soyad}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kan Grubu
                </label>
                <select
                  name="kanGrubu"
                  value={formData.kanGrubu}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Kan grubu seçin</option>
                  <option value="A Rh+">A Rh+</option>
                  <option value="A Rh-">A Rh-</option>
                  <option value="B Rh+">B Rh+</option>
                  <option value="B Rh-">B Rh-</option>
                  <option value="AB Rh+">AB Rh+</option>
                  <option value="AB Rh-">AB Rh-</option>
                  <option value="0 Rh+">0 Rh+</option>
                  <option value="0 Rh-">0 Rh-</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Telefon
                </label>
                <input
                  type="tel"
                  name="telefon"
                  value={formData.telefon}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0555 123 45 67"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Görev *
                </label>
                <input
                  type="text"
                  name="gorev"
                  value={formData.gorev}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.gorev ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Görevini girin"
                />
                {errors.gorev && <p className="text-red-500 text-sm mt-1">{errors.gorev}</p>}
              </div>
            </div>
          </div>

          {/* İş Bilgileri */}
          <div className="bg-orange-50 p-3 rounded-lg">
            <div className="flex items-center space-x-2 mb-3">
              <Briefcase className="w-5 h-5 text-orange-600" />
              <h3 className="text-base font-semibold text-gray-900">İş Bilgileri</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  SGK Meslek Kodu
                </label>
                <input
                  type="text"
                  name="sgkMeslekKodu"
                  value={formData.sgkMeslekKodu}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="SGK meslek kodu"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  SGK Meslek Adı
                </label>
                <input
                  type="text"
                  name="sgkMeslekAdi"
                  value={formData.sgkMeslekAdi}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="SGK meslek adı"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  SGK İşe Giriş Tarihi
                </label>
                <input
                  type="date"
                  name="sgkIseGirisTarihi"
                  value={formData.sgkIseGirisTarihi}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  İşten Çıkış Tarihi
                </label>
                <input
                  type="date"
                  name="istenCikisTarihi"
                  value={formData.istenCikisTarihi}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  İşten Çıkış Kodu
                </label>
                <input
                  type="text"
                  name="istenCikisKodu"
                  value={formData.istenCikisKodu}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="İşten çıkış kodu"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kayıt Tarihi
                </label>
                <input
                  type="date"
                  name="kayitTarihi"
                  value={formData.kayitTarihi}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Custom Fields */}
          {tableSettings.customColumns.length > 0 && (
            <div className="bg-indigo-50 p-3 rounded-lg">
              <div className="flex items-center space-x-2 mb-3">
                <div className="w-5 h-5 bg-indigo-600 rounded flex items-center justify-center">
                  <span className="text-white text-xs font-bold">+</span>
                </div>
                <h3 className="text-base font-semibold text-gray-900">Özel Alanlar</h3>
                <span className="text-xs bg-indigo-100 text-indigo-600 px-2 py-1 rounded">
                  {tableSettings.customColumns.length} alan
                </span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {tableSettings.customColumns.map((column) => (
                  <div key={column.id}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {column.label} {column.required && <span className="text-red-500">*</span>}
                      <span className="ml-1 text-xs text-gray-500">({column.type})</span>
                    </label>
                    {renderCustomField(column)}
                    {errors[`custom_${column.id}`] && (
                      <p className="text-red-500 text-sm mt-1">{errors[`custom_${column.id}`]}</p>
                    )}
                  </div>
                ))}
              </div>
              
              {tableSettings.customColumns.length === 0 && (
                <div className="text-center py-4 text-gray-500">
                  <p className="text-sm">Henüz özel alan eklenmemiş</p>
                  <p className="text-xs">Ayarlar &gt; Sütun Yönetimi'nden yeni alan ekleyebilirsiniz</p>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              İptal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>{personnel ? 'Güncelle' : 'Kaydet'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};