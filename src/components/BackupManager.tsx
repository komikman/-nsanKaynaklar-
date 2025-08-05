import React, { useState, useEffect } from 'react';
import { useBackup, BackupData } from '../hooks/useBackup';
import { 
  Database, 
  Download, 
  Upload, 
  Trash2, 
  Plus, 
  RefreshCw,
  Save
} from 'lucide-react';

export const BackupManager: React.FC = () => {
  const { 
    loading, 
    error, 
    createBackup, 
    getBackups, 
    restoreBackup, 
    deleteBackup, 
    downloadBackup 
  } = useBackup();
  
  const [backups, setBackups] = useState<BackupData[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newBackupName, setNewBackupName] = useState('');
  const [newBackupType, setNewBackupType] = useState<'full' | 'personnel' | 'companies'>('full');
  const [newBackupDescription, setNewBackupDescription] = useState('');

  const loadBackups = async () => {
    try {
      const backupList = await getBackups();
      setBackups(backupList);
    } catch (err) {
      console.error('Backup list load error:', err);
    }
  };

  useEffect(() => {
    loadBackups();
  }, []);

  const handleCreateBackup = async () => {
    if (!newBackupName.trim()) {
      alert('Yedek adı gereklidir');
      return;
    }

    try {
      await createBackup(newBackupName, newBackupType, newBackupDescription);
      setShowCreateForm(false);
      setNewBackupName('');
      setNewBackupDescription('');
      await loadBackups();
      alert('Yedek başarıyla oluşturuldu!');
    } catch (err) {
      alert('Yedek oluşturulurken hata: ' + (err instanceof Error ? err.message : 'Bilinmeyen hata'));
    }
  };

  const handleRestoreBackup = async (backupId: string, backupName: string) => {
    if (!window.confirm(`"${backupName}" yedeğini geri yüklemek istediğinizden emin misiniz? Mevcut veriler silinecek!`)) {
      return;
    }

    try {
      await restoreBackup(backupId);
      alert('Yedek başarıyla geri yüklendi!');
    } catch (err) {
      alert('Yedek geri yüklenirken hata: ' + (err instanceof Error ? err.message : 'Bilinmeyen hata'));
    }
  };

  const handleDeleteBackup = async (backupId: string, backupName: string) => {
    if (!window.confirm(`"${backupName}" yedeğini silmek istediğinizden emin misiniz?`)) {
      return;
    }

    try {
      await deleteBackup(backupId);
      await loadBackups();
      alert('Yedek başarıyla silindi!');
    } catch (err) {
      alert('Yedek silinirken hata: ' + (err instanceof Error ? err.message : 'Bilinmeyen hata'));
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('tr-TR');
  };

  const getBackupTypeIcon = (type: string) => {
    switch (type) {
      case 'personnel': return <Users className="w-4 h-4" />;
      case 'companies': return <Building className="w-4 h-4" />;
      case 'full': return <Database className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getBackupTypeLabel = (type: string) => {
    switch (type) {
      case 'personnel': return 'Personel';
      case 'companies': return 'Firmalar';
      case 'full': return 'Tam Yedek';
      default: return type;
    }
  };

  const getBackupTypeColor = (type: string) => {
    switch (type) {
      case 'personnel': return 'bg-blue-100 text-blue-600';
      case 'companies': return 'bg-purple-100 text-purple-600';
      case 'full': return 'bg-green-100 text-green-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="bg-green-100 p-2 rounded">
              <Database className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Yedekleme Sistemi</h1>
              <p className="text-gray-600">Proje verilerinizi güvenli bir şekilde yedekleyin ve geri yükleyin</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={loadBackups}
              className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center space-x-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Yenile</span>
            </button>
            <button
              onClick={() => setShowCreateForm(true)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Yeni Yedek</span>
            </button>
          </div>
        </div>

        {/* Current Data Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="flex items-center space-x-3">
              <Users className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold text-blue-600">{personnel.length}</p>
                <p className="text-sm text-blue-600">Personel Kaydı</p>
              </div>
            </div>
          </div>
          
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="flex items-center space-x-3">
              <Building className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold text-purple-600">{companies.length}</p>
                <p className="text-sm text-purple-600">Firma Kaydı</p>
              </div>
            </div>
          </div>
          
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center space-x-3">
              <Database className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold text-green-600">{backups.length}</p>
                <p className="text-sm text-green-600">Mevcut Yedek</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create Backup Form */}
      {showCreateForm && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Save className="w-5 h-5 text-green-600" />
            <h2 className="text-lg font-semibold text-gray-900">Yeni Yedek Oluştur</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Yedek Adı *
              </label>
              <input
                type="text"
                value={newBackupName}
                onChange={(e) => setNewBackupName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Örn: Ocak 2025 Yedeği"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Yedek Türü
              </label>
              <select
                value={newBackupType}
                onChange={(e) => setNewBackupType(e.target.value as any)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="full">Tam Yedek (Tüm Veriler)</option>
                <option value="personnel">Sadece Personel</option>
                <option value="companies">Sadece Firmalar</option>
              </select>
            </div>
          </div>
          
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Açıklama
            </label>
            <textarea
              value={newBackupDescription}
              onChange={(e) => setNewBackupDescription(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Yedek hakkında açıklama..."
            />
          </div>
          
          <div className="flex justify-end space-x-3 mt-6">
            <button
              onClick={() => setShowCreateForm(false)}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              İptal
            </button>
            <button
              onClick={handleCreateBackup}
              disabled={loading}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors flex items-center space-x-2"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>Yedek Oluştur</span>
            </button>
          </div>
        </div>
      )}

      {/* Backups List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Mevcut Yedekler</h2>
        </div>
        
        {loading && (
          <div className="p-6 text-center">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-600" />
            <p className="text-gray-600">Yedekler yükleniyor...</p>
          </div>
        )}
        
        {error && (
          <div className="p-6 bg-red-50 border-l-4 border-red-500">
            <p className="text-red-600">Hata: {error}</p>
          </div>
        )}
        
        {!loading && !error && backups.length === 0 && (
          <div className="p-12 text-center">
            <Database className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">Henüz yedek oluşturulmamış</p>
            <button
              onClick={() => setShowCreateForm(true)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              İlk Yedeği Oluştur
            </button>
          </div>
        )}
        
        {!loading && !error && backups.length > 0 && (
          <div className="divide-y divide-gray-200">
            {backups.map((backup) => (
              <div key={backup.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <div className={`p-2 rounded ${getBackupTypeColor(backup.backupType)}`}>
                        {getBackupTypeIcon(backup.backupType)}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{backup.backupName}</h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getBackupTypeColor(backup.backupType)}`}>
                            {getBackupTypeLabel(backup.backupType)}
                          </span>
                          <div className="flex items-center space-x-1">
                            <Clock className="w-3 h-3" />
                            <span>{formatDate(backup.createdAt)}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <FileText className="w-3 h-3" />
                            <span>{backup.fileCount} kayıt</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <HardDrive className="w-3 h-3" />
                            <span>{formatFileSize(backup.dataSize)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {backup.description && (
                      <p className="text-sm text-gray-600 mt-2">{backup.description}</p>
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => downloadBackup(backup.id)}
                      className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
                      title="İndir"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleRestoreBackup(backup.id, backup.backupName)}
                      className="p-2 text-green-600 hover:text-green-800 hover:bg-green-50 rounded-lg transition-colors"
                      title="Geri Yükle"
                    >
                      <Upload className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteBackup(backup.id, backup.backupName)}
                      className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
                      title="Sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-blue-800 mb-2">💡 Yedekleme Sistemi Hakkında:</h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• <strong>Tam Yedek:</strong> Tüm personel, firma ve ayar verileri</li>
          <li>• <strong>Personel Yedeği:</strong> Sadece personel verileri</li>
          <li>• <strong>Firma Yedeği:</strong> Sadece firma verileri</li>
          <li>• <strong>Güvenli Saklama:</strong> Yedekler Supabase database'de saklanır</li>
          <li>• <strong>Geri Yükleme:</strong> Mevcut veriler silinir, yedek veriler geri yüklenir</li>
          <li>• <strong>İndirme:</strong> Yedekleri JSON formatında bilgisayarınıza indirebilirsiniz</li>
        </ul>
      </div>
    </div>
  );
};