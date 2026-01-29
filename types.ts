
export interface Contact {
  id: string;
  name: string;
  phone: string;
  normalizedPhone: string;
  email?: string;
  otherData: string;
  originalFile: string;
  isDuplicate: boolean;
}

export enum FileType {
  CSV = 'text/csv',
  XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  XLS = 'application/vnd.ms-excel',
  TXT = 'text/plain'
}

export interface Stats {
  total: number;
  uniques: number;
  duplicates: number;
}
