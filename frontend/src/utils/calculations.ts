import { Vehicle, MaintenanceEvent, UsageEarnings, ROIMetrics, MaintenanceAlert } from '@/types';
import { MAINTENANCE_SCHEDULES } from './maintenance-schedules';

export const calculateROI = (
  vehicle: Vehicle,
  maintenanceEvents: MaintenanceEvent[],
  earnings: UsageEarnings[]
): ROIMetrics => {
  const totalMaintenanceCosts = maintenanceEvents
    .filter(event => event.vehicleId === vehicle.id)
    .reduce((sum, event) => sum + event.cost, 0);
  
  const totalEarned = earnings
    .filter(earning => earning.vehicleId === vehicle.id)
    .reduce((sum, earning) => sum + earning.netEarnings, 0);
  
  const totalInvested = vehicle.purchasePrice + totalMaintenanceCosts;
  const netProfit = totalEarned - totalInvested;
  const roiPercentage = totalInvested > 0 ? (netProfit / totalInvested) * 100 : 0;
  
  const purchaseDate = new Date(vehicle.purchaseDate);
  const now = new Date();
  const monthsOwned = Math.max(1, Math.floor((now.getTime() - purchaseDate.getTime()) / (1000 * 60 * 60 * 24 * 30)));
  
  const monthlyProfit = totalEarned / monthsOwned;
  const monthsToBreakEven = monthlyProfit > 0 ? Math.ceil(totalInvested / monthlyProfit) : null;
  
  return {
    vehicleId: vehicle.id,
    totalInvested,
    totalEarned,
    totalMaintenanceCosts,
    netProfit,
    roiPercentage,
    monthsOwned,
    monthsToBreakEven,
  };
};

export const generateMaintenanceAlerts = (
  vehicle: Vehicle,
  maintenanceEvents: MaintenanceEvent[]
): MaintenanceAlert[] => {
  const alerts: MaintenanceAlert[] = [];
  const vehicleMaintenanceEvents = maintenanceEvents.filter(event => event.vehicleId === vehicle.id);
  
  MAINTENANCE_SCHEDULES.forEach(schedule => {
    const lastService = vehicleMaintenanceEvents
      .filter(event => event.serviceType === schedule.serviceType)
      .sort((a, b) => b.mileage - a.mileage)[0];
    
    const lastServiceMileage = lastService ? lastService.mileage : vehicle.initialMileage;
    const milesSinceService = vehicle.currentMileage - lastServiceMileage;
    const dueMileage = lastServiceMileage + schedule.intervalMiles;
    const milesUntilDue = dueMileage - vehicle.currentMileage;
    
    let status: 'upcoming' | 'due-soon' | 'overdue';
    if (milesUntilDue < 0) {
      status = 'overdue';
    } else if (milesUntilDue <= 500) {
      status = 'due-soon';
    } else {
      status = 'upcoming';
    }
    
    if (milesSinceService >= schedule.intervalMiles - 1000) {
      alerts.push({
        id: `${vehicle.id}-${schedule.serviceType}`,
        vehicleId: vehicle.id,
        serviceType: schedule.serviceType,
        dueMileage,
        status,
        createdAt: new Date().toISOString(),
      });
    }
  });
  
  return alerts;
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-US').format(num);
};