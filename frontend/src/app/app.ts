import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CarService } from './services/car.service';
import { AuthService } from './services/auth.service'; // vagy auth.service, ha átnevezted!
import { Car, CarCreate } from './models/car.model';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private carService = inject(CarService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  isLoggedIn = false;
  email = '';
  password = '';

  cars: Car[] = [];
  newCar: CarCreate = {
    brand: '',
    model: '',
    year: 2026,
    current_mileage: 0
  };

  ngOnInit(): void {
    // Csak akkor kérjük le az autókat, ha már van elmentett token!
    if (this.authService.getToken()) {
      this.isLoggedIn = true;
      this.loadCars();
    }
  }
  register(): void {
    this.authService.register(this.email, this.password).subscribe({
      next: () => {
        alert('Sikeres regisztráció! Most már bejelentkezhetsz.');
      },
      error: (err) => console.error('Regisztrációs hiba:', err.error?.detail || err)
    });
  }

  login(): void {
    this.authService.login(this.email, this.password).subscribe({
      next: () => {
        this.isLoggedIn = true;
        this.loadCars();
      },
      error: (err) => console.error('Bejelentkezési hiba:', err)
    });
  }

  logout(): void {
    this.authService.logout();
    this.isLoggedIn = false;
    this.cars = [];
  }

loadCars(): void {
    this.carService.getCars().subscribe({
      next: (data) => {
        this.cars = data;
        this.cdr.detectChanges(); // <-- 2. sor (azonnal frissíti a nézetet!)
      },
      error: (err) => console.error('Hiba az autók lekérésekor:', err)
    });
  }

  addCar(): void {
    if (!this.newCar.brand || !this.newCar.model) return;
    this.carService.createCar(this.newCar).subscribe({
      next: (created) => {
        this.cars = [...this.cars, created]; // push helyett új tömb (Angular-barátabb)
        this.newCar = { brand: '', model: '', year: 2026, current_mileage: 0 };
        this.cdr.detectChanges(); // <-- 3. sor (azonnal megjelenik!)
      },
      error: (err) => console.error('Hiba hozzáadáskor:', err)
    }); 
  }

  editingCarId: number | null = null;
  editCarData: { brand: string; model: string; year: number; current_mileage: number } = {
    brand: '',
    model: '',
    year: 2026,
    current_mileage: 0
  };

  deleteCar(id: number): void {
    this.carService.deleteCar(id).subscribe({
      next: () => {
        this.cars = this.cars.filter(c => c.id !== id);
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Hiba törléskor:', err.error?.detail || err)
    });
  }

  startEdit(car: Car): void {
    this.editingCarId = car.id;
    this.editCarData = {
      brand: car.brand,
      model: car.model,
      year: car.year,
      current_mileage: car.current_mileage
    };
  }

  cancelEdit(): void {
    this.editingCarId = null;
  }

  saveEdit(id: number): void {
    this.carService.updateCar(id, this.editCarData).subscribe({
      next: (updated) => {
        this.cars = this.cars.map(c => (c.id === id ? updated : c));
        this.editingCarId = null;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Hiba szerkesztéskor:', err.error?.detail || err)
    });
  }
  selectedCarId: number | null = null;
  newLog = {
    title: '',
    mileage: 0,
    cost: 0,
    service_date: '2026-12-28',
    notes: ''
  };

  toggleLogs(carId: number): void {
    this.selectedCarId = this.selectedCarId === carId ? null : carId;
  }
  getTotalCost(car: Car): number {
  return (car.service_logs ?? []).reduce((sum, log) => sum + (log.cost ?? 0), 0);
  }

  getTotalFleetCost(): number {
  return this.cars.reduce((sum, car) => sum + this.getTotalCost(car), 0);
}

  addLog(car: Car): void {
    this.carService.addLog(car.id, this.newLog).subscribe({
      next: (createdLog) => {
        if (!car.service_logs) {
          car.service_logs = [];
        }
        car.service_logs.push(createdLog);
        this.newLog = { title: '', mileage: 0, cost: 0, service_date: '2026-12-28', notes: '' };
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Hiba szerviznapló hozzáadásakor:', err.error?.detail || err)
    });
  }

  deleteLog(car: Car, logId: number): void {
    this.carService.deleteLog(car.id, logId).subscribe({
      next: () => {
        car.service_logs = (car.service_logs || []).filter(l => l.id !== logId);
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Hiba szerviznapló törlésekor:', err.error?.detail || err)
    });
  }
}