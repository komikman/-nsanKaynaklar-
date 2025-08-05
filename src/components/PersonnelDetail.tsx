import React from 'react';
import { Personnel } from '../types/Personnel';
import { X, User, Building, Briefcase, Calendar, Phone, Heart } from 'lucide-react';

interface PersonnelDetailProps {
  personnel: Personnel | null;
  isOpen: boolean;
  onClose: () => void;
}

export const PersonnelDetail: React.FC<PersonnelDetailProps> = ({
  personnel,
  isOpen,
  onClose,
}) => {
  if (!isOpen || !personnel) return null;

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Belirtilmemiş';
    return new Date(dateString).toLocaleDateString('tr-TR');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-xl">
          <div className="flex items-center space-x-3">
            <User className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Personel Detayları</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-6">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <User className="w-10 h-10 text-blue-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900">
              {personnel.ad} {personnel.soyad}
            </h3>
            <p className="text-gray-600">{personnel.gorev}</p>
            <p className="text-sm text-gray-500 mt-1">T.C. Kimlik No: {personnel.tcKimlikNo}</p>
            <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full mt-2 ${
              !personnel.istenCikisTarihi
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}>
              {!personnel.istenCikisTarihi ? 'Aktif' : 'İşten Ayrılmış'}
            </span>
          </div>

          {/* Information Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Firma Bilgileri */}
            <div className="bg-blue-50 p-6 rounded-lg">
              <div className="flex items-center space-x-2 mb-4">
                <Building className="w-5 h-5 text-blue-600" />
                <h4 className="text-lg font-semibold text-gray-900">Firma Bilgileri</h4>
              </div>
              
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Firma Adı</p>
                  <p className="text-gray-900 font-medium">{personnel.firmaAdi}</p>
                </div>
              </div>
            </div>

            {/* Kişisel Bilgiler */}
            <div className="bg-green-50 p-6 rounded-lg">
              <div className="flex items-center space-x-2 mb-4">
                <User className="w-5 h-5 text-green-600" />
                <h4 className="text-lg font-semibold text-gray-900">Kişisel Bilgiler</h4>
              </div>
              
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Doğum Tarihi</p>
                  <p className="text-gray-900">{formatDate(personnel.dogumTarihi)}</p>
                </div>
                
                {personnel.kanGrubu && (
                  <div className="flex items-center space-x-2">
                    <Heart className="w-4 h-4 text-red-500" />
                    <div>
                      <p className="text-sm text-gray-600">Kan Grubu</p>
                      <p className="text-gray-900 font-medium">{personnel.kanGrubu}</p>
                    </div>
                  </div>
                )}

                {personnel.telefon && (
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4 text-green-600" />
                    <div>
                      <p className="text-sm text-gray-600">Telefon</p>
                      <p className="text-gray-900">{personnel.telefon}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* İş Bilgileri */}
            <div className="bg-orange-50 p-6 rounded-lg">
              <div className="flex items-center space-x-2 mb-4">
                <Briefcase className="w-5 h-5 text-orange-600" />
                <h4 className="text-lg font-semibold text-gray-900">İş Bilgileri</h4>
              </div>
              
              <div className="space-y-3">
                {personnel.sgkMeslekKodu && (
                  <div>
                    <p className="text-sm text-gray-600">SGK Meslek Kodu</p>
                    <p className="text-gray-900">{personnel.sgkMeslekKodu}</p>
                  </div>
                )}

                {personnel.sgkMeslekAdi && (
                  <div>
                    <p className="text-sm text-gray-600">SGK Meslek Adı</p>
                    <p className="text-gray-900">{personnel.sgkMeslekAdi}</p>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-orange-600" />
                  <div>
                    <p className="text-sm text-gray-600">SGK İşe Giriş Tarihi</p>
                    <p className="text-gray-900">{formatDate(personnel.sgkIseGirisTarihi)}</p>
                  </div>
                </div>

                {personnel.kartNo && (
                  <div>
                    <p className="text-sm text-gray-600">Kart No</p>
                    <p className="text-gray-900 font-medium">{personnel.kartNo}</p>
                  </div>
                )}

                {personnel.istenCikisTarihi && (
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-red-600" />
                    <div>
                      <p className="text-sm text-gray-600">İşten Çıkış Tarihi</p>
                      <p className="text-gray-900 font-medium text-red-600">{formatDate(personnel.istenCikisTarihi)}</p>
                    </div>
                  </div>
                )}

                {personnel.istenCikisKodu && (
                  <div>
                    <p className="text-sm text-gray-600">İşten Çıkış Kodu</p>
                    <p className="text-gray-900">{personnel.istenCikisKodu}</p>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-orange-600" />
                  <div>
                    <p className="text-sm text-gray-600">Kayıt Tarihi</p>
                    <p className="text-gray-900">{formatDate(personnel.kayitTarihi)}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};