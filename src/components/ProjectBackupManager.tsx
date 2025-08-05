import React, { useState } from 'react';
import { Download, Upload, Trash2, Calendar, FileText, HardDrive } from 'lucide-react';
import { useProjectBackup } from '../hooks/useProjectBackup';

export const ProjectBackupManager: React.FC = () => {
  const {
    snapshots,
    loading,
    createSnapshot,
    restoreSnapshot,
    deleteSnapshot
  } = useProjectBackup();

  const [isCreating, setIsCreating] = useState(false);
  const [snapshotName, setSnapshotName] = useState('');
  const [description, setDescription] = useState('');

  const handleCreateSnapshot = async () => {
    if (!snapshotName.trim()) return;
    
    setIsCreating(true);
    try {
      await createSnapshot(snapshotName, description);
      setSnapshotName('');
      setDescription('');
    } finally {
      setIsCreating(false);
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleString('tr-TR');
    } catch {
      return 'Geçersiz tarih';
    }
  };

  const formatFileSize = (bytes: number) => {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <HardDrive className="w-5 h-5 mr-2" />
          Proje Yedeği Oluştur
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Yedek Adı
            </label>
            <input
              type="text"
              value={snapshotName}
              onChange={(e) => setSnapshotName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Örn: Genel Yapıyı Korumak İçin"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Açıklama (İsteğe bağlı)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Bu yedeğin amacını açıklayın..."
            />
          </div>
          
          <button
            onClick={handleCreateSnapshot}
            disabled={!snapshotName.trim() || isCreating}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            <Download className="w-4 h-4 mr-2" />
            {isCreating ? 'Oluşturuluyor...' : 'Yedek Oluştur'}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <FileText className="w-5 h-5 mr-2" />
          Proje Yedekleri
        </h3>
        
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="text-gray-500 mt-2">Yedekler yükleniyor...</p>
          </div>
        ) : snapshots.length === 0 ? (
          <div className="text-center py-8">
            <HardDrive className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Henüz proje yedeği oluşturulmamış</p>
          </div>
        ) : (
          <div className="space-y-3">
            {snapshots.map((snapshot) => (
              <div key={snapshot.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{snapshot.snapshot_name}</h4>
                    {snapshot.description && (
                      <p className="text-sm text-gray-600 mt-1">{snapshot.description}</p>
                    )}
                    <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                      <span className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        {formatDate(snapshot.created_at)}
                      </span>
                      <span className="flex items-center">
                        <FileText className="w-4 h-4 mr-1" />
                        {snapshot.file_count || 0} dosya
                      </span>
                      <span className="flex items-center">
                        <HardDrive className="w-4 h-4 mr-1" />
                        {formatFileSize(snapshot.total_size || 0)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => restoreSnapshot(snapshot.id)}
                      className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 flex items-center"
                    >
                      <Upload className="w-4 h-4 mr-1" />
                      Geri Yükle
                    </button>
                    <button
                      onClick={() => deleteSnapshot(snapshot.id)}
                      className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 flex items-center"
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Sil
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};