export interface Car {
  id: number;
  brand: string;
  model: string;
  year: number;
  license_plate?: string | null;
  current_mileage: number;
}

export type CarCreate = Omit<Car, "id">;
export type CarUpdate = Partial<CarCreate>;