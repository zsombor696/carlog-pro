import { Component, OnInit, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  authService = inject(AuthService);

  ngOnInit(): void {
    if (this.authService.getToken()) {
      this.authService.getMe().subscribe({
        error: () => this.authService.logout(),
      });
    }
  }

  getDisplayName(): string {
    const email = this.authService.currentUser()?.email;
    return email ? email.split('@')[0] : 'Fiókom';
  }
}
