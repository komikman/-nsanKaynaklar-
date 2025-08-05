import { Personnel } from '../types/Personnel';

export const exportPersonnelToCSV = (personnel: Personnel[]) => {
  const headers = [
    'Firma Adı', 'T.C. Kimlik No', 'Ad', 'Soyad', 'Görev', 'Kart No',
    'Doğum Tarihi', 'Kan Grubu', 'Telefon', 'SGK Meslek Kodu', 'SGK Meslek Adı',
    'SGK İşe Giriş Tarihi', 'İşten Çıkış Tarihi', 'İşten Çıkış Kodu', 'Kayıt Tarihi'
  ];
  
  const csvContent = [
    headers.join(','),
    ...personnel.map(person => [
      person.firmaAdi,
      person.tcKimlikNo,
      person.ad,
      person.soyad,
      person.gorev,
      person.kartNo,
      person.dogumTarihi,
      person.kanGrubu,
      person.telefon,
      person.sgkMeslekKodu,
      person.sgkMeslekAdi,
      person.sgkIseGirisTarihi,
      person.istenCikisTarihi,
      person.istenCikisKodu,
      person.kayitTarihi
    ].join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `personel_listesi_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const downloadCSVTemplate = (companies: any[]) => {
  const headers = [
    'Firma Adi', 'TC Kimlik No', 'Ad', 'Soyad', 'Gorev', 'Kart No',
    'Dogum Tarihi', 'Kan Grubu', 'Telefon', 'SGK Meslek Kodu', 'SGK Meslek Adi',
    'SGK Ise Giris Tarihi', 'Isten Cikis Tarihi', 'Isten Cikis Kodu', 'Kayit Tarihi'
  ];
  
  const sampleData = [];
  if (companies.length > 0) {
    const company = companies[0].name;
    sampleData.push([
      company, '12345678901', 'Ahmet', 'Yilmaz', 'Muhendis', '001',
      '1985-05-15', 'A Rh+', '0555 123 45 67', '2141', 'Bilgisayar Muhendisi',
      '2023-01-15', '', '', '2023-01-15'
    ]);
  } else {
    sampleData.push([
      'ÖNCE_FIRMA_EKLEYIN', '12345678901', 'Ahmet', 'Yilmaz', 'Muhendis', '001',
      '1985-05-15', 'A Rh+', '0555 123 45 67', '2141', 'Bilgisayar Muhendisi',
      '2023-01-15', '', '', '2023-01-15'
    ]);
  }
  
  const BOM = '\uFEFF';
  const csvContent = BOM + [
    headers.join(','),
    ...sampleData.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8-sig;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `personel-sablonu-${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};