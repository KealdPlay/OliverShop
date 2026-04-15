import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);

  usuario = signal('');
  contrasena = signal('');
  error = signal('');
  loading = signal(false);

  async onSubmit() {
    this.error.set('');
    this.loading.set(true);

    try {
      await this.auth.login({
        usuario: this.usuario(),
        contrasena: this.contrasena()
      });
      this.toast.show('Sesión iniciada', 5);
      this.router.navigate(['/']);
    } catch (err: any) {
      this.error.set(err?.error?.message || 'Error al iniciar sesión');
    } finally {
      this.loading.set(false);
    }
  }
}
