export interface DashbordDto {
  receitas: number;
  despesas: number;
  saldo: number;
  saldoAnterio: number;
  diferenca: number;
  percentualCrescimento: number;
}

export interface CategoryTotalDto {
  categoryId: number;
  total: number;
  categoryName?: string;
}
