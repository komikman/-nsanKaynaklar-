export interface CustomColumn {
  id: string;
  name: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'select' | 'boolean' | 'email' | 'phone';
  required: boolean;
  options?: string[]; // For select type
  defaultValue?: any;
  width: number;
  visible: boolean;
  order: number;
}

export interface ColumnSettings {
  selectCheckbox: number;
  tcKimlikNo: number;
  firmaAdi: number;
  ad: number;
  soyad: number;
  gorev: number;
  kartNo: number;
  dogumTarihi: number;
  kanGrubu: number;
  telefon: number;
  sgkMeslekKodu: number;
  sgkMeslekAdi: number;
  sgkIseGirisTarihi: number;
  istenCikisTarihi: number;
  istenCikisKodu: number;
  kayitTarihi: number;
  actions: number;
  [key: string]: number; // For custom columns
}

export interface ColumnVisibility {
  selectCheckbox: boolean;
  tcKimlikNo: boolean;
  firmaAdi: boolean;
  ad: boolean;
  soyad: boolean;
  gorev: boolean;
  kartNo: boolean;
  dogumTarihi: boolean;
  kanGrubu: boolean;
  telefon: boolean;
  sgkMeslekKodu: boolean;
  sgkMeslekAdi: boolean;
  sgkIseGirisTarihi: boolean;
  istenCikisTarihi: boolean;
  istenCikisKodu: boolean;
  kayitTarihi: boolean;
  actions: boolean;
  [key: string]: boolean; // For custom columns
}

export interface TableSettings {
  columnWidths: ColumnSettings;
  columnVisibility: ColumnVisibility;
  rowHeight: number;
  customColumns: CustomColumn[];
  filterSettings: FilterSettings;
}

export interface FilterSettings {
  enabledFilters: {
    tcKimlikNo: boolean;
    firmaAdi: boolean;
    ad: boolean;
    soyad: boolean;
    gorev: boolean;
    kartNo: boolean;
    telefon: boolean;
    kanGrubu: boolean;
    status: boolean;
    [key: string]: boolean; // For custom columns
  };
  filterLayout: 'grid' | 'inline';
  showFilterSummary: boolean;
  autoApplyFilters: boolean;
}

export const defaultTableSettings: TableSettings = {
  columnWidths: {
    selectCheckbox: 40,
    tcKimlikNo: 100,
    firmaAdi: 140,
    ad: 100,
    soyad: 100,
    gorev: 140,
    kartNo: 70,
    dogumTarihi: 100,
    kanGrubu: 70,
    telefon: 110,
    sgkMeslekKodu: 90,
    sgkMeslekAdi: 100,
    sgkIseGirisTarihi: 100,
    istenCikisTarihi: 100,
    istenCikisKodu: 70,
    kayitTarihi: 100,
    actions: 80,
  },
  columnVisibility: {
    selectCheckbox: true,
    tcKimlikNo: true,
    firmaAdi: true,
    ad: true,
    soyad: true,
    gorev: true,
    kartNo: true,
    dogumTarihi: true,
    kanGrubu: true,
    telefon: true,
    sgkMeslekKodu: true,
    sgkMeslekAdi: true,
    sgkIseGirisTarihi: true,
    istenCikisTarihi: true,
    istenCikisKodu: true,
    kayitTarihi: true,
    actions: true,
  },
  rowHeight: 40,
  customColumns: [],
  filterSettings: {
    enabledFilters: {
      tcKimlikNo: true,
      firmaAdi: true,
      ad: true,
      soyad: true,
      gorev: true,
      kartNo: true,
      telefon: true,
      kanGrubu: true,
      status: true,
    },
    filterLayout: 'grid',
    showFilterSummary: true,
    autoApplyFilters: true,
  },
};