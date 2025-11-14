import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Vehicle, MaintenanceEvent, UsageEarnings, MaintenanceAlert, ROIMetrics } from '@/types';
import { storage } from '@/utils/storage';
import { calculateROI, generateMaintenanceAlerts, formatCurrency, formatNumber } from '@/utils/calculations';
import { VehicleCard } from '@/components/vehicle-card';
import { AddVehicleDialog } from '@/components/add-vehicle-dialog';
import { VehicleFilters } from '@/components/vehicle-filters';
import { BulkMileageUpdateDialog } from '@/components/bulk-mileage-update-dialog';
import { ExportFleetDataDialog } from '@/components/export-fleet-data-dialog';
import { ROIComparisonDialog } from '@/components/roi-comparison-dialog';
import { RestoreArchivedDialog } from '@/components/restore-archived-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Car, DollarSign, AlertCircle, TrendingUp, Wrench, Receipt, BarChart3 } from 'lucide-react';

const Index = () => {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [maintenanceEvents, setMaintenanceEvents] = useState<MaintenanceEvent[]>([]);
  const [earnings, setEarnings] = useState<UsageEarnings[]>([]);
  const [alerts, setAlerts] = useState<MaintenanceAlert[]>([]);
  const [roiMetrics, setRoiMetrics] = useState<Map<string, ROIMetrics>>(new Map());
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');
  const [makeFilter, setMakeFilter] = useState('all');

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

  const handleBulkMileageUpdate = (updates: { vehicleId: string; newMileage: number }[]) => {
    const updatedVehicles = vehicles.map(vehicle => {
      const update = updates.find(u => u.vehicleId === vehicle.id);
      if (update) {
        return {
          ...vehicle,
          currentMileage: update.newMileage,
          updatedAt: new Date().toISOString(),
        };
      }
      return vehicle;
    });
    
    setVehicles(updatedVehicles);
    storage.saveVehicles(updatedVehicles);
    loadData();
  };

  const handleRestoreVehicle = (vehicleId: string) => {
    const updatedVehicles = vehicles.map(vehicle => 
      vehicle.id === vehicleId 
        ? { ...vehicle, status: 'active' as const, updatedAt: new Date().toISOString() }
        : vehicle
    );
    
    setVehicles(updatedVehicles);
    storage.saveVehicles(updatedVehicles);
    loadData();
  };

  const filteredVehicles = vehicles.filter(vehicle => {
    const matchesSearch = 
      vehicle.vin.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.make.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.model.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || vehicle.status === statusFilter;
    const matchesMake = makeFilter === 'all' || vehicle.make === makeFilter;
    
    return matchesSearch && matchesStatus && matchesMake;
  });

  const activeVehicles = vehicles.filter(v => v.status === 'active');
  const archivedVehicles = vehicles.filter(v => v.status === 'archived');
  const totalFleetValue = activeVehicles.reduce((sum, v) => sum + v.purchasePrice, 0);
  const totalEarnings = earnings.reduce((sum, e) => sum + e.netEarnings, 0);
  const totalMaintenanceCosts = maintenanceEvents.reduce((sum, m) => sum + m.cost, 0);
  const overdueAlerts = alerts.filter(a => a.status === 'overdue').length;
  
  const availableMakes = Array.from(new Set(vehicles.map(v => v.make))).sort();

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Fleet Management Dashboard</h1>
            <p className="text-muted-foreground">Manage your Turo rental fleet</p>
          </div>
          <div className="flex gap-2">
            <AddVehicleDialog onAdd={handleAddVehicle} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="cursor-pointer hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Vehicles</CardTitle>
              <Car className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeVehicles.length}</div>
              <p className="text-xs text-muted-foreground">Active in fleet</p>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Fleet Value</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(totalFleetValue)}</div>
              <p className="text-xs text-muted-foreground">Total purchase price</p>
            </CardContent>
          </Card>

          <Card 
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => navigate('/fleet-earnings')}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(totalEarnings)}</div>
              <p className="text-xs text-muted-foreground">Net from Turo</p>
            </CardContent>
          </Card>

          <Card 
            className="cursor-pointer hover:shadow-lg transition-shadow"
            onClick={() => navigate('/fleet-maintenance')}
          >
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

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => navigate('/fleet-maintenance')}>
            <Wrench className="mr-2 h-4 w-4" />
            View All Maintenance
          </Button>
          <Button variant="outline" onClick={() => navigate('/fleet-earnings')}>
            <Receipt className="mr-2 h-4 w-4" />
            View All Earnings
          </Button>
          <Button variant="outline" onClick={() => navigate('/fleet-reports')}>
            <BarChart3 className="mr-2 h-4 w-4" />
            Fleet Reports
          </Button>
          <BulkMileageUpdateDialog vehicles={activeVehicles} onUpdate={handleBulkMileageUpdate} />
          <ExportFleetDataDialog 
            vehicles={vehicles}
            maintenanceEvents={maintenanceEvents}
            earnings={earnings}
          />
          <ROIComparisonDialog vehicles={activeVehicles} roiMetrics={roiMetrics} />
          {archivedVehicles.length > 0 && (
            <RestoreArchivedDialog 
              archivedVehicles={archivedVehicles}
              onRestore={handleRestoreVehicle}
            />
          )}
        </div>

        <VehicleFilters
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          makeFilter={makeFilter}
          onMakeFilterChange={setMakeFilter}
          availableMakes={availableMakes}
        />

        {filteredVehicles.length === 0 ? (
          <Card className="p-12">
            <div className="text-center space-y-4">
              <Car className="h-16 w-16 mx-auto text-muted-foreground" />
              <div>
                <h3 className="text-xl font-semibold">
                  {vehicles.length === 0 ? 'No vehicles yet' : 'No vehicles match your filters'}
                </h3>
                <p className="text-muted-foreground">
                  {vehicles.length === 0 
                    ? 'Add your first vehicle to start tracking your fleet'
                    : 'Try adjusting your search or filters'
                  }
                </p>
              </div>
            </div>
          </Card>
        ) : (
          <div>
            <h2 className="text-2xl font-bold mb-4">
              {statusFilter === 'active' ? 'Active Fleet' : statusFilter === 'archived' ? 'Archived Vehicles' : 'All Vehicles'}
              {' '}({filteredVehicles.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredVehicles.map(vehicle => {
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