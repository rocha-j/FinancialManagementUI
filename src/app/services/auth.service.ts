import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment.development';

export interface LoginRequest {
  email: string;
  senha: string;
}

export interface RegisterRequest {
  nome: string;
  email: string;
  senha: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private readonly TOKEN_KEY = 'auth_token';

  async login(request: LoginRequest): Promise<void> {
    const response = await firstValueFrom(
      this.http.post<{ token: string }>(
        `${environment.apiUrl}/auth/login`,
        request,
      ),
    );
    localStorage.setItem(this.TOKEN_KEY, response.token);
  }

  async registrar(request: RegisterRequest): Promise<void> {
    const response = await firstValueFrom(
      this.http.post<{ token: string }>(
        `${environment.apiUrl}/auth/registrar`,
        request,
      ),
    );
    localStorage.setItem(this.TOKEN_KEY, response.token);
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }
}
