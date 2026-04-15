import { Injectable, signal, computed, effect, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';

export interface LoginPayload {
  usuario: string;
  contrasena: string;
}

export interface RegisterPayload {
  nombre: string;
  usuario: string;
  contrasena: string;
}

export interface UserData {
  id_usuario: number;
  nombre: string;
  usuario: string;
  rol: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private _token = signal<string | null>(localStorage.getItem('token'));
  private _user = signal<UserData | null>(
    JSON.parse(localStorage.getItem('user') || 'null')
  );

  readonly token = this._token.asReadonly();
  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => !!this._token());
  readonly userName = computed(() => this._user()?.nombre || '');

  constructor() {
    effect(() => {
      const t = this._token();
      const u = this._user();
      if (t) {
        localStorage.setItem('token', t);
      } else {
        localStorage.removeItem('token');
      }
      if (u) {
        localStorage.setItem('user', JSON.stringify(u));
      } else {
        localStorage.removeItem('user');
      }
    });
  }

  getAuthHeaders(): HttpHeaders {
    return new HttpHeaders({
      Authorization: `Bearer ${this._token()}`
    });
  }

  async login(payload: LoginPayload): Promise<void> {
    const res = await firstValueFrom(
      this.http.post<{ token: string; user: UserData }>(
        `${environment.apiUrl}/auth/login`,
        payload
      )
    );
    this._token.set(res.token);
    this._user.set(res.user);
  }

  async register(payload: RegisterPayload): Promise<void> {
    await firstValueFrom(
      this.http.post(`${environment.apiUrl}/auth/register`, payload)
    );
  }

  logout(): void {
    this._token.set(null);
    this._user.set(null);
    this.router.navigate(['/login']);
  }
}
