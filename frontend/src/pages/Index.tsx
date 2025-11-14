import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Vehicle, MaintenanceEvent, UsageEarnings, MaintenanceAlert, ROIMetrics } from '@/types';
import { storage } from '@/utils/storage';
import { calculateROI, generateMaintenanceAlerts, formatCurrency, formatNumber } from '@/utils/calculations';
import { VehicleCard } from '@/components/vehicle-card';
import { AddVehicleDialog } from '@/components/add-vehicle-dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Car, DollarSign, AlertCircle, TrendingUp } from 'lucide-react';

const Index = () => {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [maintenanceEvents, setMaintenanceEvents] = useState<MaintenanceEvent[]>([]);
  const [earnings, setEarnings] = useState<UsageEarnings[]>([]);
  const [alerts, setAlerts] = useState<MaintenanceAlert[]>([]);
  const [roiMetrics, setRoiMetrics] = useState<Map<string, ROIMetrics>>(new Map());

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const loadedVehicles = storage.getVehicles();
    const loadedMaintenance = storage.getMaintenanceEvents();
    const loadedEarnings = storage.getEarnings();
    
    setVehicles(loadedVehicles);
    setMaintenanceEvents(loadedMaintenance);
    setEarnings(loadedEarnings);
    
    const allAlerts: MaintenanceAlert[] = [];
    const metrics = new Map<string, ROIMetrics>();
    
    loadedVehicles.forEach(vehicle => {
      if (vehicle.status === 'active') {
        const vehicleAlerts = generateMaintenanceAlerts(vehicle, loadedMaintenance);
        allAlerts.push(...vehicleAlerts);
        
        const roi = calculateROI(vehicle, loadedMaintenance, loadedEarnings);
        metrics.set(vehicle.id, roi);
      }
    });
    
    setAlerts(allAlerts);
    setRoiMetrics(metrics);
    storage.saveAlerts(allAlerts);
  };

  const handleAddVehicle = (vehicleData: Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newVehicle: Vehicle = {
      ...vehicleData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    const updatedVehicles = [...vehicles, newVehicle];
    setVehicles(updatedVehicles);
    storage.saveVehicles(updatedVehicles);
    loadData();
  };

  const activeVehicles = vehicles.filter(v => v.status === 'active');
  const totalFleetValue = activeVehicles.reduce((sum, v) => sum + v.purchasePrice, 0);
  const totalEarnings = earnings.reduce((sum, e) => sum + e.netEarnings, 0);
  const totalMaintenanceCosts = maintenanceEvents.reduce((sum, m) => sum + m.cost, 0);
  const overdueAlerts = alerts.filter(a => a.status === 'overdue').length;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Fleet Management Dashboard</h1>
            <p className="text-muted-foreground">Manage your Turo rental fleet</p>
          </div>
          <AddVehicleDialog onAdd={handleAddVehicle} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Vehicles</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeVehicles.length}</div>
              <p className="text-xs text-muted-foreground">Active in fleet</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Fleet Value</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(totalFleetValue)}</div>
              <p className="text-xs text-muted-foreground">Total purchase price</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(totalEarnings)}</div>
              <p className="text-xs text-muted-foreground">Net from Turo</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Maintenance Alerts</CardTitle>
              <AlertCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overdueAlerts}</div>
              <p className="text-xs text-muted-foreground">Overdue services</p>
            </CardContent>
          </Card>
        </div>

        {activeVehicles.length === 0 ? (
          <Card className="p-12">
            <div className="text-center space-y-4">
              <Car className="h-16 w-16 mx-auto text-muted-foreground" />
              <div>
                <h3 className="text-xl font-semibold">No vehicles yet</h3>
                <p className="text-muted-foreground">Add your first vehicle to start tracking your fleet</p>
              </div>
            </div>
          </Card>
        ) : (
          <div>
            <h2 className="text-2xl font-bold mb-4">Your Fleet</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeVehicles.map(vehicle => {
                const vehicleAlerts = alerts.filter(a => a.vehicleId === vehicle.id);
                const roi = roiMetrics.get(vehicle.id) || {
                  vehicleId: vehicle.id,
                  totalInvested: vehicle.purchasePrice,
                  totalEarned: 0,
                  totalMaintenanceCosts: 0,
                  netProfit: -vehicle.purchasePrice,
                  roiPercentage: -100,
                  monthsOwned: 1,
                  monthsToBreakEven: null,
                };
                
                return (
                  <VehicleCard
                    key={vehicle.id}
                    vehicle={vehicle}
                    roiMetrics={roi}
                    alertCount={vehicleAlerts.length}
                    onClick={() => navigate(`/vehicle/${vehicle.id}`)}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;