import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Car, CarCreate, CarUpdate } from '../models/car.model';

@Injectable({
  providedIn: 'root'
})
export class CarService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8000/cars';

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
}