const STORAGE_KEYS = {
  VEHICLES: 'fleet_vehicles',
  MAINTENANCE: 'fleet_maintenance',
  EARNINGS: 'fleet_earnings',
  ALERTS: 'fleet_alerts',
};

export const storage = {
  // Vehicles
  getVehicles: (): any[] => {
    const data = localStorage.getItem(STORAGE_KEYS.VEHICLES);
    return data ? JSON.parse(data) : [];
  },
  
  saveVehicles: (vehicles: any[]) => {
    localStorage.setItem(STORAGE_KEYS.VEHICLES, JSON.stringify(vehicles));
  },
  
  // Maintenance Events
  getMaintenanceEvents: (): any[] => {
    const data = localStorage.getItem(STORAGE_KEYS.MAINTENANCE);
    return data ? JSON.parse(data) : [];
  },
  
  saveMaintenanceEvents: (events: any[]) => {
    localStorage.setItem(STORAGE_KEYS.MAINTENANCE, JSON.stringify(events));
  },
  
  // Earnings
  getEarnings: (): any[] => {
    const data = localStorage.getItem(STORAGE_KEYS.EARNINGS);
    return data ? JSON.parse(data) : [];
  },
  
  saveEarnings: (earnings: any[]) => {
    localStorage.setItem(STORAGE_KEYS.EARNINGS, JSON.stringify(earnings));
  },
  
  // Alerts
  getAlerts: (): any[] => {
    const data = localStorage.getItem(STORAGE_KEYS.ALERTS);
    return data ? JSON.parse(data) : [];
  },
  
  saveAlerts: (alerts: any[]) => {
    localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(alerts));
  },
};