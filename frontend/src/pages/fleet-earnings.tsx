import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Vehicle, UsageEarnings } from '@/types';
import { storage } from '@/utils/storage';
import { formatCurrency, formatNumber } from '@/utils/calculations';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Search, DollarSign, TrendingUp } from 'lucide-react';

const FleetEarnings = () => {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [earnings, setEarnings] = useState<UsageEarnings[]>([]);
  const [vehicleFilter, setVehicleFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');

  useEffect(() => {
    const loadedVehicles = storage.getVehicles();
    const loadedEarnings = storage.getEarnings();
    setVehicles(loadedVehicles);
    setEarnings(loadedEarnings);
  }, []);

  const getDateFilteredEarnings = () => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    return earnings.filter(earning => {
      const earningDate = new Date(earning.startDate);
      const matchesVehicle = vehicleFilter === 'all' || earning.vehicleId === vehicleFilter;
      
      if (!matchesVehicle) return false;
      
      if (dateFilter === 'month') {
        return earningDate.getMonth() === currentMonth && earningDate.getFullYear() === currentYear;
      } else if (dateFilter === 'year') {
        return earningDate.getFullYear() === currentYear;
      }
      
      return true;
    });
  };

  const filteredEarnings = getDateFilteredEarnings();
  const totalGross = filteredEarnings.reduce((sum, e) => sum + e.grossEarnings, 0);
  const totalFees = filteredEarnings.reduce((sum, e) => sum + e.turoFees, 0);
  const totalNet = filteredEarnings.reduce((sum, e) => sum + e.netEarnings, 0);
  const totalDays = filteredEarnings.reduce((sum, e) => sum + e.rentalDays, 0);
  const totalMiles = filteredEarnings.reduce((sum, e) => sum + e.milesDriven, 0);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold">Fleet Earnings</h1>
            <p className="text-muted-foreground">View all Turo earnings across your fleet</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Gross Earnings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(totalGross)}</div>
              <p className="text-xs text-muted-foreground">{filteredEarnings.length} entries</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Turo Fees</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{formatCurrency(totalFees)}</div>
              <p className="text-xs text-muted-foreground">
                {totalGross > 0 ? ((totalFees / totalGross) * 100).toFixed(1) : 0}% of gross
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Net Earnings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{formatCurrency(totalNet)}</div>
              <p className="text-xs text-muted-foreground">After fees</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Rental Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalDays}</div>
              <p className="text-xs text-muted-foreground">{formatNumber(totalMiles)} miles driven</p>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <Select value={vehicleFilter} onValueChange={setVehicleFilter}>
            <SelectTrigger className="w-full md:w-[250px]">
              <SelectValue placeholder="All Vehicles" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Vehicles</SelectItem>
              {vehicles.map(vehicle => (
                <SelectItem key={vehicle.id} value={vehicle.id}>
                  {vehicle.year} {vehicle.make} {vehicle.model}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={dateFilter} onValueChange={setDateFilter}>
            <SelectTrigger className="w-full md:w-[200px]">
              <SelectValue placeholder="All Time" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Time</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Earnings History
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredEarnings.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No earnings records found
              </p>
            ) : (
              <div className="space-y-3">
                {filteredEarnings
                  .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
                  .map(earning => {
                    const vehicle = vehicles.find(v => v.id === earning.vehicleId);
                    if (!vehicle) return null;
                    
                    return (
                      <div 
                        key={earning.id} 
                        className="p-4 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                        onClick={() => navigate(`/vehicle/${vehicle.id}`)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium">
                                {new Date(earning.startDate).toLocaleDateString()} - {new Date(earning.endDate).toLocaleDateString()}
                              </span>
                              <span className="text-sm text-muted-foreground">•</span>
                              <span className="text-sm text-muted-foreground">
                                {vehicle.year} {vehicle.make} {vehicle.model}
                              </span>
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {earning.rentalDays} rental days • {formatNumber(earning.milesDriven)} miles driven
                            </div>
                            <div className="text-sm text-muted-foreground">
                              Gross: {formatCurrency(earning.grossEarnings)} • Fees: {formatCurrency(earning.turoFees)}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-medium text-lg text-green-600">
                              {formatCurrency(earning.netEarnings)}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              net earnings
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default FleetEarnings;