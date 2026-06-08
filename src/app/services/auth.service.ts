import { Injectable, signal, computed, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

export interface User {
  id: number;
  nome: string;
  email: string;
  role: string;
}

interface AuthResponse {
  token: string;
  user: User;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  private _user = signal<User | null>(null);
  private _token = signal<string | null>(null);

  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => !!this._user());
  readonly isAdmin = computed(() => this._user()?.role === 'admin');

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('user');
      if (token && userStr) {
        try {
          this._token.set(token);
          this._user.set(JSON.parse(userStr));
        } catch {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
    }
  }

  async cadastro(nome: string, email: string, senha: string): Promise<void> {
    try {
      const data = await firstValueFrom(
        this.http.post<AuthResponse>('/api/auth/cadastro', { nome, email, senha })
      );
      this.saveAuth(data.token, data.user);
    } catch (err: any) {
      throw new Error(err.error?.error || 'Erro no cadastro');
    }
  }

  async login(email: string, senha: string): Promise<void> {
    try {
      const data = await firstValueFrom(
        this.http.post<AuthResponse>('/api/auth/login', { email, senha })
      );
      this.saveAuth(data.token, data.user);
    } catch (err: any) {
      throw new Error(err.error?.error || 'Erro no login');
    }
  }

  async atualizarPerfil(nome?: string, email?: string, senha?: string): Promise<void> {
    try {
      const payload: any = {};
      if (nome) payload.nome = nome;
      if (email) payload.email = email;
      if (senha) payload.senha = senha;

      const data = await firstValueFrom(
        this.http.put<AuthResponse>('/api/auth/me', payload)
      );
      this.saveAuth(data.token, data.user);
    } catch (err: any) {
      throw new Error(err.error?.error || 'Erro ao atualizar perfil');
    }
  }

  async deletarConta(): Promise<void> {
    try {
      await firstValueFrom(this.http.delete('/api/auth/me'));
      this.logout();
    } catch (err: any) {
      throw new Error(err.error?.error || 'Erro ao deletar conta');
    }
  }

  logout(): void {
    this._token.set(null);
    this._user.set(null);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    this.router.navigate(['/']);
  }

  getToken(): string | null {
    return this._token();
  }

  private saveAuth(token: string, user: User): void {
    this._token.set(token);
    this._user.set(user);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
    }
  }
}
