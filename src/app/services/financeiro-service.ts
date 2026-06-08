import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../environments/environment.development';
import { Transaction, TransactionCreateDto } from '../models/Transaction';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class FinanceiroService {
  http = inject(HttpClient);
  url = environment;

  async GetFinance(filtros: {
    type?: string;
    year?: number;
    month?: number;
  }): Promise<Transaction[]> {
    const query = new URLSearchParams();

    if (filtros.type) query.append('type', filtros.type);
    if (filtros.year) query.append('year', filtros.year.toString());
    if (filtros.month) query.append('month', filtros.month.toString());

    const url = `${this.url.apiUrl}/transactions?${query.toString()}`;

    const response = await this.http.get<Transaction[]>(url);

    return firstValueFrom(response);
  }

  async GetFinanceById(id: number): Promise<Transaction> {
    const financa$ = this.http.get<Transaction>(
      `${this.url.apiUrl}/transactions/${id}`,
    );
    const response = await firstValueFrom(financa$);

    return response;
  }

  async CreateFinance(financa: TransactionCreateDto): Promise<Transaction> {
    const financa$ = this.http.post<Transaction>(
      `${this.url.apiUrl}/transactions`,
      financa,
    );
    const response = await firstValueFrom(financa$);

    return response;
  }

  async UpdateFinance(
    id: number,
    financa: TransactionCreateDto,
  ): Promise<Transaction> {
    const financa$ = this.http.put<Transaction>(
      `${this.url.apiUrl}/transactions/${id}`,
      financa,
    );
    const response = await firstValueFrom(financa$);

    return response;
  }

  async DeleteFinance(id: number): Promise<Transaction> {

    const financa$ = this.http.delete<Transaction>(
      `${this.url.apiUrl}/transactions/${id}`,
    );
    const response = await firstValueFrom(financa$);

    return response;
  }
}
