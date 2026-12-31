import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Car } from '../models/car.model';
import { environment } from '../../environments/environment';

export interface AdminUser {
  id: string;
  full_name?: string | null;
  email?: string | null;
  role: string;
  cars?: Car[];
}

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  private apiUrl = `${environment.apiUrl}/admin`;

  constructor(private http: HttpClient) {}

  getUsers(): Observable<AdminUser[]> {
    return this.http.get<AdminUser[]>(`${this.apiUrl}/users`);
  }

  deleteCar(carId: number): Observable<{ deleted: boolean; car_id: number }> {
    return this.http.delete<{ deleted: boolean; car_id: number }>(
      `${this.apiUrl}/cars/${carId}`
    );
  }
updateUser(
  userId: string,
  payload: { email?: string; password?: string; role?: string }
): Observable<{ updated: boolean; user_id: string; email?: string; role?: string }> {
  return this.http.patch<{ updated: boolean; user_id: string; email?: string; role?: string }>(
    `${this.apiUrl}/users/${userId}`,
    payload
  );
}

deleteUser(userId: string): Observable<{ deleted: boolean; user_id: string }> {
  return this.http.delete<{ deleted: boolean; user_id: string }>(
    `${this.apiUrl}/users/${userId}`
  );
}

}
