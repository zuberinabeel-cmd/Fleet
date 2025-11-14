import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Vehicle, MaintenanceEvent, UsageEarnings, ROIMetrics } from '@/types';
import { storage } from '@/utils/storage';
import { calculateROI, formatCurrency, formatNumber } from '@/utils/calculations';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, TrendingUp, TrendingDown, DollarSign, Wrench } from 'lucide-react';

const FleetReports = () => {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [maintenanceEvents, setMaintenanceEvents] = useState<MaintenanceEvent[]>([]);
  const [earnings, setEarnings] = useState<UsageEarnings[]>([]);
  const [roiMetrics, setRoiMetrics] = useState<Map<string, ROIMetrics>>(new Map());

  useEffect(() => {
    const loadedVehicles = storage.getVehicles();
    const loadedMaintenance = storage.getMaintenanceEvents();
    const loadedEarnings = storage.getEarnings();
    
    setVehicles(loadedVehicles);
    setMaintenanceEvents(loadedMaintenance);
    setEarnings(loadedEarnings);
    
    const metrics = new Map<string, ROIMetrics>();
    loadedVehicles.forEach(vehicle => {
      if (vehicle.status === 'active') {
        const roi = calculateROI(vehicle, loadedMaintenance, loadedEarnings);
        metrics.set(vehicle.id, roi);
      }
    });
    setRoiMetrics(metrics);
  }, []);

  const activeVehicles = vehicles.filter(v => v.status === 'active');
  
  // Calculate fleet-wide metrics
  const totalFleetValue = activeVehicles.reduce((sum, v) => sum + v.purchasePrice, 0);
  const totalMaintenanceCosts = maintenanceEvents.reduce((sum, m) => sum + m.cost, 0);
  const totalGrossEarnings = earnings.reduce((sum, e) => sum + e.grossEarnings, 0);
  const totalTuroFees = earnings.reduce((sum, e) => sum + e.turoFees, 0);
  const totalNetEarnings = earnings.reduce((sum, e) => sum + e.netEarnings, 0);
  const totalInvested = totalFleetValue + totalMaintenanceCosts;
  const totalNetProfit = totalNetEarnings - totalInvested;
  const fleetROI = totalInvested > 0 ? (totalNetProfit / totalInvested) * 100 : 0;

  // Get current month/year data
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  
  const thisMonthEarnings = earnings.filter(e => {
    const date = new Date(e.startDate);
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
  });
  
  const thisYearEarnings = earnings.filter(e => {
    const date = new Date(e.startDate);
    return date.getFullYear() === currentYear;
  });
  
  const thisMonthMaintenance = maintenanceEvents.filter(m => {
    const date = new Date(m.date);
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
  });
  
  const thisYearMaintenance = maintenanceEvents.filter(m => {
    const date = new Date(m.date);
    return date.getFullYear() === currentYear;
  });

  const monthlyNetEarnings = thisMonthEarnings.reduce((sum, e) => sum + e.netEarnings, 0);
  const yearlyNetEarnings = thisYearEarnings.reduce((sum, e) => sum + e.netEarnings, 0);
  const monthlyMaintenanceCosts = thisMonthMaintenance.reduce((sum, m) => sum + m.cost, 0);
  const yearlyMaintenanceCosts = thisYearMaintenance.reduce((sum, m) => sum + m.cost, 0);

  // Top performers
  const vehiclesWithROI = Array.from(roiMetrics.entries())
    .map(([id, roi]) => ({
      vehicle: vehicles.find(v => v.id === id)!,
      roi,
    }))
    .filter(item => item.vehicle);

  const topPerformers = [...vehiclesWithROI]
    .sort((a, b) => b.roi.roiPercentage - a.roi.roiPercentage)
    .slice(0, 5);

  const bottomPerformers = [...vehiclesWithROI]
    .sort((a, b) => a.roi.roiPercentage - b.roi.roiPercentage)
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold">Fleet Reports & Analytics</h1>
            <p className="text-muted-foreground">Comprehensive financial overview of your fleet</p>
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="monthly">This Month</TabsTrigger>
            <TabsTrigger value="yearly">This Year</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Fleet Value</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(totalFleetValue)}</div>
                  <p className="text-xs text-muted-foreground">{activeVehicles.length} active vehicles</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Invested</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatCurrency(totalInvested)}</div>
                  <p className="text-xs text-muted-foreground">Purchase + maintenance</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Total Net Earnings</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">{formatCurrency(totalNetEarnings)}</div>
                  <p className="text-xs text-muted-foreground">After Turo fees</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Fleet ROI</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${fleetROI >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {fleetROI.toFixed(1)}%
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Net profit: {formatCurrency(totalNetProfit)}
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Earnings Breakdown</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Gross Earnings</span>
                    <span className="font-medium">{formatCurrency(totalGrossEarnings)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Turo Fees</span>
                    <span className="font-medium text-red-600">-{formatCurrency(totalTuroFees)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t">
                    <span className="font-medium">Net Earnings</span>
                    <span className="font-bold text-green-600">{formatCurrency(totalNetEarnings)}</span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Fee percentage: {totalGrossEarnings > 0 ? ((totalTuroFees / totalGrossEarnings) * 100).toFixed(1) : 0}%
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Cost Breakdown</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Vehicle Purchases</span>
                    <span className="font-medium">{formatCurrency(totalFleetValue)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Maintenance Costs</span>
                    <span className="font-medium">{formatCurrency(totalMaintenanceCosts)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t">
                    <span className="font-medium">Total Invested</span>
                    <span className="font-bold">{formatCurrency(totalInvested)}</span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {maintenanceEvents.length} maintenance events
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="monthly" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">This Month Earnings</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">{formatCurrency(monthlyNetEarnings)}</div>
                  <p className="text-xs text-muted-foreground">{thisMonthEarnings.length} rental periods</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">This Month Maintenance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">{formatCurrency(monthlyMaintenanceCosts)}</div>
                  <p className="text-xs text-muted-foreground">{thisMonthMaintenance.length} services</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Monthly Net</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${monthlyNetEarnings - monthlyMaintenanceCosts >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(monthlyNetEarnings - monthlyMaintenanceCosts)}
                  </div>
                  <p className="text-xs text-muted-foreground">Earnings - maintenance</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="yearly" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Year-to-Date Earnings</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">{formatCurrency(yearlyNetEarnings)}</div>
                  <p className="text-xs text-muted-foreground">{thisYearEarnings.length} rental periods</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Year-to-Date Maintenance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">{formatCurrency(yearlyMaintenanceCosts)}</div>
                  <p className="text-xs text-muted-foreground">{thisYearMaintenance.length} services</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Yearly Net</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${yearlyNetEarnings - yearlyMaintenanceCosts >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(yearlyNetEarnings - yearlyMaintenanceCosts)}
                  </div>
                  <p className="text-xs text-muted-foreground">Earnings - maintenance</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="performance" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-green-600" />
                    Top Performers
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {topPerformers.length === 0 ? (
                    <p className="text-muted-foreground text-center py-4">No data available</p>
                  ) : (
                    <div className="space-y-3">
                      {topPerformers.map(({ vehicle, roi }, index) => (
                        <div 
                          key={vehicle.id}
                          className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-muted/50"
                          onClick={() => navigate(`/vehicle/${vehicle.id}`)}
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-green-100 text-green-600 font-bold">
                              {index + 1}
                            </div>
                            <div>
                              <p className="font-medium">{vehicle.year} {vehicle.make} {vehicle.model}</p>
                              <p className="text-sm text-muted-foreground">
                                Net: {formatCurrency(roi.netProfit)}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-green-600">{roi.roiPercentage.toFixed(1)}%</p>
                            <p className="text-xs text-muted-foreground">ROI</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingDown className="h-5 w-5 text-red-600" />
                    Needs Attention
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {bottomPerformers.length === 0 ? (
                    <p className="text-muted-foreground text-center py-4">No data available</p>
                  ) : (
                    <div className="space-y-3">
                      {bottomPerformers.map(({ vehicle, roi }, index) => (
                        <div 
                          key={vehicle.id}
                          className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-muted/50"
                          onClick={() => navigate(`/vehicle/${vehicle.id}`)}
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-red-100 text-red-600 font-bold">
                              {index + 1}
                            </div>
                            <div>
                              <p className="font-medium">{vehicle.year} {vehicle.make} {vehicle.model}</p>
                              <p className="text-sm text-muted-foreground">
                                Net: {formatCurrency(roi.netProfit)}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-red-600">{roi.roiPercentage.toFixed(1)}%</p>
                            <p className="text-xs text-muted-foreground">ROI</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default FleetReports;