import React, { useMemo } from 'react';
import { Personnel } from '../types/Personnel';
import { 
  Users, 
  UserCheck, 
  UserX, 
  Building, 
  Calendar, 
  TrendingUp, 
  TrendingDown,
  Gift,
  Clock,
  AlertTriangle,
  Award,
  Briefcase,
  Heart,
  Phone,
  MapPin,
  Activity,
  Database
} from 'lucide-react';

interface DashboardPageProps {
  personnel: Personnel[];
  refreshKey: number;
  onViewChange?: (view: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ personnel, refreshKey, onViewChange }) => {
  console.log('📊 DashboardPage render - personnel count:', personnel.length, 'refreshKey:', refreshKey);
  
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  
  // Temel istatistikler
  const totalPersonnel = personnel.length;
  const activePersonnel = personnel.filter(p => !p.istenCikisTarihi).length;
  const inactivePersonnel = personnel.filter(p => p.istenCikisTarihi).length;
  const totalCompanies = [...new Set(personnel.map(p => p.firmaAdi))].length;
  
  // Yaklaşan doğum günleri (30 gün içinde)
  const upcomingBirthdays = personnel.filter(p => {
    if (!p.dogumTarihi || p.istenCikisTarihi) return false;
    
    const birthDate = new Date(p.dogumTarihi);
    const thisYearBirthday = new Date(currentYear, birthDate.getMonth(), birthDate.getDate());
    const nextYearBirthday = new Date(currentYear + 1, birthDate.getMonth(), birthDate.getDate());
    
    const daysDiff1 = Math.ceil((thisYearBirthday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    const daysDiff2 = Math.ceil((nextYearBirthday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    return (daysDiff1 >= 0 && daysDiff1 <= 30) || (daysDiff2 >= 0 && daysDiff2 <= 30);
  }).sort((a, b) => {
    const birthA = new Date(a.dogumTarihi);
    const birthB = new Date(b.dogumTarihi);
    const thisYearA = new Date(currentYear, birthA.getMonth(), birthA.getDate());
    const thisYearB = new Date(currentYear, birthB.getMonth(), birthB.getDate());
    return thisYearA.getTime() - thisYearB.getTime();
  });
  
  // Bu ay işe başlayanlar
  const thisMonthHires = personnel.filter(p => {
    if (!p.sgkIseGirisTarihi) return false;
    const hireDate = new Date(p.sgkIseGirisTarihi);
    return hireDate.getFullYear() === currentYear && hireDate.getMonth() === currentMonth;
  });
  
  // Bu ay işten ayrılanlar
  const thisMonthDepartures = personnel.filter(p => {
    if (!p.istenCikisTarihi) return false;
    const departureDate = new Date(p.istenCikisTarihi);
    return departureDate.getFullYear() === currentYear && departureDate.getMonth() === currentMonth;
  });
  
  // Kıdem analizi (5+ yıl çalışanlar)
  const seniorEmployees = personnel.filter(p => {
    if (!p.sgkIseGirisTarihi || p.istenCikisTarihi) return false;
    const hireDate = new Date(p.sgkIseGirisTarihi);
    const yearsWorked = (today.getTime() - hireDate.getTime()) / (1000 * 60 * 60 * 24 * 365);
    return yearsWorked >= 5;
  });
  
  // Yaş grupları analizi
  const ageGroups = {
    '18-25': 0,
    '26-35': 0,
    '36-45': 0,
    '46-55': 0,
    '55+': 0,
    'Belirtilmemiş': 0
  };
  
  personnel.filter(p => !p.istenCikisTarihi).forEach(p => {
    if (!p.dogumTarihi) {
      ageGroups['Belirtilmemiş']++;
      return;
    }
    
    const birthDate = new Date(p.dogumTarihi);
    const age = currentYear - birthDate.getFullYear();
    
    if (age >= 18 && age <= 25) ageGroups['18-25']++;
    else if (age >= 26 && age <= 35) ageGroups['26-35']++;
    else if (age >= 36 && age <= 45) ageGroups['36-45']++;
    else if (age >= 46 && age <= 55) ageGroups['46-55']++;
    else if (age > 55) ageGroups['55+']++;
    else ageGroups['Belirtilmemiş']++;
  });
  
  // Firma bazında personel dağılımı
  const companyDistribution = personnel
    .filter(p => !p.istenCikisTarihi)
    .reduce((acc, p) => {
      acc[p.firmaAdi] = (acc[p.firmaAdi] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  
  const topCompanies = Object.entries(companyDistribution)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5);
  
  // Görev dağılımı
  const jobDistribution = personnel
    .filter(p => !p.istenCikisTarihi)
    .reduce((acc, p) => {
      acc[p.gorev] = (acc[p.gorev] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  
  const topJobs = Object.entries(jobDistribution)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5);
  
  // Kan grubu dağılımı
  const bloodTypeDistribution = personnel
    .filter(p => !p.istenCikisTarihi && p.kanGrubu)
    .reduce((acc, p) => {
      acc[p.kanGrubu] = (acc[p.kanGrubu] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  
  // Eksik bilgiler
  const missingInfo = {
    phone: personnel.filter(p => !p.istenCikisTarihi && !p.telefon).length,
    birthDate: personnel.filter(p => !p.istenCikisTarihi && !p.dogumTarihi).length,
    bloodType: personnel.filter(p => !p.istenCikisTarihi && !p.kanGrubu).length,
    cardNumber: personnel.filter(p => !p.istenCikisTarihi && !p.kartNo).length,
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('tr-TR');
  };

  const getDaysUntilBirthday = (birthDate: string) => {
    if (!birthDate) return 0;
    
    const today = new Date();
    const birth = new Date(birthDate);
    const thisYear = new Date(today.getFullYear(), birth.getMonth(), birth.getDate());
    const nextYear = new Date(today.getFullYear() + 1, birth.getMonth(), birth.getDate());
    
    const daysThisYear = Math.ceil((thisYear.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    const daysNextYear = Math.ceil((nextYear.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    return daysThisYear >= 0 ? daysThisYear : daysNextYear;
  };

  const getYearsWorked = (hireDate: string) => {
    if (!hireDate) return 0;
    const hire = new Date(hireDate);
    const today = new Date();
    return Math.floor((today.getTime() - hire.getTime()) / (1000 * 60 * 60 * 24 * 365));
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg shadow-lg text-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Kontrol Paneli</h1>
            <p className="text-blue-100">Personel yönetimi özet bilgileri ve analizler</p>
          </div>
          <div className="text-right">
            <p className="text-blue-100 text-sm">Son güncelleme</p>
            <p className="text-white font-medium">{new Date().toLocaleString('tr-TR')}</p>
          </div>
        </div>
      </div>

      {/* Ana İstatistikler */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Toplam Personel</p>
              <p className="text-3xl font-bold text-gray-900">{totalPersonnel}</p>
              <p className="text-xs text-gray-500 mt-1">Tüm kayıtlar</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Aktif Personel</p>
              <p className="text-3xl font-bold text-green-600">{activePersonnel}</p>
              <p className="text-xs text-green-600 mt-1">
                %{totalPersonnel > 0 ? Math.round((activePersonnel / totalPersonnel) * 100) : 0} aktif
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <UserCheck className="w-8 h-8 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">İşten Ayrılan</p>
              <p className="text-3xl font-bold text-red-600">{inactivePersonnel}</p>
              <p className="text-xs text-red-600 mt-1">
                %{totalPersonnel > 0 ? Math.round((inactivePersonnel / totalPersonnel) * 100) : 0} ayrılan
              </p>
            </div>
            <div className="bg-red-100 p-3 rounded-full">
              <UserX className="w-8 h-8 text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Toplam Firma</p>
              <p className="text-3xl font-bold text-purple-600">{totalCompanies}</p>
              <p className="text-xs text-purple-600 mt-1">Aktif firmalar</p>
            </div>
            <div className="bg-purple-100 p-3 rounded-full">
              <Building className="w-8 h-8 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Bu Ay Hareketleri */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-green-100 p-2 rounded">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Bu Ay İşe Başlayanlar</h3>
              <p className="text-sm text-gray-600">{thisMonthHires.length} yeni personel</p>
            </div>
          </div>
          
          {thisMonthHires.length > 0 ? (
            <div className="space-y-3 max-h-48 overflow-y-auto">
              {thisMonthHires.slice(0, 5).map((person) => (
                <div key={person.id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="bg-green-100 p-2 rounded-full">
                      <UserCheck className="w-4 h-4 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{person.ad} {person.soyad}</p>
                      <p className="text-sm text-gray-600">{person.firmaAdi} - {person.gorev}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-green-600">{formatDate(person.sgkIseGirisTarihi)}</p>
                  </div>
                </div>
              ))}
              {thisMonthHires.length > 5 && (
                <p className="text-center text-sm text-gray-500 pt-2">
                  +{thisMonthHires.length - 5} kişi daha...
                </p>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <TrendingUp className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p>Bu ay işe başlayan personel yok</p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-red-100 p-2 rounded">
              <TrendingDown className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Bu Ay İşten Ayrılanlar</h3>
              <p className="text-sm text-gray-600">{thisMonthDepartures.length} personel</p>
            </div>
          </div>
          
          {thisMonthDepartures.length > 0 ? (
            <div className="space-y-3 max-h-48 overflow-y-auto">
              {thisMonthDepartures.slice(0, 5).map((person) => (
                <div key={person.id} className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="bg-red-100 p-2 rounded-full">
                      <UserX className="w-4 h-4 text-red-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{person.ad} {person.soyad}</p>
                      <p className="text-sm text-gray-600">{person.firmaAdi} - {person.gorev}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-red-600">{formatDate(person.istenCikisTarihi)}</p>
                  </div>
                </div>
              ))}
              {thisMonthDepartures.length > 5 && (
                <p className="text-center text-sm text-gray-500 pt-2">
                  +{thisMonthDepartures.length - 5} kişi daha...
                </p>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <TrendingDown className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p>Bu ay işten ayrılan personel yok</p>
            </div>
          )}
        </div>
      </div>

      {/* Yaklaşan Doğum Günleri ve Kıdemli Personel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-pink-100 p-2 rounded">
              <Gift className="w-5 h-5 text-pink-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Yaklaşan Doğum Günleri</h3>
              <p className="text-sm text-gray-600">30 gün içinde {upcomingBirthdays.length} doğum günü</p>
            </div>
          </div>
          
          {upcomingBirthdays.length > 0 ? (
            <div className="space-y-3 max-h-48 overflow-y-auto">
              {upcomingBirthdays.slice(0, 5).map((person) => {
                const daysUntil = getDaysUntilBirthday(person.dogumTarihi);
                const birthDate = new Date(person.dogumTarihi);
                const age = new Date().getFullYear() - birthDate.getFullYear();
                
                return (
                  <div key={person.id} className="flex items-center justify-between p-3 bg-pink-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="bg-pink-100 p-2 rounded-full">
                        <Gift className="w-4 h-4 text-pink-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{person.ad} {person.soyad}</p>
                        <p className="text-sm text-gray-600">{person.firmaAdi}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-pink-600">
                        {daysUntil === 0 ? 'Bugün!' : `${daysUntil} gün`}
                      </p>
                      <p className="text-xs text-gray-500">{age + 1} yaşında</p>
                    </div>
                  </div>
                );
              })}
              {upcomingBirthdays.length > 5 && (
                <p className="text-center text-sm text-gray-500 pt-2">
                  +{upcomingBirthdays.length - 5} doğum günü daha...
                </p>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Gift className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p>30 gün içinde doğum günü yok</p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-yellow-100 p-2 rounded">
              <Award className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Kıdemli Personel</h3>
              <p className="text-sm text-gray-600">5+ yıl çalışan {seniorEmployees.length} personel</p>
            </div>
          </div>
          
          {seniorEmployees.length > 0 ? (
            <div className="space-y-3 max-h-48 overflow-y-auto">
              {seniorEmployees.slice(0, 5).map((person) => {
                const yearsWorked = getYearsWorked(person.sgkIseGirisTarihi);
                
                return (
                  <div key={person.id} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="bg-yellow-100 p-2 rounded-full">
                        <Award className="w-4 h-4 text-yellow-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{person.ad} {person.soyad}</p>
                        <p className="text-sm text-gray-600">{person.firmaAdi} - {person.gorev}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-yellow-600">{yearsWorked} yıl</p>
                      <p className="text-xs text-gray-500">kıdem</p>
                    </div>
                  </div>
                );
              })}
              {seniorEmployees.length > 5 && (
                <p className="text-center text-sm text-gray-500 pt-2">
                  +{seniorEmployees.length - 5} kıdemli personel daha...
                </p>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Award className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p>5+ yıl kıdemli personel yok</p>
            </div>
          )}
        </div>
      </div>

      {/* Analizler ve Dağılımlar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Yaş Grupları */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-indigo-100 p-2 rounded">
              <Activity className="w-5 h-5 text-indigo-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Yaş Grupları</h3>
          </div>
          
          <div className="space-y-3">
            {Object.entries(ageGroups).map(([ageGroup, count]) => {
              const percentage = activePersonnel > 0 ? (count / activePersonnel) * 100 : 0;
              
              return (
                <div key={ageGroup} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{ageGroup}</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-900 w-8">{count}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* En Çok Personeli Olan Firmalar */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-blue-100 p-2 rounded">
              <Building className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Top Firmalar</h3>
          </div>
          
          <div className="space-y-3">
            {topCompanies.map(([company, count], index) => {
              const percentage = activePersonnel > 0 ? (count / activePersonnel) * 100 : 0;
              
              return (
                <div key={company} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full font-medium">
                      #{index + 1}
                    </span>
                    <span className="text-sm text-gray-600 truncate">{company}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-16 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-900 w-6">{count}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* En Yaygın Görevler */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-orange-100 p-2 rounded">
              <Briefcase className="w-5 h-5 text-orange-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Görev Dağılımı</h3>
          </div>
          
          <div className="space-y-3">
            {topJobs.map(([job, count], index) => {
              const percentage = activePersonnel > 0 ? (count / activePersonnel) * 100 : 0;
              
              return (
                <div key={job} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs bg-orange-100 text-orange-600 px-2 py-1 rounded-full font-medium">
                      #{index + 1}
                    </span>
                    <span className="text-sm text-gray-600 truncate">{job}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-16 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-orange-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-900 w-6">{count}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Kan Grupları ve Eksik Bilgiler */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Kan Grupları */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-red-100 p-2 rounded">
              <Heart className="w-5 h-5 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Kan Grupları</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            {Object.entries(bloodTypeDistribution).map(([bloodType, count]) => (
              <div key={bloodType} className="bg-red-50 p-3 rounded-lg text-center">
                <p className="text-lg font-bold text-red-600">{bloodType}</p>
                <p className="text-sm text-gray-600">{count} kişi</p>
              </div>
            ))}
          </div>
          
          {Object.keys(bloodTypeDistribution).length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Heart className="w-12 h-12 mx-auto mb-2 text-gray-300" />
              <p>Kan grubu bilgisi girilmemiş</p>
            </div>
          )}
        </div>

        {/* Eksik Bilgiler */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-yellow-100 p-2 rounded">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Eksik Bilgiler</h3>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-yellow-600" />
                <span className="text-sm text-gray-600">Telefon eksik</span>
              </div>
              <span className="text-sm font-medium text-yellow-600">{missingInfo.phone} kişi</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-yellow-600" />
                <span className="text-sm text-gray-600">Doğum tarihi eksik</span>
              </div>
              <span className="text-sm font-medium text-yellow-600">{missingInfo.birthDate} kişi</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <Heart className="w-4 h-4 text-yellow-600" />
                <span className="text-sm text-gray-600">Kan grubu eksik</span>
              </div>
              <span className="text-sm font-medium text-yellow-600">{missingInfo.bloodType} kişi</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-yellow-600" />
                <span className="text-sm text-gray-600">Kart no eksik</span>
              </div>
              <span className="text-sm font-medium text-yellow-600">{missingInfo.cardNumber} kişi</span>
            </div>
          </div>
          
          {Object.values(missingInfo).every(count => count === 0) && (
            <div className="text-center py-8 text-green-500">
              <UserCheck className="w-12 h-12 mx-auto mb-2" />
              <p>Tüm bilgiler eksiksiz! 🎉</p>
            </div>
          )}
        </div>
      </div>

      {/* Hızlı Eylemler */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center space-x-3 mb-4">
          <div className="bg-gray-100 p-2 rounded">
            <Clock className="w-5 h-5 text-gray-600" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900">Hızlı Eylemler</h3>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button 
            onClick={() => onViewChange?.('personnel')}
            className="p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors text-center"
          >
            <Users className="w-6 h-6 text-blue-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-blue-600">Personel Listesi</p>
          </button>
          
          <button 
            onClick={() => onViewChange?.('companies')}
            className="p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors text-center"
          >
            <Building className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-purple-600">Firma Yönetimi</p>
          </button>
          
          <button 
            onClick={() => onViewChange?.('settings')}
            className="p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors text-center"
          >
            <Activity className="w-6 h-6 text-green-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-green-600">Sistem Ayarları</p>
          </button>
          
          <button 
            onClick={() => onViewChange?.('data')}
            className="p-4 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors text-center"
          >
            <Database className="w-6 h-6 text-orange-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-orange-600">Veri Yönetimi</p>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;