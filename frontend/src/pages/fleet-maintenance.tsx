import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Vehicle, MaintenanceEvent } from '@/types';
import { storage } from '@/utils/storage';
import { formatCurrency, formatNumber } from '@/utils/calculations';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Search, Wrench } from 'lucide-react';

const FleetMaintenance = () => {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [maintenanceEvents, setMaintenanceEvents] = useState<MaintenanceEvent[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [serviceTypeFilter, setServiceTypeFilter] = useState('all');
  const [vehicleFilter, setVehicleFilter] = useState('all');

  useEffect(() => {
    const loadedVehicles = storage.getVehicles();
    const loadedMaintenance = storage.getMaintenanceEvents();
    setVehicles(loadedVehicles);
    setMaintenanceEvents(loadedMaintenance);
  }, []);

  const filteredEvents = maintenanceEvents.filter(event => {
    const vehicle = vehicles.find(v => v.id === event.vehicleId);
    if (!vehicle) return false;
    
    const matchesSearch = 
      event.serviceProvider.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.serviceType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.make.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.model.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesServiceType = serviceTypeFilter === 'all' || event.serviceType === serviceTypeFilter;
    const matchesVehicle = vehicleFilter === 'all' || event.vehicleId === vehicleFilter;
    
    return matchesSearch && matchesServiceType && matchesVehicle;
  });

  const totalMaintenanceCost = filteredEvents.reduce((sum, event) => sum + event.cost, 0);
  const serviceTypes = Array.from(new Set(maintenanceEvents.map(e => e.serviceType)));

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold">Fleet Maintenance</h1>
            <p className="text-muted-foreground">View all maintenance across your fleet</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Records</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{filteredEvents.length}</div>
              <p className="text-xs text-muted-foreground">Maintenance events</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Cost</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(totalMaintenanceCost)}</div>
              <p className="text-xs text-muted-foreground">All maintenance</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Average Cost</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {filteredEvents.length > 0 
                  ? formatCurrency(totalMaintenanceCost / filteredEvents.length)
                  : '$0.00'
                }
              </div>
              <p className="text-xs text-muted-foreground">Per service</p>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by service provider, type, or vehicle..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select value={serviceTypeFilter} onValueChange={setServiceTypeFilter}>
            <SelectTrigger className="w-full md:w-[200px]">
              <SelectValue placeholder="All Service Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Service Types</SelectItem>
              {serviceTypes.map(type => (
                <SelectItem key={type} value={type}>{type}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          <Select value={vehicleFilter} onValueChange={setVehicleFilter}>
            <SelectTrigger className="w-full md:w-[200px]">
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
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wrench className="h-5 w-5" />
              Maintenance History
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredEvents.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No maintenance records found
              </p>
            ) : (
              <div className="space-y-3">
                {filteredEvents
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .map(event => {
                    const vehicle = vehicles.find(v => v.id === event.vehicleId);
                    if (!vehicle) return null;
                    
                    return (
                      <div 
                        key={event.id} 
                        className="p-4 border rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                        onClick={() => navigate(`/vehicle/${vehicle.id}`)}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium">{event.serviceType}</span>
                              <span className="text-sm text-muted-foreground">•</span>
                              <span className="text-sm text-muted-foreground">
                                {vehicle.year} {vehicle.make} {vehicle.model}
                              </span>
                            </div>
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
                          <div className="font-medium text-lg">{formatCurrency(event.cost)}</div>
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

export default FleetMaintenance;