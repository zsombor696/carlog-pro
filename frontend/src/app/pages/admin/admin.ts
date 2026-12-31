import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AdminService, AdminUser,  } from '../../services/admin.service';
import { Car } from '../../models/car.model';
import { AuthService } from '../../services/auth.service';

interface AdminCarRow extends Car {
  owner_name: string;
  owner_id: string;
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class Admin implements OnInit {
  users: AdminUser[] = [];
  allCars: AdminCarRow[] = [];
  activeTab: 'users' | 'cars' = 'users';
  loading = true;
  errorMessage: string | null = null;
  editingUserId: string | null = null;
  editEmail = '';
  editPassword = '';
  editRole = 'user';
  shakingUserId: string | null = null;

  constructor(
    private adminService: AdminService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
    private router: Router
  ) { }


  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.errorMessage = null;

    this.adminService.getUsers().subscribe({
      next: (data) => {
        this.users = data;
        this.rebuildCarsList();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        if (err.status === 401 || err.status === 403) {
          this.router.navigate(['/']);
          return;
        }
        this.errorMessage =
          err.error?.detail ?? 'Hiba a felhasználók betöltésekor.';
        this.loading = false;
        this.cdr.detectChanges();
      },

    });
  }

  private rebuildCarsList(): void {
    this.allCars = this.users.flatMap((user) =>
      (user.cars ?? []).map((car) => ({
        ...car,
        owner_name: user.full_name || user.email || user.id,
        owner_id: user.id,
      }))
    );
  }

  deleteCar(carId: number, ownerId: string): void {
    this.adminService.deleteCar(carId).subscribe({
      next: () => {
        const owner = this.users.find((u) => u.id === ownerId);
        if (owner) {
          owner.cars = (owner.cars ?? []).filter((c) => c.id !== carId);
        }
        this.rebuildCarsList();
        this.cdr.detectChanges();
      },
      error: (err) => {
        alert(err.error?.detail ?? 'Hiba az autó törlésekor.');
      },
    });
  }

  startEditUser(user: AdminUser): void {
    this.editingUserId = user.id;
    this.editEmail = user.email ?? '';
    this.editPassword = '';
    this.editRole = user.role || 'user';
  }

  cancelEditUser(): void {
    this.editingUserId = null;
    this.editEmail = '';
    this.editPassword = '';
    this.editRole = 'user';
  }

  saveUser(user: AdminUser): void {
    const payload: { email?: string; password?: string; role?: string } = {};
    if (this.editEmail.trim()) payload.email = this.editEmail.trim();
    if (this.editPassword.trim()) payload.password = this.editPassword.trim();
    if (this.editRole !== user.role) payload.role = this.editRole;

    if (!payload.email && !payload.password && !payload.role) return;

    this.adminService.updateUser(user.id, payload).subscribe({
      next: (res) => {
        if (res.email) user.email = res.email;
        if (res.role) user.role = res.role;
        this.cancelEditUser();
        this.cdr.detectChanges();
      },
      error: (err) => {
        alert(err.error?.detail ?? 'Hiba a felhasználó módosításakor.');
      },
    });
  }



  deleteUser(userId: string): void {
    if (!confirm('Biztosan törlöd ezt a felhasználót?')) return;

    this.adminService.deleteUser(userId).subscribe({
      next: () => {
        this.users = this.users.filter((u) => u.id !== userId);
        this.rebuildCarsList();
        this.cdr.detectChanges();
      },
      error: (err) => {
        alert(err.error?.detail ?? 'Hiba a felhasználó törlésekor.');
      },
    });
  }

  toggleRole(user: AdminUser): void {
    if (user.id === this.authService.currentUser()?.id) {
      return; // Saját magadtól nem veheted el az admin jogot
    }

    const newRole = user.role === 'admin' ? 'user' : 'admin';
    this.adminService.updateUser(user.id, { role: newRole }).subscribe({
      next: (res) => {
        if (res.role) user.role = res.role;
        this.cdr.detectChanges();
      },
      error: () => {
        this.shakingUserId = user.id;
        this.cdr.detectChanges();
        setTimeout(() => {
          this.shakingUserId = null;
          this.cdr.detectChanges();
        }, 400);
      },
    });
  }

}
