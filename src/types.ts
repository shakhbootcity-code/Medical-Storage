export interface Item {
  code: string;
  name: string;
}

export interface Entry {
  id: string;
  date: string;
  supplier: string;
  itemCode: string;
  itemName: string;
  quantity: number;
  originalPrice: number;
  discount: number;
  tax: number;
  extras: number;
  expiryDate?: string;
  total: number;
  responsible: string;
  status: 'Completed' | 'Under Review';
}

export interface Dispense {
  id: string;
  date: string;
  itemCode: string;
  itemName: string;
  quantity: number;
  branch: string;
  responsible: string;
}

export interface AppState {
  branches: string[];
  employees: string[];
  items: Item[];
  entries: Entry[];
  dispenses: Dispense[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  image?: string; // base64
}
