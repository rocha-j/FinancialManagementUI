import { Component, inject, signal } from '@angular/core';
import { FinanceiroService } from '../../services/financeiro-service';
import { Transaction } from '../../models/Transaction';
import { CATEGORY_MAP } from './mapping/categoryMap';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-home',
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  private financasService = inject(FinanceiroService);

  filtroTipo: 'R' | 'D' | '' = '';
  filtroAno: number | null = null;
  filtroMes: number | null = null;
  categories = CATEGORY_MAP;

  financas = signal<Transaction[]>([]);
  meses = [
    { value: 1, label: 'Janeiro' },
    { value: 2, label: 'Fevereiro' },
    { value: 3, label: 'Março' },
    { value: 4, label: 'Abril' },
    { value: 5, label: 'Maio' },
    { value: 6, label: 'Junho' },
    { value: 7, label: 'Julho' },
    { value: 8, label: 'Agosto' },
    { value: 9, label: 'Setembro' },
    { value: 10, label: 'Outubro' },
    { value: 11, label: 'Novembro' },
    { value: 12, label: 'Dezembro' },
  ];

  constructor() {
    this.getFinance();
  }

  async getFinance() {
    try {
      const params = this.CreateQueryParams();

      const financeResult = await this.financasService.GetFinance(params);
      this.financas.set(financeResult);
    } catch (err) {
      console.error('Erro ao obter dados financeiros:', err);
    }
  }

  private CreateQueryParams() {
    const params: any = {};

    if (this.filtroTipo) params.type = this.filtroTipo;
    if (this.filtroAno) params.year = this.filtroAno;
    if (this.filtroMes) params.month = this.filtroMes;

    return params;
  }

  getCategoryName(id: number): string {
    return this.categories[id]?.name || 'Categoria não encontrada';
  }

  financas2() {
    throw new Error('Method not implemented.');
  }
  remover(arg0: any) {
    throw new Error('Method not implemented.');
  }
  editar(_t71: any) {
    throw new Error('Method not implemented.');
  }
  aplicarFiltros() {
    throw new Error('Method not implemented.');
  }
  novaCategoria() {
    throw new Error('Method not implemented.');
  }
  exportarCsv() {
    throw new Error('Method not implemented.');
  }
  exportarExcel() {
    throw new Error('Method not implemented.');
  }
  irParaDashboard() {
    throw new Error('Method not implemented.');
  }
}
