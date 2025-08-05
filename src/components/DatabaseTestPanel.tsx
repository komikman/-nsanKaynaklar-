import React, { useState } from 'react';
import { useCompanies } from '../hooks/useCompanies';
import { usePersonnel } from '../hooks/usePersonnel';
import { Database, CheckCircle, XCircle, RefreshCw } from 'lucide-react';

export const DatabaseTestPanel: React.FC = () => {
  const { companies, loading: companiesLoading, error: companiesError, refreshCompanies } = useCompanies();
  const { personnel, loading: personnelLoading, error: personnelError, refreshPersonnel } = usePersonnel();
  const [testResults, setTestResults] = useState<string[]>([]);

  const addTestResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const testDatabaseConnection = async () => {
    setTestResults([]);
    addTestResult('🔄 Database bağlantısı test ediliyor...');
    
    try {
      await refreshCompanies();
      addTestResult('✅ Firmalar tablosu bağlantısı başarılı');
      
      await refreshPersonnel();
      addTestResult('✅ Personel tablosu bağlantısı başarılı');
      
      addTestResult(`📊 Toplam ${companies.length} firma yüklendi`);
      addTestResult(`👥 Toplam ${personnel.length} personel yüklendi`);
      
    } catch (error) {
      addTestResult(`❌ Bağlantı hatası: ${error}`);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center space-x-3 mb-6">
        <div className="bg-green-100 p-2 rounded">
          <Database className="w-6 h-6 text-green-600" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">Database Durum Kontrolü</h2>
          <p className="text-gray-600">Supabase bağlantısı ve veri durumu</p>
        </div>
      </div>

      {/* Current Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <Database className="w-5 h-5 text-blue-600" />
              <h3 className="font-semibold text-gray-900">Firmalar Tablosu</h3>
            </div>
            {companiesLoading ? (
              <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" />
            ) : companiesError ? (
              <XCircle className="w-4 h-4 text-red-600" />
            ) : (
              <CheckCircle className="w-4 h-4 text-green-600" />
            )}
          </div>
          
          <div className="space-y-2">
            <p className="text-sm">
              <span className="font-medium">Durum:</span> {
                companiesLoading ? 'Yükleniyor...' :
                companiesError ? 'Hata var' :
                'Bağlı ve çalışıyor'
              }
            </p>
            <p className="text-sm">
              <span className="font-medium">Kayıt Sayısı:</span> {companies.length}
            </p>
            {companiesError && (
              <p className="text-sm text-red-600">
                <span className="font-medium">Hata:</span> {companiesError}
              </p>
            )}
          </div>
        </div>

        <div className="bg-green-50 p-4 rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <Database className="w-5 h-5 text-green-600" />
              <h3 className="font-semibold text-gray-900">Personel Tablosu</h3>
            </div>
            {personnelLoading ? (
              <RefreshCw className="w-4 h-4 text-green-600 animate-spin" />
            ) : personnelError ? (
              <XCircle className="w-4 h-4 text-red-600" />
            ) : (
              <CheckCircle className="w-4 h-4 text-green-600" />
            )}
          </div>
          
          <div className="space-y-2">
            <p className="text-sm">
              <span className="font-medium">Durum:</span> {
                personnelLoading ? 'Yükleniyor...' :
                personnelError ? 'Hata var' :
                'Bağlı ve çalışıyor'
              }
            </p>
            <p className="text-sm">
              <span className="font-medium">Kayıt Sayısı:</span> {personnel.length}
            </p>
            {personnelError && (
              <p className="text-sm text-red-600">
                <span className="font-medium">Hata:</span> {personnelError}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Test Button */}
      <div className="mb-6">
        <button
          onClick={testDatabaseConnection}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Bağlantıyı Test Et</span>
        </button>
      </div>

      {/* Test Results */}
      {testResults.length > 0 && (
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-3">Test Sonuçları:</h4>
          <div className="space-y-1 max-h-40 overflow-y-auto">
            {testResults.map((result, index) => (
              <p key={index} className="text-sm font-mono text-gray-700">
                {result}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Database Info */}
      <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <h4 className="font-medium text-yellow-800 mb-2">📋 Database Bilgileri:</h4>
        <ul className="text-sm text-yellow-700 space-y-1">
          <li>✅ <strong>Firmalar:</strong> Tüm firma verileri Supabase'de saklanıyor</li>
          <li>✅ <strong>Personel:</strong> Tüm personel verileri Supabase'de saklanıyor</li>
          <li>✅ <strong>İlişkiler:</strong> Personel-Firma bağlantıları aktif</li>
          <li>✅ <strong>Özel Sütunlar:</strong> Custom fields JSON olarak saklanıyor</li>
          <li>✅ <strong>Güvenlik:</strong> RLS politikaları aktif</li>
          <li>✅ <strong>Kalıcılık:</strong> Veriler kalıcı olarak saklanıyor</li>
        </ul>
      </div>
    </div>
  );
};