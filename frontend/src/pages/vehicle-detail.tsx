import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Vehicle, MaintenanceEvent, UsageEarnings, MaintenanceAlert, ROIMetrics } from '@/types';
import { storage } from '@/utils/storage';
import { calculateROI, generateMaintenanceAlerts, formatCurrency, formatNumber } from '@/utils/calculations';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Edit, DollarSign, Wrench, TrendingUp, AlertCircle } from 'lucide-react';
import { MaintenanceAlertBadge } from '@/components/maintenance-alert-badge';
import { AddMaintenanceDialog } from '@/components/add-maintenance-dialog';
import { AddEarningsDialog } from '@/components/add-earnings-dialog';
import { EditVehicleDialog } from '@/components/edit-vehicle-dialog';
import { EditMaintenanceDialog } from '@/components/edit-maintenance-dialog';
import { DeleteMaintenanceDialog } from '@/components/delete-maintenance-dialog';
import { DeleteVehicleDialog } from '@/components/delete-vehicle-dialog';
import { ExportDataDialog } from '@/components/export-data-dialog';

const VehicleDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [maintenanceEvents, setMaintenanceEvents] = useState<MaintenanceEvent[]>([]);
  const [earnings, setEarnings] = useState<UsageEarnings[]>([]);
  const [alerts, setAlerts] = useState<MaintenanceAlert[]>([]);
  const [roiMetrics, setRoiMetrics] = useState<ROIMetrics | null>(null);

  useEffect(() => {
    loadVehicleData();
  }, [id]);

  const loadVehicleData = () => {
    const vehicles = storage.getVehicles();
    const foundVehicle = vehicles.find(v => v.id === id);
    
    if (!foundVehicle) {
      navigate('/');
      return;
    }
    
    setVehicle(foundVehicle);
    
    const allMaintenance = storage.getMaintenanceEvents();
    const vehicleMaintenance = allMaintenance.filter(m => m.vehicleId === id);
    setMaintenanceEvents(vehicleMaintenance);
    
    const allEarnings = storage.getEarnings();
    const vehicleEarnings = allEarnings.filter(e => e.vehicleId === id);
    setEarnings(vehicleEarnings);
    
    const vehicleAlerts = generateMaintenanceAlerts(foundVehicle, allMaintenance);
    setAlerts(vehicleAlerts);
    
    const roi = calculateROI(foundVehicle, allMaintenance, allEarnings);
    setRoiMetrics(roi);
  };

  const handleAddMaintenance = (maintenanceData: Omit<MaintenanceEvent, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newMaintenance: MaintenanceEvent = {
      ...maintenanceData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    const allMaintenance = storage.getMaintenanceEvents();
    const updated = [...allMaintenance, newMaintenance];
    storage.saveMaintenanceEvents(updated);
    loadVehicleData();
  };

  const handleUpdateMaintenance = (eventId: string, updatedData: Partial<MaintenanceEvent>) => {
    const allMaintenance = storage.getMaintenanceEvents();
    const updated = allMaintenance.map(event => 
      event.id === eventId 
        ? { ...event, ...updatedData, updatedAt: new Date().toISOString() }
        : event
    );
    storage.saveMaintenanceEvents(updated);
    loadVehicleData();
  };

  const handleDeleteMaintenance = (eventId: string) => {
    const allMaintenance = storage.getMaintenanceEvents();
    const updated = allMaintenance.filter(event => event.id !== eventId);
    storage.saveMaintenanceEvents(updated);
    loadVehicleData();
  };

  const handleAddEarnings = (earningsData: Omit<UsageEarnings, 'id' | 'createdAt' | 'netEarnings'>) => {
    const netEarnings = earningsData.grossEarnings - earningsData.turoFees;
    const newEarnings: UsageEarnings = {
      ...earningsData,
      netEarnings,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    
    const allEarnings = storage.getEarnings();
    const updated = [...allEarnings, newEarnings];
    storage.saveEarnings(updated);
    loadVehicleData();
  };

  const handleUpdateVehicle = (updatedData: Partial<Vehicle>) => {
    if (!vehicle) return;
    
    const updatedVehicle = {
      ...vehicle,
      ...updatedData,
      updatedAt: new Date().toISOString(),
    };
    
    const vehicles = storage.getVehicles();
    const updated = vehicles.map(v => v.id === vehicle.id ? updatedVehicle : v);
    storage.saveVehicles(updated);
    loadVehicleData();
  };

  const handleArchiveVehicle = () => {
    if (!vehicle) return;
    handleUpdateVehicle({ status: 'archived' });
    navigate('/');
  };

  const handleDeleteVehicle = () => {
    if (!vehicle) return;
    
    const vehicles = storage.getVehicles();
    const updated = vehicles.filter(v => v.id !== vehicle.id);
    storage.saveVehicles(updated);
    
    const allMaintenance = storage.getMaintenanceEvents();
    const updatedMaintenance = allMaintenance.filter(m => m.vehicleId !== vehicle.id);
    storage.saveMaintenanceEvents(updatedMaintenance);
    
    const allEarnings = storage.getEarnings();
    const updatedEarnings = allEarnings.filter(e => e.vehicleId !== vehicle.id);
    storage.saveEarnings(updatedEarnings);
    
    navigate('/');
  };

  if (!vehicle) {
    return <div>Loading...</div>;
  }

  const overdueAlerts = alerts.filter(a => a.status === 'overdue');
  const dueSoonAlerts = alerts.filter(a => a.status === 'due-soon');

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-bold">
                {vehicle.year} {vehicle.make} {vehicle.model}
              </h1>
              {vehicle.status === 'archived' && (
                <Badge variant="secondary">Archived</Badge>
              )}
            </div>
            <p className="text-muted-foreground">VIN: {vehicle.vin}</p>
          </div>
          <div className="flex gap-2">
            <ExportDataDialog 
              vehicle={vehicle} 
              maintenanceEvents={maintenanceEvents}
              earnings={earnings}
            />
            <EditVehicleDialog vehicle={vehicle} onUpdate={handleUpdateVehicle} />
            {vehicle.status === 'active' && (
              <DeleteVehicleDialog 
                onArchive={handleArchiveVehicle}
                onDelete={handleDeleteVehicle}
              />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Current Mileage</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatNumber(vehicle.currentMileage)}</div>
              <p className="text-xs text-muted-foreground">miles</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Purchase Price</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(vehicle.purchasePrice)}</div>
              <p className="text-xs text-muted-foreground">
                {new Date(vehicle.purchaseDate).toLocaleDateString()}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${roiMetrics && roiMetrics.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {roiMetrics && formatCurrency(roiMetrics.netProfit)}
              </div>
              <p className="text-xs text-muted-foreground">
                ROI: {roiMetrics && roiMetrics.roiPercentage.toFixed(1)}%
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Maintenance Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overdueAlerts.length}</div>
              <p className="text-xs text-muted-foreground">
                {dueSoonAlerts.length} due soon
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="alerts" className="space-y-4">
          <TabsList>
            <TabsTrigger value="alerts">
              <AlertCircle className="h-4 w-4 mr-2" />
              Alerts ({alerts.length})
            </TabsTrigger>
            <TabsTrigger value="maintenance">
              <Wrench className="h-4 w-4 mr-2" />
              Maintenance ({maintenanceEvents.length})
            </TabsTrigger>
            <TabsTrigger value="earnings">
              <DollarSign className="h-4 w-4 mr-2" />
              Earnings ({earnings.length})
            </TabsTrigger>
            <TabsTrigger value="roi">
              <TrendingUp className="h-4 w-4 mr-2" />
              ROI Analysis
            </TabsTrigger>
          </TabsList>

          <TabsContent value="alerts" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Maintenance Alerts</CardTitle>
              </CardHeader>
              <CardContent>
                {alerts.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No maintenance alerts. All services are up to date!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {alerts.map(alert => (
                      <div key={alert.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex-1">
                          <div className="font-medium">{alert.serviceType}</div>
                          <div className="text-sm text-muted-foreground">
                            Due at {formatNumber(alert.dueMileage)} miles
                            {' • '}
                            {alert.dueMileage - vehicle.currentMileage > 0
                              ? `${formatNumber(alert.dueMileage - vehicle.currentMileage)} miles remaining`
                              : `${formatNumber(vehicle.currentMileage - alert.dueMileage)} miles overdue`
                            }
                          </div>
                        </div>
                        <MaintenanceAlertBadge alert={alert} />
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="maintenance" className="space-y-4">
            <div className="flex justify-end">
              <AddMaintenanceDialog vehicleId={vehicle.id} onAdd={handleAddMaintenance} />
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Maintenance History</CardTitle>
              </CardHeader>
              <CardContent>
                {maintenanceEvents.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No maintenance records yet. Add your first service!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {maintenanceEvents
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .map(event => (
                        <div key={event.id} className="p-3 border rounded-lg">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="font-medium">{event.serviceType}</div>
                              <div className="text-sm text-muted-foreground">
                                {new Date(event.date).toLocaleDateString()} • {formatNumber(event.mileage)} miles
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {event.serviceProvider}
                              </div>
                              {event.notes && (
                                <div className="text-sm text-muted-foreground mt-1">
                                  {event.notes}
                                </div>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="font-medium">{formatCurrency(event.cost)}</div>
                              <EditMaintenanceDialog 
                                event={event}
                                onUpdate={(data) => handleUpdateMaintenance(event.id, data)}
                              />
                              <DeleteMaintenanceDialog 
                                onDelete={() => handleDeleteMaintenance(event.id)}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="earnings" className="space-y-4">
            <div className="flex justify-end">
              <AddEarningsDialog vehicleId={vehicle.id} onAdd={handleAddEarnings} />
            </div>
            <Card>
              <CardHeader>
                <CardTitle>Earnings History</CardTitle>
              </CardHeader>
              <CardContent>
                {earnings.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No earnings recorded yet. Add your first Turo earnings!
                  </p>
                ) : (
                  <div className="space-y-3">
                    {earnings
                      .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
                      .map(earning => (
                        
                        <div key={earning.id} className="p-3 border rounded-lg">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="font-medium">
                                {new Date(earning.startDate).toLocaleDateString()} - {new Date(earning.endDate).toLocaleDateString()}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {earning.rentalDays} rental days • {formatNumber(earning.milesDriven)} miles driven
                              </div>
                              <div className="text-sm text-muted-foreground">
                                Gross: {formatCurrency(earning.grossEarnings)} • Fees: {formatCurrency(earning.turoFees)}
                              </div>
                            </div>
                            <div className="font-medium text-green-600">
                              {formatCurrency(earning.netEarnings)}
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="roi" className="space-y-4">
            {roiMetrics && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Investment</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Purchase Price</span>
                        <span className="font-medium">{formatCurrency(vehicle.purchasePrice)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Maintenance Costs</span>
                        <span className="font-medium">{formatCurrency(roiMetrics.totalMaintenanceCosts)}</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t">
                        <span className="font-medium">Total Invested</span>
                        <span className="font-bold">{formatCurrency(roiMetrics.totalInvested)}</span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Returns</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Total Earned</span>
                        <span className="font-medium">{formatCurrency(roiMetrics.totalEarned)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Net Profit</span>
                        <span className={`font-medium ${roiMetrics.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {formatCurrency(roiMetrics.netProfit)}
                        </span>
                      </div>
                      <div className="flex justify-between pt-2 border-t">
                        <span className="font-medium">ROI</span>
                        <span className={`font-bold ${roiMetrics.roiPercentage >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {roiMetrics.roiPercentage.toFixed(1)}%
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Performance Metrics</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Months Owned</span>
                      <span className="font-medium">{roiMetrics.monthsOwned}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Average Monthly Earnings</span>
                      <span className="font-medium">
                        {formatCurrency(roiMetrics.totalEarned / roiMetrics.monthsOwned)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Months to Break Even</span>
                      <span className="font-medium">
                        {roiMetrics.monthsToBreakEven !== null
                          ? roiMetrics.monthsToBreakEven
                          : 'N/A'}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default VehicleDetail;