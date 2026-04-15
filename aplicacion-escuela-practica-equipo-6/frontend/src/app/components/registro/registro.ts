import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './registro.html',
  styleUrl: './registro.css'
})
export class RegistroComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  nombre = signal('');
  usuario = signal('');
  contrasena = signal('');
  confirmar = signal('');
  error = signal('');
  success = signal('');
  loading = signal(false);

  async onSubmit() {
    this.error.set('');
    this.success.set('');

    if (this.contrasena() !== this.confirmar()) {
      this.error.set('Las contraseñas no coinciden');
      return;
    }

    if (this.contrasena().length < 6) {
      this.error.set('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    this.loading.set(true);

    try {
      await this.auth.register({
        nombre: this.nombre(),
        usuario: this.usuario(),
        contrasena: this.contrasena()
      });
      this.success.set('¡Cuenta creada exitosamente! Redirigiendo al login...');
      setTimeout(() => this.router.navigate(['/login']), 1500);
    } catch (err: any) {
      this.error.set(err?.error?.message || 'Error al registrar usuario');
    } finally {
      this.loading.set(false);
    }
  }
}
