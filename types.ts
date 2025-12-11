export interface Item {
  code: string;
  name: string;
  unit: string;
  stock: number;
}

export interface PurchaseOrder {
  code: string;
  status: 'OPEN' | 'CLOSED';
  vendor: string;
}

export interface Transaction {
  id: string;
  transCode: string;
  poCode: string;
  date: string;
  itemCode: string;
  itemName: string;
  qty: number;
  timestamp: number;
}

export interface SourceDocument {
  id: string;
  title: string;
  content: string;
  timestamp: number;
}

export enum ReportStatus {
  IDLE = 'IDLE',
  GENERATING = 'GENERATING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export interface ReportState {
  status: ReportStatus;
  content: string;
  error?: string;
}