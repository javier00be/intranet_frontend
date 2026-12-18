import { Component, inject, signal, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, InputTextModule, PasswordModule, ButtonModule, MessageModule],
  templateUrl: './reset-password.component.html'
})
export class ResetPasswordComponent implements OnInit {
  authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  token       = signal('');
  newPassword = signal('');
  confirm     = signal('');
  error       = signal('');
  success     = signal('');

  ngOnInit(): void {
    const t = this.route.snapshot.queryParamMap.get('token');
    if (!t) {
      this.error.set('El enlace no es válido o ya fue utilizado.');
    } else {
      this.token.set(t);
    }
  }

  async onSubmit(): Promise<void> {
    this.error.set('');
    this.success.set('');

    if (!this.newPassword() || !this.confirm()) {
      this.error.set('Completá ambos campos.');
      return;
    }
    if (this.newPassword().length < 6) {
      this.error.set('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (this.newPassword() !== this.confirm()) {
      this.error.set('Las contraseñas no coinciden.');
      return;
    }

    const response = await this.authService.resetPassword(this.token(), this.newPassword());

    if (response.success) {
      this.success.set(response.message || 'Contraseña actualizada. Ya podés iniciar sesión.');
    } else {
      this.error.set(response.message || 'No se pudo restablecer la contraseña.');
    }
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }
}
