import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { FinanceiroService } from '../../services/financeiro-service';
import { AuthService } from '../../services/auth.service';
import { Transaction, TransactionCreateDto } from '../../models/Transaction';
import { CATEGORY_MAP } from './mapping/categoryMap';

@Component({
  selector: 'app-home',
  imports: [CommonModule, FormsModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  private financasService = inject(FinanceiroService);
  private authService = inject(AuthService);
  private router = inject(Router);

  filtroTipo: 'R' | 'D' | '' = '';
  filtroAno: number | null = null;
  filtroMes: number | null = null;
  categories = CATEGORY_MAP;
  categoriesList = Object.entries(CATEGORY_MAP).map(([id, cat]) => ({
    id: Number(id),
    ...cat,
  }));

  financas = signal<Transaction[]>([]);
  loading = false;
  removendoId: number | null = null;

  totalReceitas = computed(() =>
    this.financas().filter(f => f.type === 'R').reduce((s, f) => s + (f.amount ?? 0), 0),
  );
  totalDespesas = computed(() =>
    this.financas().filter(f => f.type === 'D').reduce((s, f) => s + (f.amount ?? 0), 0),
  );
  saldo = computed(() => this.totalReceitas() - this.totalDespesas());

  modalAberto = false;
  modalModo: 'criar' | 'editar' = 'criar';
  modalSalvando = false;
  transacaoEditandoId: number | null = null;
  form = {
    type: 'R' as 'R' | 'D',
    description: '',
    amount: null as number | null,
    date: new Date().toISOString().split('T')[0],
    categoryId: 1,
  };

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
    this.loading = true;
    try {
      const params = this.buildParams();
      const result = await this.financasService.GetFinance(params);
      this.financas.set(result);
    } catch (err) {
      console.error('Erro ao obter movimentações:', err);
    } finally {
      this.loading = false;
    }
  }

  private buildParams() {
    const params: { type?: string; year?: number; month?: number } = {};
    if (this.filtroTipo) params.type = this.filtroTipo;
    if (this.filtroAno) params.year = this.filtroAno;
    if (this.filtroMes) params.month = this.filtroMes;
    return params;
  }

  getCategoryName(id: number): string {
    return this.categories[id]?.name ?? '—';
  }

  aplicarFiltros() {
    this.getFinance();
  }

  limparFiltros() {
    this.filtroTipo = '';
    this.filtroAno = null;
    this.filtroMes = null;
    this.getFinance();
  }

  novaTransacao() {
    this.form = {
      type: 'R',
      description: '',
      amount: null,
      date: new Date().toISOString().split('T')[0],
      categoryId: 1,
    };
    this.modalModo = 'criar';
    this.transacaoEditandoId = null;
    this.modalAberto = true;
  }

  editar(t: Transaction) {
    this.form = {
      type: t.type,
      description: t.description ?? '',
      amount: t.amount ?? null,
      date: t.date.split('T')[0],
      categoryId: Number(t.categoryId),
    };
    this.modalModo = 'editar';
    this.transacaoEditandoId = t.id;
    this.modalAberto = true;
  }

  fecharModal() {
    this.modalAberto = false;
  }

  async salvarTransacao() {
    if (!this.form.amount || this.form.amount <= 0) return;

    const dto: TransactionCreateDto = {
      type: this.form.type,
      description: this.form.description || undefined,
      amount: this.form.amount,
      date: this.form.date,
      categoryId: this.form.categoryId,
    };

    this.modalSalvando = true;
    try {
      if (this.modalModo === 'criar') {
        await this.financasService.CreateFinance(dto);
      } else if (this.transacaoEditandoId !== null) {
        await this.financasService.UpdateFinance(this.transacaoEditandoId, dto);
      }
      this.fecharModal();
      await this.getFinance();
    } catch (err) {
      console.error('Erro ao salvar transação:', err);
    } finally {
      this.modalSalvando = false;
    }
  }

  async remover(id: number) {
    if (!confirm('Deseja remover esta movimentação?')) return;
    this.removendoId = id;
    try {
      await this.financasService.DeleteFinance(id);
      await this.getFinance();
    } catch (err) {
      console.error('Erro ao remover transação:', err);
    } finally {
      this.removendoId = null;
    }
  }

  async exportarCsv() {
    try {
      await this.financasService.ExportCsv(this.buildParams());
    } catch (err) {
      console.error('Erro ao exportar CSV:', err);
    }
  }

  async exportarExcel() {
    try {
      await this.financasService.ExportExcel(this.buildParams());
    } catch (err) {
      console.error('Erro ao exportar Excel:', err);
    }
  }

  irParaDashboard() {
    this.router.navigate(['/dashboard']);
  }

  sair() {
    this.authService.logout();
  }
}
