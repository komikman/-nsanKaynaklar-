import React, { useState, useMemo } from 'react';
import { useCompanies } from '../hooks/useCompanies';
import { usePersonnel, personnelEvents } from '../hooks/usePersonnel';
import { CompanyForm } from './CompanyForm';
import { Company, CompanyStats } from '../types/Company';
import { 
  Building, 
  Plus, 
  Edit2, 
  Trash2, 
  Users, 
  UserCheck, 
  UserX, 
  Search,
  Phone,
  Mail,
  FileText,
  User,
  Calendar
} from 'lucide-react';

export const CompaniesPage: React.FC = () => {
  const { companies, loading, error, addCompany, updateCompany, deleteCompany } = useCompanies();
  const { personnel, personnelEventDispatcher } = usePersonnel();
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<Company | undefined>();
  const [searchTerm, setSearchTerm] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  // Listen for personnel changes to update company stats
  React.useEffect(() => {
    const handlePersonnelUpdate = () => {
      setRefreshKey(prev => prev + 1);
    };

    personnelEventDispatcher.addEventListener(personnelEvents.PERSONNEL_UPDATED, handlePersonnelUpdate);
    personnelEventDispatcher.addEventListener(personnelEvents.PERSONNEL_ADDED, handlePersonnelUpdate);
    personnelEventDispatcher.addEventListener(personnelEvents.PERSONNEL_DELETED, handlePersonnelUpdate);
    personnelEventDispatcher.addEventListener(personnelEvents.PERSONNEL_IMPORTED, handlePersonnelUpdate);

    return () => {
      personnelEventDispatcher.removeEventListener(personnelEvents.PERSONNEL_UPDATED, handlePersonnelUpdate);
      personnelEventDispatcher.removeEventListener(personnelEvents.PERSONNEL_ADDED, handlePersonnelUpdate);
      personnelEventDispatcher.removeEventListener(personnelEvents.PERSONNEL_DELETED, handlePersonnelUpdate);
      personnelEventDispatcher.removeEventListener(personnelEvents.PERSONNEL_IMPORTED, handlePersonnelUpdate);
    };
  }, [personnelEventDispatcher]);

  // Calculate company statistics
  const companyStats = useMemo(() => {
    const stats: { [companyName: string]: CompanyStats } = {};
    
    personnel.forEach(person => {
      if (!stats[person.firmaAdi]) {
        stats[person.firmaAdi] = {
          totalPersonnel: 0,
          activePersonnel: 0,
          inactivePersonnel: 0,
        };
      }
      
      stats[person.firmaAdi].totalPersonnel++;
      
      if (person.istenCikisTarihi) {
        stats[person.firmaAdi].inactivePersonnel++;
      } else {
        stats[person.firmaAdi].activePersonnel++;
      }
    });
    
    return stats;
  }, [personnel]);

  // Filter companies based on search term
  const filteredCompanies = useMemo(() => {
    return companies.filter(company =>
      company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.contactPerson?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      company.phone?.includes(searchTerm) ||
      company.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [companies, searchTerm]);

  const handleAddNew = () => {
    setEditingCompany(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (company: Company) => {
    setEditingCompany(company);
    setIsFormOpen(true);
  };

  const handleSave = (companyData: Omit<Company, 'id' | 'createdAt' | 'updatedAt'>) => {
    console.log('CompaniesPage handleSave called with:', companyData);
    
    const saveCompany = async () => {
      try {
        if (editingCompany) {
          console.log('Updating existing company:', editingCompany.id);
          await updateCompany(editingCompany.id, companyData);
        } else {
          console.log('Adding new company');
          await addCompany(companyData);
        }
        setIsFormOpen(false);
        setEditingCompany(undefined);
      } catch (err) {
        console.error('Error saving company:', err);
        alert('Firma kaydedilirken bir hata oluştu: ' + (err instanceof Error ? err.message : 'Bilinmeyen hata'));
      }
    };
    
    saveCompany();
  };

  const handleCancel = () => {
    setIsFormOpen(false);
    setEditingCompany(undefined);
  };

  const handleDelete = (company: Company) => {
    const stats = companyStats[company.name];
    if (stats && stats.totalPersonnel > 0) {
      alert(`Bu firma silinemez! ${stats.totalPersonnel} personel kaydı bu firmaya bağlı. Önce personel kayıtlarını silin veya başka firmaya taşıyın.`);
      return;
    }
    
    if (window.confirm(`"${company.name}" firmasını silmek istediğinizden emin misiniz?`)) {
      const deleteCompanyAsync = async () => {
        try {
          await deleteCompany(company.id);
        } catch (err) {
          console.error('Error deleting company:', err);
          alert('Firma silinirken bir hata oluştu: ' + (err instanceof Error ? err.message : 'Bilinmeyen hata'));
        }
      };
      deleteCompanyAsync();
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 p-2 rounded">
              <Building className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Firmalar</h1>
              <p className="text-gray-600">Firma bilgilerini yönetin ve personel istatistiklerini görüntüleyin</p>
            </div>
          </div>
          <button
            onClick={handleAddNew}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Yeni Firma</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Firma adı, yetkili kişi, telefon veya e-posta ile arayın..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Toplam Firma</p>
              <p className="text-3xl font-bold text-gray-900">{companies.length}</p>
            </div>
            <Building className="w-12 h-12 text-blue-600" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Toplam Personel</p>
              <p className="text-3xl font-bold text-gray-900">{personnel.length}</p>
            </div>
            <Users className="w-12 h-12 text-green-600" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Aktif Personel</p>
              <p className="text-3xl font-bold text-green-600">
                {personnel.filter(p => !p.istenCikisTarihi).length}
              </p>
            </div>
            <UserCheck className="w-12 h-12 text-green-600" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">İşten Ayrılan</p>
              <p className="text-3xl font-bold text-red-600">
                {personnel.filter(p => p.istenCikisTarihi).length}
              </p>
            </div>
            <UserX className="w-12 h-12 text-red-600" />
          </div>
        </div>
      </div>

      {/* Companies List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Firma Listesi</h2>
            {loading && (
              <div className="flex items-center space-x-2 text-blue-600">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <span className="text-sm">Yükleniyor...</span>
              </div>
            )}
            {error && (
              <div className="text-red-600 text-sm">
                Hata: {error}
              </div>
            )}
          </div>
        </div>
        
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-500">Firmalar yükleniyor...</p>
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <div className="text-red-500 mb-4">⚠️</div>
            <p className="text-red-600 mb-4">Firmalar yüklenirken hata oluştu:</p>
            <p className="text-sm text-gray-600 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Sayfayı Yenile
            </button>
          </div>
        ) : filteredCompanies.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {filteredCompanies.map((company) => {
              const stats = companyStats[company.name] || {
                totalPersonnel: 0,
                activePersonnel: 0,
                inactivePersonnel: 0,
              };
              
              return (
                <div key={company.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="bg-blue-100 p-2 rounded">
                          <Building className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{company.name}</h3>
                          {company.taxNumber && (
                            <p className="text-sm text-gray-600">Vergi No: {company.taxNumber}</p>
                          )}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                        {company.contactPerson && (
                          <div className="flex items-center space-x-2">
                            <User className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600">{company.contactPerson}</span>
                          </div>
                        )}
                        
                        {company.phone && (
                          <div className="flex items-center space-x-2">
                            <Phone className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600">{company.phone}</span>
                          </div>
                        )}
                        
                        {company.email && (
                          <div className="flex items-center space-x-2">
                            <Mail className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600">{company.email}</span>
                          </div>
                        )}
                        
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-600">
                            Kayıt: {formatDate(company.createdAt)}
                          </span>
                        </div>
                      </div>
                      
                      {company.address && (
                        <div className="mb-4">
                          <p className="text-sm text-gray-600">{company.address}</p>
                        </div>
                      )}
                      
                      {/* Personnel Statistics */}
                      <div className="flex items-center space-x-6">
                        <div className="flex items-center space-x-2">
                          <Users className="w-4 h-4 text-blue-600" />
                          <span className="text-sm font-medium text-gray-900">
                            Toplam: {stats.totalPersonnel}
                          </span>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <UserCheck className="w-4 h-4 text-green-600" />
                          <span className="text-sm font-medium text-green-600">
                            Aktif: {stats.activePersonnel}
                          </span>
                        </div>
                        
                        {stats.inactivePersonnel > 0 && (
                          <div className="flex items-center space-x-2">
                            <UserX className="w-4 h-4 text-red-600" />
                            <span className="text-sm font-medium text-red-600">
                              Ayrılan: {stats.inactivePersonnel}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={() => handleEdit(company)}
                        className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Düzenle"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(company)}
                        className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
                        title="Sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <Building className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">
              {searchTerm ? 'Arama kriterlerine uygun firma bulunamadı' : 'Henüz firma eklenmemiş'}
            </p>
            {!searchTerm && (
              <button
                onClick={handleAddNew}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                İlk Firmayı Ekle
              </button>
            )}
          </div>
        )}
      </div>

      {/* Company Form Modal */}
      <CompanyForm
        company={editingCompany}
        onSave={handleSave}
        onCancel={handleCancel}
        isOpen={isFormOpen}
      />
    </div>
  );
};