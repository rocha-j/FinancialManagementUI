export interface Transaction {
  categoryId: any;
  id: number;
  type: 'R' | 'D';
  amount?: number;
  date: string;
  description?: string;
}

export interface TransactionCreateDto {
  type: 'R' | 'D';
  amount?: number;
  date: string;
  categoryId: number;
  description?: string;
}
