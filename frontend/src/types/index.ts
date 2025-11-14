export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  vin: string;
  purchasePrice: number;
  purchaseDate: string;
  initialMileage: number;
  currentMileage: number;
  status: 'active' | 'archived';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MaintenanceEvent {
  id: string;
  vehicleId: string;
  serviceType: string;
  date: string;
  mileage: number;
  cost: number;
  serviceProvider: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MaintenanceAlert {
  id: string;
  vehicleId: string;
  serviceType: string;
  dueMileage: number;
  status: 'upcoming' | 'due-soon' | 'overdue';
  createdAt: string;
}

export interface UsageEarnings {
  id: string;
  vehicleId: string;
  startDate: string;
  endDate: string;
  rentalDays: number;
  milesDriven: number;
  grossEarnings: number;
  turoFees: number;
  netEarnings: number;
  createdAt: string;
}

export interface ROIMetrics {
  vehicleId: string;
  totalInvested: number;
  totalEarned: number;
  totalMaintenanceCosts: number;
  netProfit: number;
  roiPercentage: number;
  monthsOwned: number;
  monthsToBreakEven: number | null;
}

export interface MaintenanceSchedule {
  serviceType: string;
  intervalMiles: number;
  description: string;
}