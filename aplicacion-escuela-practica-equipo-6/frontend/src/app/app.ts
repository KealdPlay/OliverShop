import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ToastService } from './services/toast.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, CommonModule],
  template: `
    <router-outlet />
    <div class="toast-card" [class.show]="toastService.showToast()">
      <div class="toast-content">
        <span class="icon">✅</span>
        <span class="message">{{ toastService.toastMessage() }}</span>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .toast-card {
      position: fixed;
      bottom: 24px;
      right: 24px;
      background: rgba(20, 20, 20, 0.95);
      backdrop-filter: blur(10px);
      color: white;
      padding: 16px 24px;
      border-radius: 12px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.3);
      border: 1px solid rgba(255,255,255,0.1);
      transform: translateY(100px) scale(0.9);
      opacity: 0;
      transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
      z-index: 9999;
      pointer-events: none;
    }
    .toast-card.show {
      transform: translateY(0) scale(1);
      opacity: 1;
    }
    .toast-content {
      display: flex;
      align-items: center;
      gap: 12px;
      font-family: inherit;
    }
    .icon {
      font-size: 1.2rem;
    }
    .message {
      font-weight: 500;
      font-size: 0.95rem;
      letter-spacing: 0.3px;
    }
  `]
})
export class App {
  toastService = inject(ToastService);
}
