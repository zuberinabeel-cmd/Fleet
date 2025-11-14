import { MaintenanceSchedule } from '@/types';

export const MAINTENANCE_SCHEDULES: MaintenanceSchedule[] = [
  {
    serviceType: 'Oil Change',
    intervalMiles: 5000,
    description: 'Regular oil and filter change',
  },
  {
    serviceType: 'Tire Rotation',
    intervalMiles: 7500,
    description: 'Rotate tires for even wear',
  },
  {
    serviceType: 'Air Filter',
    intervalMiles: 15000,
    description: 'Replace engine air filter',
  },
  {
    serviceType: 'Brake Inspection',
    intervalMiles: 12000,
    description: 'Inspect brake pads and rotors',
  },
  {
    serviceType: 'Transmission Service',
    intervalMiles: 30000,
    description: 'Transmission fluid change',
  },
  {
    serviceType: 'Coolant Flush',
    intervalMiles: 30000,
    description: 'Replace engine coolant',
  },
  {
    serviceType: 'Spark Plugs',
    intervalMiles: 30000,
    description: 'Replace spark plugs',
  },
  {
    serviceType: 'Timing Belt',
    intervalMiles: 60000,
    description: 'Replace timing belt (if applicable)',
  },
];

export const getMaintenanceSchedule = (serviceType: string): MaintenanceSchedule | undefined => {
  return MAINTENANCE_SCHEDULES.find(schedule => schedule.serviceType === serviceType);
};