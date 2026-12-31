import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Car, CarCreate, CarUpdate, ServiceLog } from '../models/car.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})

export class CarService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/cars`;

  getCars(): Observable<Car[]> {
    return this.http.get<Car[]>(`${this.apiUrl}/`);
  }

  createCar(car: CarCreate): Observable<Car> {
    return this.http.post<Car>(`${this.apiUrl}/`, car);
  }

  updateCar(id: number, updates: CarUpdate): Observable<Car> {
    return this.http.patch<Car>(`${this.apiUrl}/${id}`, updates);
  }

  deleteCar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
  getLogs(carId: number): Observable<ServiceLog[]> {
    return this.http.get<ServiceLog[]>(`${this.apiUrl}/${carId}/logs/`);
  }

  addLog(carId: number, log: Omit<ServiceLog, 'id' | 'car_id'>): Observable<ServiceLog> {
    return this.http.post<ServiceLog>(`${this.apiUrl}/${carId}/logs/`, log);
  }

  updateLog(carId: number, logId: number, updates: Partial<ServiceLog>): Observable<ServiceLog> {
    return this.http.patch<ServiceLog>(`${this.apiUrl}/${carId}/logs/${logId}`, updates);
  }

  deleteLog(carId: number, logId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${carId}/logs/${logId}`);
  }
}
