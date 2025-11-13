export interface PrinterUser {
  id: string;
  name: string;
  department: string;
  printerId: string;
}

export interface Printer {
  id: string;
  model: string;
  cartridgeNumber: string;
}

export interface RenovationProject {
  id: string;
  description: string;
  startDate: string; 
  endDate: string;
}
