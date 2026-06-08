import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment.development';
import { Transaction, TransactionCreateDto } from '../models/Transaction';
import { DashbordDto, CategoryTotalDto } from '../models/DashbordDto';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class FinanceiroService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  async GetFinance(filtros: {
    type?: string;
    year?: number;
    month?: number;
  }): Promise<Transaction[]> {
    const query = new URLSearchParams();
    if (filtros.type) query.append('type', filtros.type);
    if (filtros.year) query.append('year', filtros.year.toString());
    if (filtros.month) query.append('month', filtros.month.toString());
    return firstValueFrom(
      this.http.get<Transaction[]>(`${this.apiUrl}/Transaction?${query}`),
    );
  }

  async GetFinanceById(id: number): Promise<Transaction> {
    return firstValueFrom(
      this.http.get<Transaction>(`${this.apiUrl}/Transaction/${id}`),
    );
  }

  async CreateFinance(financa: TransactionCreateDto): Promise<Transaction> {
    return firstValueFrom(
      this.http.post<Transaction>(`${this.apiUrl}/Transaction`, financa),
    );
  }

  async UpdateFinance(id: number, financa: TransactionCreateDto): Promise<void> {
    await firstValueFrom(
      this.http.put<void>(`${this.apiUrl}/Transaction/${id}`, financa),
    );
  }

  async DeleteFinance(id: number): Promise<void> {
    await firstValueFrom(
      this.http.delete<void>(`${this.apiUrl}/Transaction/${id}`),
    );
  }

  async GetDashboardSummary(month: number, year: number): Promise<DashbordDto> {
    return firstValueFrom(
      this.http.get<DashbordDto>(
        `${this.apiUrl}/Dashbord/summary?month=${month}&year=${year}`,
      ),
    );
  }

  async GetByCategory(month?: number, year?: number): Promise<CategoryTotalDto[]> {
    const query = new URLSearchParams();
    if (month) query.append('month', month.toString());
    if (year) query.append('year', year.toString());
    return firstValueFrom(
      this.http.get<CategoryTotalDto[]>(`${this.apiUrl}/Dashbord/by-category?${query}`),
    );
  }

  async ExportCsv(filtros: {
    month?: number;
    year?: number;
    type?: string;
  }): Promise<void> {
    const query = new URLSearchParams();
    if (filtros.month) query.append('month', filtros.month.toString());
    if (filtros.year) query.append('year', filtros.year.toString());
    if (filtros.type) query.append('type', filtros.type);
    const blob = await firstValueFrom(
      this.http.get(`${this.apiUrl}/Reports/csv?${query}`, { responseType: 'blob' }),
    );
    this.downloadBlob(blob, 'transactions.csv');
  }

  async ExportExcel(filtros: {
    month?: number;
    year?: number;
    type?: string;
  }): Promise<void> {
    const query = new URLSearchParams();
    if (filtros.month) query.append('month', filtros.month.toString());
    if (filtros.year) query.append('year', filtros.year.toString());
    if (filtros.type) query.append('type', filtros.type);
    const blob = await firstValueFrom(
      this.http.get(`${this.apiUrl}/Reports/excel?${query}`, {
        responseType: 'blob',
      }),
    );
    this.downloadBlob(blob, 'transactions.xlsx');
  }

  private downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
}
