import React, { useState, useMemo } from 'react';
import { Personnel } from '../types/Personnel';
import { useTableSettings } from '../hooks/useTableSettings';
import { CSVConverter } from './CSVConverter';
import { 
  Search, 
  Download, 
  Upload, 
  Edit2, 
  Trash2, 
  Eye, 
  Plus,
  Users,
  Building2,
  Calendar,
  Phone,
  Filter,
  X,
  ChevronDown,
  ChevronUp,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Settings,
  FileText,
  UserCheck,
  UserX,
  Building,
  Briefcase
} from 'lucide-react';

interface PersonnelListProps {
  personnel: Personnel[];
  loading: boolean;
  error: string | null;
  onEdit: (personnel: Personnel) => void;
  onDelete: (id: string) => void;
  onView: (personnel: Personnel) => void;
  onImport: (file: File) => void;
  onAddNew: () => void;
  onBulkDelete: (ids: string[]) => void;
  onBulkCompanyChange: (ids: string[], newCompany: string) => void;
}

type SortField = keyof Personnel | 'status';
type SortDirection = 'asc' | 'desc';

export const PersonnelList: React.FC<PersonnelListProps> = ({
  personnel,
  loading,
  error,
  onEdit,
  onDelete,
  onView,
  onImport,
  onAddNew,
  onBulkDelete,
  onBulkCompanyChange,
}) => {
  const { tableSettings, updateColumnWidth } = useTableSettings();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPersonnel, setSelectedPersonnel] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [showCSVConverter, setShowCSVConverter] = useState(false);
  const [sortField, setSortField] = useState<SortField>('kayitTarihi');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [resizing, setResizing] = useState<{ column: string; startX: number; startWidth: number } | null>(null);
  
  // Filter states
  const [filters, setFilters] = useState({
    tcKimlikNo: '',
    firmaAdi: '',
    ad: '',
    soyad: '',
    gorev: '',
    kartNo: '',
    telefon: '',
    kanGrubu: '',
    status: 'all', // all, active, inactive
  });

  // Get unique values for filter dropdowns
  const uniqueCompanies = useMemo(() => 
    [...new Set(personnel.map(p => p.firmaAdi).filter(Boolean))].sort(),
    [personnel]
  );

  const uniquePositions = useMemo(() => 
    [...new Set(personnel.map(p => p.gorev).filter(Boolean))].sort(),
    [personnel]
  );

  const uniqueBloodTypes = useMemo(() => 
    [...new Set(personnel.map(p => p.kanGrubu).filter(Boolean))].sort(),
    [personnel]
  );

  // Column definitions based on settings
  const getVisibleColumns = () => {
    const columns = [];
    
    if (tableSettings.columnVisibility.selectCheckbox) {
      columns.push({ 
        key: 'select', 
        label: '', 
        width: tableSettings.columnWidths.selectCheckbox,
        sortable: false
      });
    }
    if (tableSettings.columnVisibility.tcKimlikNo) {
      columns.push({ 
        key: 'tcKimlikNo', 
        label: 'T.C. Kimlik No', 
        width: tableSettings.columnWidths.tcKimlikNo,
        sortable: true
      });
    }
    if (tableSettings.columnVisibility.firmaAdi) {
      columns.push({ 
        key: 'firmaAdi', 
        label: 'Firma', 
        width: tableSettings.columnWidths.firmaAdi,
        sortable: true
      });
    }
    if (tableSettings.columnVisibility.ad) {
      columns.push({ 
        key: 'ad', 
        label: 'Ad', 
        width: tableSettings.columnWidths.ad,
        sortable: true
      });
    }
    if (tableSettings.columnVisibility.soyad) {
      columns.push({ 
        key: 'soyad', 
        label: 'Soyad', 
        width: tableSettings.columnWidths.soyad,
        sortable: true
      });
    }
    if (tableSettings.columnVisibility.gorev) {
      columns.push({ 
        key: 'gorev', 
        label: 'Görev', 
        width: tableSettings.columnWidths.gorev,
        sortable: true
      });
    }
    if (tableSettings.columnVisibility.kartNo) {
      columns.push({ 
        key: 'kartNo', 
        label: 'Kart No', 
        width: tableSettings.columnWidths.kartNo,
        sortable: true
      });
    }
    if (tableSettings.columnVisibility.dogumTarihi) {
      columns.push({ 
        key: 'dogumTarihi', 
        label: 'Doğum Tarihi', 
        width: tableSettings.columnWidths.dogumTarihi,
        sortable: true
      });
    }
    if (tableSettings.columnVisibility.kanGrubu) {
      columns.push({ 
        key: 'kanGrubu', 
        label: 'Kan Grubu', 
        width: tableSettings.columnWidths.kanGrubu,
        sortable: true
      });
    }
    if (tableSettings.columnVisibility.telefon) {
      columns.push({ 
        key: 'telefon', 
        label: 'Telefon', 
        width: tableSettings.columnWidths.telefon,
        sortable: true
      });
    }
    if (tableSettings.columnVisibility.sgkMeslekKodu) {
      columns.push({ 
        key: 'sgkMeslekKodu', 
        label: 'SGK Meslek Kodu', 
        width: tableSettings.columnWidths.sgkMeslekKodu,
        sortable: true
      });
    }
    if (tableSettings.columnVisibility.sgkMeslekAdi) {
      columns.push({ 
        key: 'sgkMeslekAdi', 
        label: 'SGK Meslek Adı', 
        width: tableSettings.columnWidths.sgkMeslekAdi,
        sortable: true
      });
    }
    if (tableSettings.columnVisibility.sgkIseGirisTarihi) {
      columns.push({ 
        key: 'sgkIseGirisTarihi', 
        label: 'İşe Giriş', 
        width: tableSettings.columnWidths.sgkIseGirisTarihi,
        sortable: true
      });
    }
    if (tableSettings.columnVisibility.istenCikisTarihi) {
      columns.push({ 
        key: 'istenCikisTarihi', 
        label: 'İşten Çıkış', 
        width: tableSettings.columnWidths.istenCikisTarihi,
        sortable: true
      });
    }
    if (tableSettings.columnVisibility.istenCikisKodu) {
      columns.push({ 
        key: 'istenCikisKodu', 
        label: 'Çıkış Kodu', 
        width: tableSettings.columnWidths.istenCikisKodu,
        sortable: true
      });
    }
    if (tableSettings.columnVisibility.kayitTarihi) {
      columns.push({ 
        key: 'kayitTarihi', 
        label: 'Kayıt Tarihi', 
        width: tableSettings.columnWidths.kayitTarihi,
        sortable: true
      });
    }
    
    // Add custom columns
    tableSettings.customColumns
      .filter(col => tableSettings.columnVisibility[col.id])
      .sort((a, b) => a.order - b.order)
      .forEach(col => {
        columns.push({ 
          key: col.id, 
          label: col.label, 
          width: tableSettings.columnWidths[col.id] || col.width,
          sortable: true,
          isCustom: true,
          type: col.type
        });
      });
    
    if (tableSettings.columnVisibility.actions) {
      columns.push({ 
        key: 'actions', 
        label: 'İşlemler', 
        width: tableSettings.columnWidths.actions,
        sortable: false
      });
    }
    
    return columns;
  };

  // Filter and sort personnel
  const filteredAndSortedPersonnel = useMemo(() => {
    let filtered = personnel.filter(person => {
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch = !searchTerm || (
        person.ad.toLowerCase().includes(searchLower) ||
        person.soyad.toLowerCase().includes(searchLower) ||
        person.tcKimlikNo.includes(searchTerm) ||
        person.firmaAdi.toLowerCase().includes(searchLower) ||
        person.gorev.toLowerCase().includes(searchLower) ||
        person.telefon.includes(searchTerm) ||
        person.kartNo.includes(searchTerm)
      );

      const matchesFilters = (
        (!filters.tcKimlikNo || person.tcKimlikNo.includes(filters.tcKimlikNo)) &&
        (!filters.firmaAdi || person.firmaAdi.toLowerCase().includes(filters.firmaAdi.toLowerCase())) &&
        (!filters.ad || person.ad.toLowerCase().includes(filters.ad.toLowerCase())) &&
        (!filters.soyad || person.soyad.toLowerCase().includes(filters.soyad.toLowerCase())) &&
        (!filters.gorev || person.gorev.toLowerCase().includes(filters.gorev.toLowerCase())) &&
        (!filters.kartNo || person.kartNo.includes(filters.kartNo)) &&
        (!filters.telefon || person.telefon.includes(filters.telefon)) &&
        (!filters.kanGrubu || person.kanGrubu === filters.kanGrubu) &&
        (filters.status === 'all' || 
         (filters.status === 'active' && !person.istenCikisTarihi) ||
         (filters.status === 'inactive' && person.istenCikisTarihi))
      );

      return matchesSearch && matchesFilters;
    });

    // Sort the filtered results
    filtered.sort((a, b) => {
      let aValue: any;
      let bValue: any;

      if (sortField === 'status') {
        aValue = a.istenCikisTarihi ? 'inactive' : 'active';
        bValue = b.istenCikisTarihi ? 'inactive' : 'active';
      } else if (sortField.startsWith('custom_')) {
        aValue = a.customFields?.[sortField] || '';
        bValue = b.customFields?.[sortField] || '';
      } else {
        aValue = a[sortField] || '';
        bValue = b[sortField] || '';
      }

      // Handle date sorting
      if (sortField === 'kayitTarihi' || sortField === 'sgkIseGirisTarihi' || sortField === 'istenCikisTarihi' || sortField === 'dogumTarihi') {
        aValue = aValue ? new Date(aValue).getTime() : 0;
        bValue = bValue ? new Date(bValue).getTime() : 0;
      }

      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [personnel, searchTerm, filters, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="w-4 h-4 text-gray-400" />;
    return sortDirection === 'asc' ? 
      <ArrowUp className="w-4 h-4 text-blue-600" /> : 
      <ArrowDown className="w-4 h-4 text-blue-600" />;
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedPersonnel(filteredAndSortedPersonnel.map(p => p.id));
    } else {
      setSelectedPersonnel([]);
    }
  };

  const handleSelectPersonnel = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedPersonnel([...selectedPersonnel, id]);
    } else {
      setSelectedPersonnel(selectedPersonnel.filter(pid => pid !== id));
    }
  };

  const clearFilters = () => {
    setFilters({
      tcKimlikNo: '',
      firmaAdi: '',
      ad: '',
      soyad: '',
      gorev: '',
      kartNo: '',
      telefon: '',
      kanGrubu: '',
      status: 'all',
    });
    setSearchTerm('');
  };

  const hasActiveFilters = Object.values(filters).some(value => value && value !== 'all') || searchTerm;

  const exportToCSV = () => {
    const visibleColumns = getVisibleColumns().filter(col => col.key !== 'select' && col.key !== 'actions');
    const headers = visibleColumns.map(col => col.label);
    
    const csvContent = [
      headers.join(','),
      ...filteredAndSortedPersonnel.map(person => 
        visibleColumns.map(col => {
          const value = renderCellContent(person, col.key, (col as any).type);
          return `"${value}"`;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `personel-listesi-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('tr-TR');
  };

  const renderCellContent = (person: Personnel, columnKey: string, columnType?: string) => {
    if (columnKey === 'select') {
      return (
        <input
          type="checkbox"
          checked={selectedPersonnel.includes(person.id)}
          onChange={(e) => handleSelectPersonnel(person.id, e.target.checked)}
          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
      );
    }

    if (columnKey === 'actions') {
      return (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => onView(person)}
            className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition-colors"
            title="Görüntüle"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            onClick={() => onEdit(person)}
            className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50 transition-colors"
            title="Düzenle"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(person.id)}
            className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition-colors"
            title="Sil"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      );
    }

    // Handle custom columns
    if (columnKey.startsWith('custom_')) {
      const customValue = person.customFields?.[columnKey];
      if (!customValue) return '-';
      
      switch (columnType) {
        case 'boolean':
          return customValue === 'true' ? 'Evet' : 'Hayır';
        case 'date':
          return formatDate(customValue);
        default:
          return customValue;
      }
    }

    // Handle standard columns
    const value = person[columnKey as keyof Personnel];
    
    if (!value) return '-';
    
    // Format dates
    if (columnKey.includes('Tarihi') || columnKey.includes('tarihi')) {
      return formatDate(value as string);
    }
    
    return value;
  };

  // Column resizing handlers
  const handleMouseDown = (e: React.MouseEvent, columnKey: string, currentWidth: number) => {
    e.preventDefault();
    setResizing({
      column: columnKey,
      startX: e.clientX,
      startWidth: currentWidth
    });
  };

  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!resizing) return;
      
      const diff = e.clientX - resizing.startX;
      const newWidth = Math.max(50, Math.min(500, resizing.startWidth + diff));
      
      updateColumnWidth(resizing.column as any, newWidth);
    };

    const handleMouseUp = () => {
      setResizing(null);
    };

    if (resizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [resizing, updateColumnWidth]);

  const renderFilterRow = () => {
    return null; // Filters moved to separate panel
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Personel verileri yükleniyor...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <div className="text-red-500">⚠️</div>
            <div>
              <p className="text-red-600 font-medium">Veri yükleme hatası</p>
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const visibleColumns = getVisibleColumns();

  return (
    <div className="space-y-4">
      {/* Search and Actions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Ad, soyad, TC, firma, görev veya telefon ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center space-x-2 text-sm ${
                showFilters ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Filter className="w-4 h-4" />
              <span>Filtreler</span>
              {showFilters ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setShowCSVConverter(!showCSVConverter)}
              className={`px-3 py-2 rounded-lg transition-colors flex items-center space-x-2 text-sm ${
                showCSVConverter ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>CSV İşlemleri</span>
            </button>
            
            <button
              onClick={onAddNew}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Yeni Personel</span>
            </button>
            
            <button
              onClick={exportToCSV}
              className="px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2 text-sm"
            >
              <Download className="w-4 h-4" />
              <span>Dışa Aktar</span>
            </button>
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedPersonnel.length > 0 && (
          <div className="mt-4 flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <span className="text-sm text-blue-800 font-medium">
              {selectedPersonnel.length} personel seçili
            </span>
            <div className="flex items-center space-x-2">
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    onBulkCompanyChange(selectedPersonnel, e.target.value);
                    setSelectedPersonnel([]);
                  }
                }}
                className="px-2 py-1 text-sm border border-blue-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="">Firma Değiştir</option>
                {uniqueCompanies.map(company => (
                  <option key={company} value={company}>{company}</option>
                ))}
              </select>
              <button
                onClick={() => {
                  onBulkDelete(selectedPersonnel);
                  setSelectedPersonnel([]);
                }}
                className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition-colors flex items-center space-x-1"
              >
                <Trash2 className="w-3 h-3" />
                <span>Sil</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* CSV Converter */}
      {showCSVConverter && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <CSVConverter 
            personnel={personnel}
            onImport={async (importedPersonnel) => {
              for (const person of importedPersonnel) {
                try {
                  console.log('Importing person:', person);
                } catch (err) {
                  console.error('Import error:', err);
                }
              }
              return importedPersonnel.length;
            }}
          />
        </div>
      )}

      {/* Filter Panel */}
      {showFilters && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">Filtreler</h3>
            </div>
            <button
              onClick={clearFilters}
              className="px-3 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors flex items-center space-x-1 text-sm"
            >
              <X className="w-3 h-3" />
              <span>Temizle</span>
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {/* TC Kimlik No Filter */}
            {tableSettings.filterSettings.enabledFilters.tcKimlikNo && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">T.C. Kimlik No</label>
                <input
                  type="text"
                  value={filters.tcKimlikNo}
                  onChange={(e) => setFilters(prev => ({ ...prev, tcKimlikNo: e.target.value }))}
                  placeholder="TC Kimlik No ara..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            {/* Firma Filter */}
            {tableSettings.filterSettings.enabledFilters.firmaAdi && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Firma</label>
                <select
                  value={filters.firmaAdi}
                  onChange={(e) => setFilters(prev => ({ ...prev, firmaAdi: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Tüm Firmalar</option>
                  {uniqueCompanies.map(company => (
                    <option key={company} value={company}>{company}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Ad Filter */}
            {tableSettings.filterSettings.enabledFilters.ad && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ad</label>
                <input
                  type="text"
                  value={filters.ad}
                  onChange={(e) => setFilters(prev => ({ ...prev, ad: e.target.value }))}
                  placeholder="Ad ara..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            {/* Soyad Filter */}
            {tableSettings.filterSettings.enabledFilters.soyad && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Soyad</label>
                <input
                  type="text"
                  value={filters.soyad}
                  onChange={(e) => setFilters(prev => ({ ...prev, soyad: e.target.value }))}
                  placeholder="Soyad ara..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            {/* Görev Filter */}
            {tableSettings.filterSettings.enabledFilters.gorev && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Görev</label>
                <select
                  value={filters.gorev}
                  onChange={(e) => setFilters(prev => ({ ...prev, gorev: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Tüm Görevler</option>
                  {uniquePositions.map(position => (
                    <option key={position} value={position}>{position}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Kart No Filter */}
            {tableSettings.filterSettings.enabledFilters.kartNo && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kart No</label>
                <input
                  type="text"
                  value={filters.kartNo}
                  onChange={(e) => setFilters(prev => ({ ...prev, kartNo: e.target.value }))}
                  placeholder="Kart No ara..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            {/* Telefon Filter */}
            {tableSettings.filterSettings.enabledFilters.telefon && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Telefon</label>
                <input
                  type="text"
                  value={filters.telefon}
                  onChange={(e) => setFilters(prev => ({ ...prev, telefon: e.target.value }))}
                  placeholder="Telefon ara..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            {/* Kan Grubu Filter */}
            {tableSettings.filterSettings.enabledFilters.kanGrubu && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kan Grubu</label>
                <select
                  value={filters.kanGrubu}
                  onChange={(e) => setFilters(prev => ({ ...prev, kanGrubu: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Tüm Kan Grupları</option>
                  {uniqueBloodTypes.map(bloodType => (
                    <option key={bloodType} value={bloodType}>{bloodType}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Durum Filter */}
            {tableSettings.filterSettings.enabledFilters.status && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Durum</label>
                <select
                  value={filters.status}
                  onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Tüm Durumlar</option>
                  <option value="active">Aktif</option>
                  <option value="inactive">İşten Ayrılan</option>
                </select>
              </div>
            )}

            {/* Custom Column Filters */}
            {tableSettings.customColumns
              .filter(col => tableSettings.filterSettings.enabledFilters[col.id])
              .map(customColumn => (
                <div key={customColumn.id}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{customColumn.label}</label>
                  {customColumn.type === 'select' ? (
                    <select
                      value={filters[customColumn.id as keyof typeof filters] || ''}
                      onChange={(e) => setFilters(prev => ({ ...prev, [customColumn.id]: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Tümü</option>
                      {customColumn.options?.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={customColumn.type === 'number' ? 'number' : 'text'}
                      value={filters[customColumn.id as keyof typeof filters] || ''}
                      onChange={(e) => setFilters(prev => ({ ...prev, [customColumn.id]: e.target.value }))}
                      placeholder={`${customColumn.label} ara...`}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  )}
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Filter Summary */}
      {tableSettings.filterSettings.showFilterSummary && hasActiveFilters && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div className="text-sm text-blue-800">
              <span className="font-medium">{filteredAndSortedPersonnel.length}</span> sonuç gösteriliyor
              {filteredAndSortedPersonnel.length !== personnel.length && (
                <span className="text-blue-600"> (toplam {personnel.length})</span>
              )}
            </div>
            <button
              onClick={clearFilters}
              className="text-sm text-blue-600 hover:text-blue-800 flex items-center space-x-1"
            >
              <X className="w-3 h-3" />
              <span>Temizle</span>
            </button>
          </div>
        </div>
      )}

      {/* Personnel Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full" style={{ minWidth: visibleColumns.reduce((sum, col) => sum + col.width, 0) }}>
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {visibleColumns.map((column) => (
                  <th
                    key={column.key}
                    className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200 last:border-r-0 relative group"
                    style={{ 
                      width: column.width, 
                      minWidth: column.width, 
                      maxWidth: column.width 
                    }}
                  >
                    <div className={`flex items-center ${column.key === 'select' ? 'justify-center' : 'justify-between'}`}>
                      {column.key === 'select' ? (
                        <input
                          type="checkbox"
                          checked={selectedPersonnel.length === filteredAndSortedPersonnel.length && filteredAndSortedPersonnel.length > 0}
                          onChange={(e) => handleSelectAll(e.target.checked)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                      ) : column.key === 'actions' ? (
                        <span>{column.label}</span>
                      ) : column.sortable ? (
                        <button
                          onClick={() => handleSort(column.key as SortField)}
                          className="flex items-center space-x-1 hover:text-gray-700 transition-colors"
                        >
                          <span>{column.label}</span>
                          {getSortIcon(column.key as SortField)}
                        </button>
                      ) : (
                        <span>{column.label}</span>
                      )}
                      
                      {/* Column resize handle */}
                      {column.key !== 'actions' && (
                        <div
                          className="absolute right-0 top-0 bottom-0 w-1 cursor-col-resize hover:bg-blue-300 opacity-0 group-hover:opacity-100 transition-opacity"
                          onMouseDown={(e) => handleMouseDown(e, column.key, column.width)}
                        />
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              <style jsx>{`
                table {
                  table-layout: fixed;
                }
              `}</style>
              {filteredAndSortedPersonnel.length > 0 ? (
                filteredAndSortedPersonnel.map((person) => (
                  <tr 
                    key={person.id} 
                    className="hover:bg-gray-50 transition-colors border-b border-gray-100 cursor-pointer"
                    style={{ height: tableSettings.rowHeight }}
                    onDoubleClick={() => onEdit(person)}
                    title="Çift tıklayarak düzenle"
                  >
                    {visibleColumns.map((column) => (
                      <td
                        key={column.key}
                        style={{ 
                          width: column.width, 
                          minWidth: column.width, 
                          maxWidth: column.width 
                        }}
                        className="px-3 py-2 text-sm text-gray-900 border-r border-gray-100 last:border-r-0"
                      >
                        <div className={`flex items-center overflow-hidden ${column.key === 'select' ? 'justify-center' : ''}`}>
                          {column.key === 'firmaAdi' && <Building className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" />}
                          {column.key === 'gorev' && <Briefcase className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" />}
                          {column.key === 'telefon' && person.telefon && <Phone className="w-4 h-4 text-gray-400 mr-2 flex-shrink-0" />}
                          
                          {/* Status indicator at the beginning of name */}
                          {column.key === 'ad' && (
                            <div className="mr-2 flex-shrink-0">
                              {person.istenCikisTarihi ? (
                                <UserX className="w-4 h-4 text-red-500" title="İşten Ayrılmış" />
                              ) : (
                                <UserCheck className="w-4 h-4 text-green-500" title="Aktif" />
                              )}
                            </div>
                          )}
                          
                          <span className="truncate flex-1 min-w-0" title={String(renderCellContent(person, column.key, (column as any).type))}>
                            {renderCellContent(person, column.key, (column as any).type)}
                          </span>
                          
                        </div>
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={visibleColumns.length} className="px-6 py-12 text-center border-r border-gray-100 last:border-r-0">
                    <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 mb-2">
                      {hasActiveFilters
                        ? 'Filtrelere uygun personel bulunamadı'
                        : 'Henüz personel eklenmemiş'}
                    </p>
                    {!hasActiveFilters && (
                      <button
                        onClick={onAddNew}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        İlk Personeli Ekle
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div className="flex items-center justify-center space-x-2">
            <Users className="w-5 h-5 text-blue-600" />
            <div>
              <p className="text-lg font-bold text-gray-900">{personnel.length}</p>
              <p className="text-sm text-gray-600">Toplam</p>
            </div>
          </div>
          
          <div className="flex items-center justify-center space-x-2">
            <UserCheck className="w-5 h-5 text-green-600" />
            <div>
              <p className="text-lg font-bold text-green-600">
                {personnel.filter(p => !p.istenCikisTarihi).length}
              </p>
              <p className="text-sm text-gray-600">Aktif</p>
            </div>
          </div>
          
          <div className="flex items-center justify-center space-x-2">
            <UserX className="w-5 h-5 text-red-600" />
            <div>
              <p className="text-lg font-bold text-red-600">
                {personnel.filter(p => p.istenCikisTarihi).length}
              </p>
              <p className="text-sm text-gray-600">Ayrılan</p>
            </div>
          </div>
          
          <div className="flex items-center justify-center space-x-2">
            <Building className="w-5 h-5 text-purple-600" />
            <div>
              <p className="text-lg font-bold text-purple-600">
                {[...new Set(personnel.map(p => p.firmaAdi))].length}
              </p>
              <p className="text-sm text-gray-600">Firma</p>
            </div>
          </div>
        </div>
        
        {selectedPersonnel.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-300 text-center">
            <p className="text-sm text-blue-800">
              <span className="font-medium">{selectedPersonnel.length}</span> personel seçili
            </p>
          </div>
        )}
      </div>
    </div>
  );
};