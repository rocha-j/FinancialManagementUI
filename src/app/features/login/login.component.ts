import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  modo: 'login' | 'registrar' = 'login';
  email = '';
  senha = '';
  nome = '';
  erro = '';
  loading = false;

  async submit() {
    this.erro = '';
    this.loading = true;
    try {
      if (this.modo === 'login') {
        await this.authService.login({ email: this.email, senha: this.senha });
      } else {
        await this.authService.registrar({
          nome: this.nome,
          email: this.email,
          senha: this.senha,
        });
      }
      this.router.navigate(['/']);
    } catch (err: any) {
      this.erro =
        typeof err?.error === 'string'
          ? err.error
          : 'Erro ao autenticar. Verifique suas credenciais.';
    } finally {
      this.loading = false;
    }
  }

  alternarModo() {
    this.modo = this.modo === 'login' ? 'registrar' : 'login';
    this.erro = '';
  }
}
