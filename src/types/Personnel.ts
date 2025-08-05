export interface Personnel {
  id: string;
  firmaAdi: string;
  tcKimlikNo: string;
  ad: string;
  soyad: string;
  gorev: string;
  kartNo: string;
  dogumTarihi: string;
  kanGrubu: string;
  telefon: string;
  sgkMeslekKodu: string;
  sgkMeslekAdi: string;
  sgkIseGirisTarihi: string;
  istenCikisTarihi: string;
  istenCikisKodu: string;
  kayitTarihi: string;
  customFields?: { [key: string]: any };
}