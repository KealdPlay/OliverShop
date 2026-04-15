import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ToastService {
  toastMessage = signal<string>('');
  showToast = signal<boolean>(false);
  private timeoutId: any;

  show(message: string, durationInSeconds: number = 5) {
    this.toastMessage.set(message);
    this.showToast.set(true);
    
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
    }
    
    this.timeoutId = setTimeout(() => {
      this.showToast.set(false);
    }, durationInSeconds * 1000);
  }
}
