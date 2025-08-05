import React, { useState } from 'react';
import { SimpleLoginPage } from './components/SimpleLoginPage';
import { ErrorDisplay } from './components/ErrorBoundary';
import { usePersonnel } from './hooks/usePersonnel';
import { Personnel } from './types/Personnel';
import { PersonnelForm } from './components/PersonnelForm';
import { PersonnelList } from './components/PersonnelList';
import { PersonnelDetail } from './components/PersonnelDetail';
import { CompaniesPage } from './components/CompaniesPage';
import { SettingsPage } from './components/SettingsPage';
import { DashboardPage } from './components/DashboardPage';
import { DatabaseTestPanel } from './components/DatabaseTestPanel';
import { 
  Users, 
  Building, 
  Settings, 
  BarChart3, 
  Database,
  Menu,
  X,
  Home
} from 'lucide-react';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [appLoading, setAppLoading] = useState(false);
  const [showConnectionTest, setShowConnectionTest] = useState(false);
  
  const { 
    personnel, 
    loading, 
    error, 
    addPersonnel, 
    updatePersonnel, 
    deletePersonnel, 
    importPersonnel,
    refreshPersonnel
  } = usePersonnel();
  
  const [currentView, setCurrentView] = useState('dashboard');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [editingPersonnel, setEditingPersonnel] = useState<Personnel | undefined>();
  const [viewingPersonnel, setViewingPersonnel] = useState<Personnel | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  console.log('🔍 App render - isLoggedIn:', isLoggedIn, 'currentView:', currentView, 'personnel count:', personnel.length);

  // Show connection error if there's a fetch error
  if (error && error.includes('fetch')) {
    return (
      <div className="min-h-screen bg-gray-100 p-4">
        <div className="max-w-2xl mx-auto pt-20">
          <ErrorDisplay 
            error={error}
            type="network"
            onRetry={refreshPersonnel}
          />
          <div className="mt-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-800 text-sm">
                💡 Supabase bağlantısını kontrol edin veya "Connect to Supabase" butonunu kullanın.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }
  // Show simple login page if not logged in
  if (!isLoggedIn) {
    return (
      <SimpleLoginPage 
        onLogin={() => {
          console.log('🔄 Login başarılı, ana uygulamaya geçiliyor...');
          setAppLoading(true);
          setTimeout(() => {
            setIsLoggedIn(true);
            setAppLoading(false);
            console.log('✅ Ana uygulama yüklendi');
          }, 100);
        }} 
      />
    );
  }

  // Show loading screen while app is initializing
  if (appLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Uygulama Yükleniyor</h2>
          <p className="text-gray-600">Personel takip sistemi hazırlanıyor...</p>
        </div>
      </div>
    );
  }

  const handleAddNew = () => {
    setEditingPersonnel(undefined);
    setIsFormOpen(true);
  };

  const handleEdit = (personnel: Personnel) => {
    setEditingPersonnel(personnel);
    setIsFormOpen(true);
  };

  const handleView = (personnel: Personnel) => {
    setViewingPersonnel(personnel);
    setIsDetailOpen(true);
  };

  const handleSave = (personnelData: Omit<Personnel, 'id'>) => {
    const savePersonnel = async () => {
      try {
        if (editingPersonnel) {
          await updatePersonnel(editingPersonnel.id, personnelData);
        } else {
          await addPersonnel(personnelData);
        }
        setIsFormOpen(false);
        setEditingPersonnel(undefined);
      } catch (err) {
        console.error('Error saving personnel:', err);
        alert('Personel kaydedilirken bir hata oluştu: ' + (err instanceof Error ? err.message : 'Bilinmeyen hata'));
      }
    };
    
    savePersonnel();
  };

  const handleCancel = () => {
    setIsFormOpen(false);
    setEditingPersonnel(undefined);
  };

  const handleDelete = (id: string) => {
    const person = personnel.find(p => p.id === id);
    if (person && window.confirm(`${person.ad} ${person.soyad} adlı personeli silmek istediğinizden emin misiniz?`)) {
      const deletePersonnelAsync = async () => {
        try {
          await deletePersonnel(id);
        } catch (err) {
          console.error('Error deleting personnel:', err);
          alert('Personel silinirken bir hata oluştu: ' + (err instanceof Error ? err.message : 'Bilinmeyen hata'));
        }
      };
      deletePersonnelAsync();
    }
  };

  const handleImport = async (file: File) => {
    try {
      const text = await file.text();
      const lines = text.split('\n').filter(line => line.trim());
      
      if (lines.length < 2) {
        alert('CSV dosyası en az başlık satırı ve bir veri satırı içermelidir');
        return;
      }

      const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
      const rows = lines.slice(1);

      const importedPersonnel: Omit<Personnel, 'id'>[] = [];
      const errors: string[] = [];

      rows.forEach((row, index) => {
        try {
          const values = row.split(',').map(v => v.trim().replace(/"/g, ''));
          
          if (values.length < headers.length) {
            errors.push(`Satır ${index + 2}: Eksik veri`);
            return;
          }

          const personnel: Omit<Personnel, 'id'> = {
            firmaAdi: values[0] || '',
            tcKimlikNo: values[1] || '',
            ad: values[2] || '',
            soyad: values[3] || '',
            gorev: values[4] || '',
            kartNo: values[5] || '',
            dogumTarihi: values[6] || '',
            kanGrubu: values[7] || '',
            telefon: values[8] || '',
            sgkMeslekKodu: values[9] || '',
            sgkMeslekAdi: values[10] || '',
            sgkIseGirisTarihi: values[11] || new Date().toISOString().split('T')[0],
            istenCikisTarihi: values[12] || '',
            istenCikisKodu: values[13] || '',
            kayitTarihi: values[14] || new Date().toISOString().split('T')[0],
            customFields: {},
          };

          // Validation
          if (!personnel.firmaAdi || !personnel.tcKimlikNo || !personnel.ad || !personnel.soyad || !personnel.gorev) {
            errors.push(`Satır ${index + 2}: Zorunlu alanlar eksik`);
            return;
          }

          if (personnel.tcKimlikNo.length !== 11 || !/^\d+$/.test(personnel.tcKimlikNo)) {
            errors.push(`Satır ${index + 2}: T.C. Kimlik No geçersiz`);
            return;
          }

          importedPersonnel.push(personnel);
        } catch (err) {
          errors.push(`Satır ${index + 2}: ${err instanceof Error ? err.message : 'Bilinmeyen hata'}`);
        }
      });

      if (importedPersonnel.length === 0) {
        alert('Geçerli personel verisi bulunamadı');
        return;
      }

      const successCount = await importPersonnel(importedPersonnel);
      
      if (errors.length > 0) {
        alert(`${successCount} personel başarıyla eklendi. ${errors.length} hata oluştu:\n${errors.slice(0, 5).join('\n')}`);
      } else {
        alert(`${successCount} personel başarıyla içe aktarıldı!`);
      }
    } catch (err) {
      console.error('Import error:', err);
      alert('Dosya içe aktarılırken hata oluştu: ' + (err instanceof Error ? err.message : 'Bilinmeyen hata'));
    }
  };

  const handleBulkDelete = async (ids: string[]) => {
    if (window.confirm(`${ids.length} personeli silmek istediğinizden emin misiniz?`)) {
      try {
        for (const id of ids) {
          await deletePersonnel(id);
        }
        alert(`${ids.length} personel başarıyla silindi`);
      } catch (err) {
        console.error('Bulk delete error:', err);
        alert('Toplu silme işleminde hata oluştu');
      }
    }
  };

  const handleBulkCompanyChange = async (ids: string[], newCompany: string) => {
    if (window.confirm(`${ids.length} personelin firmasını ${newCompany} olarak değiştirmek istediğinizden emin misiniz?`)) {
      try {
        for (const id of ids) {
          const person = personnel.find(p => p.id === id);
          if (person) {
            await updatePersonnel(id, { ...person, firmaAdi: newCompany });
          }
        }
        alert(`${ids.length} personelin firma bilgisi güncellendi`);
      } catch (err) {
        console.error('Bulk company change error:', err);
        alert('Toplu firma değiştirme işleminde hata oluştu');
      }
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Kontrol Paneli', icon: Home },
    { id: 'personnel', label: 'Kişiler', icon: Users },
    { id: 'companies', label: 'Firmalar', icon: Building },
    { id: 'data', label: 'Veri Yönetimi', icon: Database },
    { id: 'settings', label: 'Ayarlar', icon: Settings },
  ];

  const renderContent = () => {
    console.log('🎯 Render content called, currentView:', currentView);
    
    try {
      switch (currentView) {
        case 'dashboard':
          console.log('📊 Rendering dashboard with', personnel.length, 'personnel');
          return (
            <DashboardPage 
              personnel={personnel} 
              refreshKey={Date.now()}
              onViewChange={setCurrentView}
            />
          );
        case 'personnel':
          console.log('👥 Rendering personnel list with', personnel.length, 'personnel');
          return (
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="bg-blue-100 p-2 rounded">
                      <Users className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h1 className="text-2xl font-bold text-gray-900">Personel Yönetimi</h1>
                      <p className="text-gray-600">Personel bilgilerini görüntüleyin ve yönetin</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <PersonnelList
                personnel={personnel}
                loading={loading}
                error={error}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onView={handleView}
                onImport={handleImport}
                onAddNew={handleAddNew}
                onBulkDelete={handleBulkDelete}
                onBulkCompanyChange={handleBulkCompanyChange}
              />
            </div>
          );
        case 'companies':
          console.log('🏢 Rendering companies page');
          return <CompaniesPage />;
        case 'data':
          console.log('💾 Rendering data page');
          return <DatabaseTestPanel />;
        case 'settings':
          console.log('⚙️ Rendering settings page');
          return <SettingsPage />;
        default:
          console.log('🏠 Rendering default dashboard');
          return (
            <DashboardPage 
              personnel={personnel} 
              refreshKey={Date.now()}
              onViewChange={setCurrentView}
            />
          );
      }
    } catch (error) {
      console.error('❌ Render content error:', error);
      return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center">
          <div className="text-center">
            <div className="bg-red-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <span className="text-red-600 text-2xl">⚠️</span>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Render Hatası</h2>
            <p className="text-gray-600 mb-4">Sayfa yüklenirken bir hata oluştu.</p>
            <button 
              onClick={() => setCurrentView('dashboard')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Ana Sayfaya Dön
            </button>
          </div>
        </div>
      );
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex items-center justify-between h-16 px-6 border-b border-gray-200">
          <h1 className="text-xl font-bold text-gray-900">Personel Takip</h1>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <nav className="mt-6 px-3">
          <div className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentView(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    currentView === item.id
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                Toplam Personel: <span className="font-semibold text-gray-900">{personnel.length}</span>
              </div>
              <div className="text-sm text-gray-600">
                Aktif: <span className="font-semibold text-green-600">{personnel.filter(p => !p.istenCikisTarihi).length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          {renderContent()}
        </main>
      </div>

      {/* Modals */}
      <PersonnelForm
        personnel={editingPersonnel}
        onSave={handleSave}
        onCancel={handleCancel}
        isOpen={isFormOpen}
      />

      <PersonnelDetail
        personnel={viewingPersonnel}
        isOpen={isDetailOpen}
        onClose={() => {
          setIsDetailOpen(false);
          setViewingPersonnel(null);
        }}
      />
    </div>
  );
}

export default App;