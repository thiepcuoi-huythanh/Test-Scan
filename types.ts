export interface ScannedItem {
  id: string;
  barcode: string;
  timestamp: string;
  name: string;
  category: string;
  confidence: number;
  synced: boolean;
}

export interface ProductInfo {
  name: string;
  category: string;
}

export enum AppView {
  SCANNER = 'SCANNER',
  LIST = 'LIST',
  SETTINGS = 'SETTINGS'
}

export interface AppSettings {
  googleSheetWebhookUrl: string;
  autoSync: boolean;
}