import {
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { FinanceiroService } from '../../services/financeiro-service';
import { AuthService } from '../../services/auth.service';
import { DashbordDto, CategoryTotalDto } from '../../models/DashbordDto';
import { CATEGORY_MAP } from '../home/mapping/categoryMap';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit, OnDestroy {
  @ViewChild('donutCanvas') donutCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('barCanvas')   barCanvas!:   ElementRef<HTMLCanvasElement>;

  private service    = inject(FinanceiroService);
  private authService = inject(AuthService);
  private router     = inject(Router);

  categories = CATEGORY_MAP;
  mes  = new Date().getMonth() + 1;
  ano  = new Date().getFullYear();

  summary    = signal<DashbordDto | null>(null);
  byCategory = signal<CategoryTotalDto[]>([]);
  loading    = false;

  meses = [
    { value: 1,  label: 'Janeiro'   }, { value: 2,  label: 'Fevereiro' },
    { value: 3,  label: 'Março'     }, { value: 4,  label: 'Abril'     },
    { value: 5,  label: 'Maio'      }, { value: 6,  label: 'Junho'     },
    { value: 7,  label: 'Julho'     }, { value: 8,  label: 'Agosto'    },
    { value: 9,  label: 'Setembro'  }, { value: 10, label: 'Outubro'   },
    { value: 11, label: 'Novembro'  }, { value: 12, label: 'Dezembro'  },
  ];

  private donutChart?: Chart;
  private barChart?:   Chart;

  ngOnInit() { this.carregar(); }

  ngOnDestroy() {
    this.donutChart?.destroy();
    this.barChart?.destroy();
  }

  async carregar() {
    this.loading = true;
    try {
      const [s, c] = await Promise.all([
        this.service.GetDashboardSummary(this.mes, this.ano),
        this.service.GetByCategory(this.mes, this.ano),
      ]);
      this.summary.set(s);
      this.byCategory.set(c);
      setTimeout(() => this.renderCharts(), 0);
    } catch (err) {
      console.error('Erro ao carregar dashboard:', err);
    } finally {
      this.loading = false;
    }
  }

  private renderCharts() {
    this.renderDonut();
    this.renderBar();
  }

  private renderDonut() {
    this.donutChart?.destroy();
    const ctx = this.donutCanvas?.nativeElement;
    if (!ctx) return;

    const cats = this.byCategory();
    const labels = cats.map(c => this.categories[c.categoryId]?.name ?? `Cat ${c.categoryId}`);
    const data   = cats.map(c => c.total);
    const colors = cats.map(c => this.categories[c.categoryId]?.color ?? '#B89F83');

    this.donutChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: colors,
          borderColor: '#F5EFE7',
          borderWidth: 3,
          hoverOffset: 8,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              font: { family: 'Poppins', size: 11 },
              color: '#7F6A55',
              padding: 14,
              usePointStyle: true,
              pointStyleWidth: 8,
            },
          },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const val = ctx.parsed as number;
                return ` R$ ${val.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
              },
            },
          },
        },
      },
    });
  }

  private renderBar() {
    this.barChart?.destroy();
    const ctx = this.barCanvas?.nativeElement;
    if (!ctx) return;

    const s = this.summary();
    if (!s) return;

    this.barChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Receitas', 'Despesas', 'Saldo'],
        datasets: [{
          label: 'Valor (R$)',
          data: [s.receitas, s.despesas, Math.abs(s.saldo)],
          backgroundColor: [
            'rgba(77, 140, 111, 0.75)',
            'rgba(184, 92, 74, 0.75)',
            s.saldo >= 0
              ? 'rgba(195, 138, 42, 0.75)'
              : 'rgba(184, 92, 74, 0.45)',
          ],
          borderColor: [
            'rgba(77, 140, 111, 1)',
            'rgba(184, 92, 74, 1)',
            s.saldo >= 0
              ? 'rgba(195, 138, 42, 1)'
              : 'rgba(184, 92, 74, 1)',
          ],
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const val = ctx.parsed.y as number;
                return ` R$ ${val.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              font: { family: 'Poppins', size: 12 },
              color: '#7F6A55',
            },
          },
          y: {
            grid: { color: 'rgba(195, 175, 152, 0.25)' },
            ticks: {
              font: { family: 'Poppins', size: 11 },
              color: '#7F6A55',
              callback: (v) =>
                'R$ ' + Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 0 }),
            },
          },
        },
      },
    });
  }

  getCategoryName(id: number)  { return this.categories[id]?.name  ?? `Categoria ${id}`; }
  getCategoryColor(id: number) { return this.categories[id]?.color ?? '#B89F83'; }
  getNomeMes() { return this.meses.find(m => m.value === this.mes)?.label ?? ''; }

  voltar() { this.router.navigate(['/']); }
  sair()   { this.authService.logout(); }
}
