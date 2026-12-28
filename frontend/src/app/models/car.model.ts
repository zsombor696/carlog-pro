export interface ServiceLog {
  id: number;
  car_id: number;
  title: string;
  mileage: number;
  cost?: number;
  service_date?: string;
  notes?: string;
}

export interface Car {
  id: number;
  brand: string;
  model: string;
  year: number;
  license_plate?: string;
  current_mileage: number;
  service_logs?: ServiceLog[];
}

export type CarCreate = Omit<Car, "id">;
export type CarUpdate = Partial<CarCreate>;