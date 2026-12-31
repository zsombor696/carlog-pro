import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CarService } from '../../services/car.service';
import { AuthService } from '../../services/auth.service';
import { Car, CarCreate } from '../../models/car.model';

@Component({
  selector: 'app-cars',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DecimalPipe],
  templateUrl: './cars.html',
  styleUrl: './cars.css',
})
export class Cars implements OnInit {
  private carService = inject(CarService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  isLoggedIn = false;
  authMode: 'login' | 'register' = 'login';
  email = '';
  password = '';
  confirmPassword = '';
  authError: string | null = null;
  isSubmitting = false;

  cars: Car[] = [];
  newCar: {
    brand: string;
    model: string;
    year: number;
    current_mileage: number | null;
  } = {
      brand: '',
      model: '',
      year: 2026,
      current_mileage: null,
    };


  ngOnInit(): void {
    if (this.authService.getToken()) {
      this.isLoggedIn = true;
      this.loadCars();
    }
  }

  switchAuthMode(mode: 'login' | 'register'): void {
    this.authMode = mode;
    this.authError = null;
    this.confirmPassword = '';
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
        this.login();
      },
      error: (err) => {
        this.isSubmitting = false;
        this.authError = err.error?.detail || 'Sikertelen regisztráció. Próbáld újra.';
        this.cdr.detectChanges();
      },
    });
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
        this.loadCars();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isSubmitting = false;
        this.authError = err.error?.detail || 'Hibás email cím vagy jelszó.';
        this.cdr.detectChanges();
      },
    });
  }

  logout(): void {
    this.authService.logout();
    this.isLoggedIn = false;
    this.cars = [];
    this.password = '';
    this.confirmPassword = '';
    this.authError = null;
  }

  loadCars(): void {
    this.carService.getCars().subscribe({
      next: (data) => {
        this.cars = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Hiba az autók lekérésekor:', err),
    });
  }

  addCar(): void {
    if (!this.newCar.brand || !this.newCar.model) return;

    const payload: CarCreate = {
      ...this.newCar,
      current_mileage: this.newCar.current_mileage ?? 0,
    };

    this.carService.createCar(payload).subscribe({
      next: (created) => {
        this.cars = [...this.cars, created];
        this.newCar = { brand: '', model: '', year: 2026, current_mileage: null };
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Hiba hozzáadáskor:', err),
    });
  }

  getTotalCost(car: Car): number {
    return (car.service_logs ?? []).reduce((sum, log) => sum + (log.cost ?? 0), 0);
  }

  getTotalFleetCost(): number {
    return this.cars.reduce((sum, car) => sum + this.getTotalCost(car), 0);
  }
}
