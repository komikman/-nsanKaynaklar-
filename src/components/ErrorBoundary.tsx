import React from 'react';
import { AlertTriangle, RefreshCw, Database, Wifi } from 'lucide-react';

interface ErrorDisplayProps {
  error: string;
  onRetry?: () => void;
  type?: 'network' | 'database' | 'general';
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ 
  error, 
  onRetry, 
  type = 'general' 
}) => {
  const getErrorIcon = () => {
    switch (type) {
      case 'network':
        return <Wifi className="w-12 h-12 text-red-500" />;
      case 'database':
        return <Database className="w-12 h-12 text-red-500" />;
      default:
        return <AlertTriangle className="w-12 h-12 text-red-500" />;
    }
  };

  const getErrorTitle = () => {
    switch (type) {
      case 'network':
        return 'Bağlantı Hatası';
      case 'database':
        return 'Veritabanı Hatası';
      default:
        return 'Bir Hata Oluştu';
    }
  };

  const getErrorSuggestion = () => {
    if (error.includes('Failed to fetch') || error.includes('fetch')) {
      return 'İnternet bağlantınızı kontrol edin veya Supabase ayarlarını kontrol edin.';
    }
    if (error.includes('Supabase')) {
      return 'Supabase bağlantı bilgilerinizi kontrol edin.';
    }
    return 'Sayfayı yenilemeyi deneyin veya daha sonra tekrar deneyin.';
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-red-200 p-8">
      <div className="text-center">
        {getErrorIcon()}
        <h3 className="text-xl font-semibold text-gray-900 mt-4 mb-2">
          {getErrorTitle()}
        </h3>
        <p className="text-red-600 mb-4 max-w-md mx-auto">
          {error}
        </p>
        <p className="text-gray-600 text-sm mb-6 max-w-md mx-auto">
          {getErrorSuggestion()}
        </p>
        
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {onRetry && (
            <button
              onClick={onRetry}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Tekrar Dene</span>
            </button>
          )}
          
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            Sayfayı Yenile
          </button>
        </div>

        {/* Debug Info */}
        <details className="mt-6 text-left">
          <summary className="cursor-pointer text-sm text-gray-500 hover:text-gray-700">
            Teknik Detaylar
          </summary>
          <div className="mt-2 p-3 bg-gray-50 rounded text-xs font-mono text-gray-700">
            <p><strong>Hata:</strong> {error}</p>
            <p><strong>Zaman:</strong> {new Date().toLocaleString('tr-TR')}</p>
            <p><strong>URL:</strong> {window.location.href}</p>
            <p><strong>Supabase URL:</strong> {import.meta.env.VITE_SUPABASE_URL || 'Tanımlı değil'}</p>
          </div>
        </details>
      </div>
    </div>
  );
};

// Connection Test Component
export const ConnectionTest: React.FC = () => {
  const [testing, setTesting] = React.useState(false);
  const [result, setResult] = React.useState<{ success: boolean; message: string } | null>(null);

  const testConnection = async () => {
    setTesting(true);
    setResult(null);

    try {
      // Import here to avoid circular dependency
      const { testSupabaseConnection } = await import('../lib/supabase');
      const testResult = await testSupabaseConnection();
      
      setResult({
        success: testResult.success,
        message: testResult.success 
          ? 'Supabase bağlantısı başarılı!' 
          : `Bağlantı hatası: ${testResult.error}`
      });
    } catch (error) {
      setResult({
        success: false,
        message: `Test hatası: ${error instanceof Error ? error.message : 'Bilinmeyen hata'}`
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-medium text-blue-900">Bağlantı Testi</h4>
        <button
          onClick={testConnection}
          disabled={testing}
          className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-1"
        >
          {testing ? (
            <RefreshCw className="w-3 h-3 animate-spin" />
          ) : (
            <Database className="w-3 h-3" />
          )}
          <span>{testing ? 'Test ediliyor...' : 'Bağlantıyı Test Et'}</span>
        </button>
      </div>
      
      {result && (
        <div className={`p-2 rounded text-sm ${
          result.success 
            ? 'bg-green-100 text-green-800 border border-green-200' 
            : 'bg-red-100 text-red-800 border border-red-200'
        }`}>
          {result.message}
        </div>
      )}
    </div>
  );
};