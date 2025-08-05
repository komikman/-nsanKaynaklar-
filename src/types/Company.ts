export interface Company {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  taxNumber?: string;
  contactPerson?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CompanyStats {
  totalPersonnel: number;
  activePersonnel: number;
  inactivePersonnel: number;
}