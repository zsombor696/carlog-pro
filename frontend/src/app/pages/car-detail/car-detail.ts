import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CarService } from '../../services/car.service';
import { Car, CarUpdate, ServiceLog } from '../../models/car.model';

@Component({
  selector: 'app-car-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DecimalPipe],
  templateUrl: './car-detail.html',
  styleUrl: './car-detail.css',
})
export class CarDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private carService = inject(CarService);
  private cdr = inject(ChangeDetectorRef);

  car: Car | null = null;
  carId!: number;
  loading = true;
  errorMsg: string | null = null;

  // Autó szerkesztése
  isEditingCar = false;
  editCarData: CarUpdate = {};

  // Új szerviznapló
  newLog = {
    title: '',
    mileage: 0,
    cost: 0,
    service_date: new Date().toISOString().split('T')[0],
    notes: '',
  };

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.carId = Number(idParam);
    if (!this.carId) {
      this.errorMsg = 'Érvénytelen autó azonosító.';
      this.loading = false;
      return;
    }
    this.loadCar();
  }

  loadCar(): void {
    this.loading = true;
    this.carService.getCars().subscribe({
      next: (cars) => {
        const found = cars.find((c) => c.id === this.carId) ?? null;
        if (!found) {
          this.errorMsg = 'Nem található ilyen autó a garázsodban.';
        } else {
          this.car = found;
          this.newLog.mileage = found.current_mileage;
        }
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMsg = err.error?.detail || 'Hiba az autó adatainak betöltésekor.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  startEditCar(): void {
    if (!this.car) return;
    this.editCarData = {
      brand: this.car.brand,
      model: this.car.model,
      year: this.car.year,
      license_plate: this.car.license_plate ?? '',
      current_mileage: this.car.current_mileage,
    };
    this.isEditingCar = true;
  }

  cancelEditCar(): void {
    this.isEditingCar = false;
  }

  saveCarEdit(): void {
    if (!this.car) return;
    this.carService.updateCar(this.car.id, this.editCarData).subscribe({
      next: (updated) => {
        this.car = { ...this.car!, ...updated };
        this.isEditingCar = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMsg = err.error?.detail || 'Nem sikerült menteni a módosításokat.';
        this.cdr.detectChanges();
      },
    });
  }

  deleteCar(): void {
    if (!this.car) return;
    const ok = confirm(`Biztosan törölni szeretnéd a(z) ${this.car.brand} ${this.car.model} autót?`);
    if (!ok) return;

    this.carService.deleteCar(this.car.id).subscribe({
      next: () => {
        this.router.navigate(['/cars']);
      },
      error: (err) => {
        this.errorMsg = err.error?.detail || 'Nem sikerült törölni az autót.';
        this.cdr.detectChanges();
      },
    });
  }

  addLog(): void {
    if (!this.car || !this.newLog.title.trim()) return;
    this.carService.addLog(this.car.id, this.newLog).subscribe({
      next: (createdLog: ServiceLog) => {
        if (!this.car!.service_logs) {
          this.car!.service_logs = [];
        }
        this.car!.service_logs = [createdLog, ...this.car!.service_logs];
        this.newLog = {
          title: '',
          mileage: this.car!.current_mileage,
          cost: 0,
          service_date: new Date().toISOString().split('T')[0],
          notes: '',
        };
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMsg = err.error?.detail || 'Hiba a szervizbejegyzés mentésekor.';
        this.cdr.detectChanges();
      },
    });
  }

  deleteLog(logId: number): void {
    if (!this.car) return;
    const ok = confirm('Biztosan törlöd ezt a szervizbejegyzést?');
    if (!ok) return;

    this.carService.deleteLog(this.car.id, logId).subscribe({
      next: () => {
        this.car!.service_logs = (this.car!.service_logs ?? []).filter((l) => l.id !== logId);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMsg = err.error?.detail || 'Nem sikerült törölni a bejegyzést.';
        this.cdr.detectChanges();
      },
    });
  }

  getTotalCost(): number {
    return (this.car?.service_logs ?? []).reduce((sum, log) => sum + (log.cost ?? 0), 0);
  }
}