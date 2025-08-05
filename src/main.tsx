import React from 'react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Add error boundary
const ErrorBoundary = ({ children }: { children: React.ReactNode }) => {
  const [hasError, setHasError] = React.useState(false);

  React.useEffect(() => {
    const handleError = (error: ErrorEvent) => {
      console.error('Global error:', error);
      setHasError(true);
    };

    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  if (hasError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-red-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-red-600 text-2xl">⚠️</span>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Uygulama Hatası</h2>
          <p className="text-gray-600 mb-4">Bir hata oluştu. Sayfayı yenileyin.</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Sayfayı Yenile
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

try {
  const rootElement = document.getElementById('root');
  if (!rootElement) {
    throw new Error('Root element not found');
  }

  console.log('🚀 React app starting...');
  
  createRoot(rootElement).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>
  );
} catch (error) {
  console.error('Failed to render app:', error);
  document.body.innerHTML = `
    <div style="min-height: 100vh; background: linear-gradient(135deg, #dbeafe 0%, #ffffff 50%, #faf5ff 100%); display: flex; align-items: center; justify-content: center; font-family: system-ui, -apple-system, sans-serif;">
      <div style="text-align: center;">
        <div style="background: #fee2e2; width: 64px; height: 64px; border-radius: 16px; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px;">
          <span style="color: #dc2626; font-size: 24px;">⚠️</span>
        </div>
        <h2 style="font-size: 20px; font-weight: bold; color: #111827; margin-bottom: 8px;">Kritik Hata</h2>
        <p style="color: #6b7280; margin-bottom: 16px;">Uygulama başlatılamadı</p>
        <button onclick="window.location.reload()" style="padding: 8px 16px; background: #2563eb; color: white; border: none; border-radius: 8px; cursor: pointer;">
          Sayfayı Yenile
        </button>
      </div>
    </div>
  `;
}