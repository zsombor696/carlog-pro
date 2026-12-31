import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './account.html',
  styleUrl: './account.css',
})
export class Account implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  isLoggedIn = false;

  // --- Bejelentkezés / Regisztráció ---
  authMode: 'login' | 'register' = 'login';
  email = '';
  password = '';
  confirmPassword = '';
  authError: string | null = null;
  isSubmitting = false;

  // --- Email módosítás ---
  newEmail = '';
  emailMessage: string | null = null;
  emailError: string | null = null;
  isUpdatingEmail = false;

  // --- Jelszó módosítás ---
  newPassword = '';
  newConfirmPassword = '';
  passwordMessage: string | null = null;
  passwordError: string | null = null;
  isUpdatingPassword = false;
  // --- Profilkep ---
  userEmail = '';
  joinedAt = '';
  avatarUrl: string | null = null;
  isUploadingAvatar = false;

  ngOnInit(): void {
    this.isLoggedIn = !!this.authService.getToken();
    if (this.isLoggedIn) {
      this.loadProfile();
    }
  }

  switchAuthMode(mode: 'login' | 'register'): void {
    this.authMode = mode;
    this.authError = null;
    this.confirmPassword = '';
  }

  login(): void {
    this.authError = null;

    if (!this.email.trim() || !this.password) {
      this.authError = 'Kérlek add meg az email címedet és a jelszavadat.';
      return;
    }

    this.isSubmitting = true;
    this.authService.login(this.email.trim(), this.password).subscribe({
      next: () => {
        this.isLoggedIn = true;
        this.isSubmitting = false;
        this.router.navigate(['/cars']);
      },
      error: (err) => {
        this.isSubmitting = false;
        this.authError = err.error?.detail || 'Hibás email cím vagy jelszó.';
        this.cdr.detectChanges();
      },
    });
  }

  register(): void {
    this.authError = null;

    if (!this.email.trim() || !this.password || !this.confirmPassword) {
      this.authError = 'Minden mező kitöltése kötelező.';
      return;
    }

    if (this.password.length < 6) {
      this.authError = 'A jelszónak legalább 6 karakter hosszúnak kell lennie.';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.authError = 'A két jelszó nem egyezik.';
      return;
    }

    this.isSubmitting = true;
    this.authService.register(this.email.trim(), this.password).subscribe({
      next: () => {
        // Regisztráció után egyből be is jelentkeztetjük
        this.login();
      },
      error: (err) => {
        this.isSubmitting = false;
        this.authError = err.error?.detail || 'Sikertelen regisztráció. Próbáld újra.';
        this.cdr.detectChanges();
      },
    });
  }

  changeEmail(): void {
    this.emailMessage = null;
    this.emailError = null;

    if (!this.newEmail.trim()) {
      this.emailError = 'Add meg az új email címet.';
      return;
    }

    this.isUpdatingEmail = true;
    this.authService.updateEmail(this.newEmail.trim()).subscribe({
      next: () => {
        this.isUpdatingEmail = false;
        this.emailMessage = 'Az email cím sikeresen frissítve.';
        this.newEmail = '';
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isUpdatingEmail = false;
        this.emailError = err.error?.detail || 'Nem sikerült módosítani az email címet.';
        this.cdr.detectChanges();
      },
    });
  }

  changePassword(): void {
    this.passwordMessage = null;
    this.passwordError = null;

    if (!this.newPassword || !this.newConfirmPassword) {
      this.passwordError = 'Mindkét jelszómezőt töltsd ki.';
      return;
    }

    if (this.newPassword.length < 6) {
      this.passwordError = 'A jelszónak legalább 6 karakter hosszúnak kell lennie.';
      return;
    }

    if (this.newPassword !== this.newConfirmPassword) {
      this.passwordError = 'A két jelszó nem egyezik.';
      return;
    }

    this.isUpdatingPassword = true;
    this.authService.updatePassword(this.newPassword).subscribe({
      next: () => {
        this.isUpdatingPassword = false;
        this.passwordMessage = 'A jelszó sikeresen frissítve.';
        this.newPassword = '';
        this.newConfirmPassword = '';
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isUpdatingPassword = false;
        this.passwordError = err.error?.detail || 'Nem sikerült módosítani a jelszót.';
        this.cdr.detectChanges();
      },
    });
  }

  logout(): void {
    this.authService.logout();
    this.isLoggedIn = false;
    this.router.navigate(['/']);
  }


  loadProfile(): void {
    this.authService.getMe().subscribe({
      next: (data) => {
        this.userEmail = data.email;
        this.joinedAt = data.created_at;
        this.avatarUrl = data.avatar_url;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Profil betöltési hiba:', err),
    });
  }
    // --- Toast (lebegő értesítés) ---
  toastMessage: string | null = null;
  toastType: 'error' | 'success' = 'error';
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  showToast(message: string, type: 'error' | 'success' = 'error'): void {
    this.toastMessage = message;
    this.toastType = type;

    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }

    this.toastTimer = setTimeout(() => {
      this.toastMessage = null;
      this.cdr.detectChanges();
    }, 5000);

    this.cdr.detectChanges();
  }

  onAvatarSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.isUploadingAvatar = true;
    this.authService.uploadAvatar(file).subscribe({
      next: (res) => {
        this.avatarUrl = `${res.avatar_url}?t=${Date.now()}`;
        this.isUploadingAvatar = false;
        this.showToast('Profilkép sikeresen frissítve!', 'success');
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isUploadingAvatar = false;
        this.showToast(
          err.error?.detail || 'Nem sikerült feltölteni a profilképet.',
          'error'
        );
        this.cdr.detectChanges();
      },
    });
  }
}