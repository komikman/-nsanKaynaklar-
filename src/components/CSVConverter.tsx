import React, { useState } from 'react';
import { Personnel } from '../types/Personnel';
import { useCompanies } from '../hooks/useCompanies';
import { parseDate } from '../utils/dateUtils';
import { downloadCSVTemplate, exportPersonnelToCSV } from '../utils/csvUtils';
import { 
  Upload, 
  Download, 
  FileText, 
  AlertCircle, 
  CheckCircle, 
  X,
  Database,
  FileSpreadsheet
} from 'lucide-react';
import * as XLSX from 'xlsx';

interface CSVConverterProps {
  personnel?: Personnel[];
  onImport?: (personnel: Omit<Personnel, 'id'>[]) => Promise<number>;
}

export const CSVConverter: React.FC<CSVConverterProps> = ({ personnel = [], onImport }) => {
  const { companies } = useCompanies();
  const [dragActive, setDragActive] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importResults, setImportResults] = useState<{
    success: number;
    errors: string[];
    total: number;
  } | null>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = async (file: File) => {
    if (!onImport) {
      alert('İçe aktarma fonksiyonu mevcut değil');
      return;
    }

    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    
    if (!['csv', 'xlsx', 'xls'].includes(fileExtension || '')) {
      alert('Sadece CSV, XLSX veya XLS dosyaları desteklenir');
      return;
    }

    setImporting(true);
    setImportResults(null);

    try {
      let data: any[][] = [];
      
      if (fileExtension === 'csv') {
        const text = await file.text();
        const lines = text.split('\n').filter(line => line.trim());
        data = lines.map(line => {
          // Handle CSV parsing with proper quote handling
          const result = [];
          let current = '';
          let inQuotes = false;
          
          for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') {
              inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
              result.push(current.trim());
              current = '';
            } else {
              current += char;
            }
          }
          result.push(current.trim());
          return result;
        });
      } else {
        // Handle Excel files
        const arrayBuffer = await file.arrayBuffer();
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
      }

      if (data.length < 2) {
        throw new Error('Dosya en az başlık satırı ve bir veri satırı içermelidir');
      }

      const headers = data[0].map((h: string) => h?.toString().trim().toLowerCase() || '');
      const rows = data.slice(1);

      // Map headers to expected field names
      const fieldMapping: { [key: string]: string } = {
        'firma adi': 'firmaAdi',
        'firma adı': 'firmaAdi',
        'company name': 'firmaAdi',
        'tc kimlik no': 'tcKimlikNo',
        'tc kimlik': 'tcKimlikNo',
        'tc no': 'tcKimlikNo',
        'kimlik no': 'tcKimlikNo',
        'ad': 'ad',
        'name': 'ad',
        'first name': 'ad',
        'soyad': 'soyad',
        'surname': 'soyad',
        'last name': 'soyad',
        'gorev': 'gorev',
        'görev': 'gorev',
        'position': 'gorev',
        'job': 'gorev',
        'kart no': 'kartNo',
        'card no': 'kartNo',
        'dogum tarihi': 'dogumTarihi',
        'doğum tarihi': 'dogumTarihi',
        'birth date': 'dogumTarihi',
        'kan grubu': 'kanGrubu',
        'blood type': 'kanGrubu',
        'telefon': 'telefon',
        'phone': 'telefon',
        'sgk meslek kodu': 'sgkMeslekKodu',
        'sgk meslek adi': 'sgkMeslekAdi',
        'sgk meslek adı': 'sgkMeslekAdi',
        'sgk ise giris tarihi': 'sgkIseGirisTarihi',
        'sgk işe giriş tarihi': 'sgkIseGirisTarihi',
        'hire date': 'sgkIseGirisTarihi',
        'isten cikis tarihi': 'istenCikisTarihi',
        'işten çıkış tarihi': 'istenCikisTarihi',
        'exit date': 'istenCikisTarihi',
        'isten cikis kodu': 'istenCikisKodu',
        'işten çıkış kodu': 'istenCikisKodu',
        'kayit tarihi': 'kayitTarihi',
        'kayıt tarihi': 'kayitTarihi',
        'record date': 'kayitTarihi',
      };

      // Create field index mapping
      const fieldIndexes: { [key: string]: number } = {};
      headers.forEach((header, index) => {
        const mappedField = fieldMapping[header];
        if (mappedField) {
          fieldIndexes[mappedField] = index;
        }
      });

      // Validate required fields
      const requiredFields = ['firmaAdi', 'tcKimlikNo', 'ad', 'soyad', 'gorev'];
      const missingFields = requiredFields.filter(field => fieldIndexes[field] === undefined);
      
      if (missingFields.length > 0) {
        throw new Error(`Gerekli sütunlar bulunamadı: ${missingFields.join(', ')}`);
      }

      const errors: string[] = [];
      const validPersonnel: Omit<Personnel, 'id'>[] = [];

      rows.forEach((row: any[], rowIndex) => {
        try {
          if (!row || row.every(cell => !cell || cell.toString().trim() === '')) {
            return; // Skip empty rows
          }

          const personnel: Omit<Personnel, 'id'> = {
            firmaAdi: row[fieldIndexes.firmaAdi]?.toString().trim() || '',
            tcKimlikNo: row[fieldIndexes.tcKimlikNo]?.toString().trim() || '',
            ad: row[fieldIndexes.ad]?.toString().trim() || '',
            soyad: row[fieldIndexes.soyad]?.toString().trim() || '',
            gorev: row[fieldIndexes.gorev]?.toString().trim() || '',
            kartNo: row[fieldIndexes.kartNo]?.toString().trim() || '',
            dogumTarihi: parseDate(row[fieldIndexes.dogumTarihi]?.toString().trim() || ''),
            kanGrubu: row[fieldIndexes.kanGrubu]?.toString().trim() || '',
            telefon: row[fieldIndexes.telefon]?.toString().trim() || '',
            sgkMeslekKodu: row[fieldIndexes.sgkMeslekKodu]?.toString().trim() || '',
            sgkMeslekAdi: row[fieldIndexes.sgkMeslekAdi]?.toString().trim() || '',
            sgkIseGirisTarihi: parseDate(row[fieldIndexes.sgkIseGirisTarihi]?.toString().trim() || '') || new Date().toISOString().split('T')[0],
            istenCikisTarihi: parseDate(row[fieldIndexes.istenCikisTarihi]?.toString().trim() || ''),
            istenCikisKodu: row[fieldIndexes.istenCikisKodu]?.toString().trim() || '',
            kayitTarihi: parseDate(row[fieldIndexes.kayitTarihi]?.toString().trim() || '') || new Date().toISOString().split('T')[0],
            customFields: {},
          };

          // Validation
          if (!personnel.firmaAdi) {
            errors.push(`Satır ${rowIndex + 2}: Firma adı boş olamaz`);
            return;
          }
          
          if (!personnel.tcKimlikNo || personnel.tcKimlikNo.length !== 11 || !/^\d+$/.test(personnel.tcKimlikNo)) {
            errors.push(`Satır ${rowIndex + 2}: T.C. Kimlik No geçersiz (${personnel.tcKimlikNo})`);
            return;
          }
          
          if (!personnel.ad || !personnel.soyad) {
            errors.push(`Satır ${rowIndex + 2}: Ad ve soyad boş olamaz`);
            return;
          }
          
          if (!personnel.gorev) {
            errors.push(`Satır ${rowIndex + 2}: Görev boş olamaz`);
            return;
          }

          validPersonnel.push(personnel);
        } catch (err) {
          errors.push(`Satır ${rowIndex + 2}: ${err instanceof Error ? err.message : 'Bilinmeyen hata'}`);
        }
      });

      if (validPersonnel.length === 0) {
        throw new Error('Geçerli personel verisi bulunamadı');
      }

      // Import valid personnel
      const successCount = await onImport(validPersonnel);
      
      setImportResults({
        success: successCount,
        errors,
        total: rows.length,
      });

    } catch (err) {
      console.error('Import error:', err);
      setImportResults({
        success: 0,
        errors: [err instanceof Error ? err.message : 'Bilinmeyen hata'],
        total: 0,
      });
    } finally {
      setImporting(false);
    }
  };

  const handleDownloadTemplate = () => {
    downloadCSVTemplate(companies);
  };

  const handleExportPersonnel = () => {
    if (personnel.length === 0) {
      alert('Dışa aktarılacak personel verisi yok');
      return;
    }
    exportPersonnelToCSV(personnel);
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 p-4 rounded-lg">
        <div className="flex items-center space-x-2 mb-4">
          <Database className="w-5 h-5 text-blue-600" />
          <h2 className="text-base font-semibold text-gray-900">CSV Dönüştürücü</h2>
        </div>
        <p className="text-sm text-gray-600 mb-4">
          Excel veya CSV dosyalarından personel verilerini içe aktarın veya mevcut verileri dışa aktarın
        </p>

        {/* Import Section */}
        <div className="bg-white p-4 rounded border mb-4">
          <h3 className="text-sm font-medium text-gray-900 mb-3">Veri İçe Aktarma</h3>
          
          <div
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
              dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-2">
              CSV, XLSX veya XLS dosyasını buraya sürükleyin
            </p>
            <p className="text-sm text-gray-500 mb-4">veya</p>
            <label className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition-colors">
              <FileText className="w-4 h-4 mr-2" />
              Dosya Seç
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileInput}
                className="hidden"
              />
            </label>
          </div>

          {importing && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <span className="text-blue-800 text-sm">Veriler içe aktarılıyor...</span>
              </div>
            </div>
          )}

          {importResults && (
            <div className="mt-4 space-y-2">
              <div className={`p-3 rounded border ${
                importResults.success > 0 ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'
              }`}>
                <div className="flex items-center space-x-2">
                  {importResults.success > 0 ? (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-600" />
                  )}
                  <span className={`text-sm font-medium ${
                    importResults.success > 0 ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {importResults.success > 0 
                      ? `${importResults.success} personel başarıyla içe aktarıldı`
                      : 'İçe aktarma başarısız'
                    }
                  </span>
                </div>
              </div>

              {importResults.errors.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded p-3">
                  <h4 className="text-sm font-medium text-red-800 mb-2">Hatalar:</h4>
                  <div className="max-h-32 overflow-y-auto">
                    {importResults.errors.map((error, index) => (
                      <p key={index} className="text-sm text-red-700 mb-1">• {error}</p>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={() => setImportResults(null)}
                className="text-sm text-gray-500 hover:text-gray-700 flex items-center space-x-1"
              >
                <X className="w-3 h-3" />
                <span>Sonuçları Temizle</span>
              </button>
            </div>
          )}
        </div>

        {/* Export Section */}
        <div className="bg-white p-4 rounded border">
          <h3 className="text-sm font-medium text-gray-900 mb-3">Veri Dışa Aktarma</h3>
          
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleDownloadTemplate}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>Şablon İndir</span>
            </button>
            
            <button
              onClick={handleExportPersonnel}
              disabled={personnel.length === 0}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Personel Listesi Dışa Aktar ({personnel.length})</span>
            </button>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mt-4">
          <h4 className="text-sm font-medium text-yellow-800 mb-2">📋 Kullanım Talimatları:</h4>
          <ul className="text-sm text-yellow-700 space-y-1">
            <li>• <strong>Şablon İndir:</strong> Doğru format için önce şablonu indirin</li>
            <li>• <strong>Desteklenen Formatlar:</strong> CSV, XLSX, XLS</li>
            <li>• <strong>Zorunlu Alanlar:</strong> Firma Adı, T.C. Kimlik No, Ad, Soyad, Görev</li>
            <li>• <strong>T.C. Kimlik No:</strong> 11 haneli sayı olmalıdır</li>
            <li>• <strong>Tarih Formatı:</strong> YYYY-MM-DD, DD.MM.YYYY veya DD/MM/YYYY</li>
            <li>• <strong>Yeni Firmalar:</strong> Mevcut olmayan firmalar otomatik oluşturulur</li>
          </ul>
        </div>
      </div>
    </div>
  );
};