import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Download } from 'lucide-react';
import { Vehicle, MaintenanceEvent, UsageEarnings } from '@/types';
import { showSuccess } from '@/utils/toast';

interface ExportFleetDataDialogProps {
  vehicles: Vehicle[];
  maintenanceEvents: MaintenanceEvent[];
  earnings: UsageEarnings[];
}

export const ExportFleetDataDialog = ({ vehicles, maintenanceEvents, earnings }: ExportFleetDataDialogProps) => {
  const [open, setOpen] = useState(false);
  const [exportType, setExportType] = useState<'vehicles' | 'maintenance' | 'earnings'>('vehicles');

  const convertToCSV = (data: any[], headers: string[]) => {
    const csvRows = [];
    csvRows.push(headers.join(','));
    
    for (const row of data) {
      const values = headers.map(header => {
        const value = row[header];
        return typeof value === 'string' && value.includes(',') ? `"${value}"` : value;
      });
      csvRows.push(values.join(','));
    }
    
    return csvRows.join('\n');
  };

  const handleExport = () => {
    let csvContent = '';
    let filename = '';
    
    if (exportType === 'vehicles') {
      const vehicleData = vehicles.map(v => ({
        year: v.year,
        make: v.make,
        model: v.model,
        vin: v.vin,
        purchasePrice: v.purchasePrice,
        purchaseDate: v.purchaseDate,
        initialMileage: v.initialMileage,
        currentMileage: v.currentMileage,
        status: v.status,
      }));
      csvContent = convertToCSV(vehicleData, [
        'year', 'make', 'model', 'vin', 'purchasePrice', 'purchaseDate', 
        'initialMileage', 'currentMileage', 'status'
      ]);
      filename = 'fleet-vehicles.csv';
    } else if (exportType === 'maintenance') {
      const maintenanceData = maintenanceEvents.map(m => {
        const vehicle = vehicles.find(v => v.id === m.vehicleId);
        return {
          vehicle: vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : 'Unknown',
          vin: vehicle?.vin || '',
          serviceType: m.serviceType,
          date: m.date,
          mileage: m.mileage,
          cost: m.cost,
          serviceProvider: m.serviceProvider,
          notes: m.notes || '',
        };
      });
      csvContent = convertToCSV(maintenanceData, [
        'vehicle', 'vin', 'serviceType', 'date', 'mileage', 'cost', 'serviceProvider', 'notes'
      ]);
      filename = 'fleet-maintenance.csv';
    } else if (exportType === 'earnings') {
      const earningsData = earnings.map(e => {
        const vehicle = vehicles.find(v => v.id === e.vehicleId);
        return {
          vehicle: vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : 'Unknown',
          vin: vehicle?.vin || '',
          startDate: e.startDate,
          endDate: e.endDate,
          rentalDays: e.rentalDays,
          milesDriven: e.milesDriven,
          grossEarnings: e.grossEarnings,
          turoFees: e.turoFees,
          netEarnings: e.netEarnings,
        };
      });
      csvContent = convertToCSV(earningsData, [
        'vehicle', 'vin', 'startDate', 'endDate', 'rentalDays', 'milesDriven', 
        'grossEarnings', 'turoFees', 'netEarnings'
      ]);
      filename = 'fleet-earnings.csv';
    }
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showSuccess('Data exported successfully');
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Export Fleet Data</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Select the type of data to export as CSV for tax purposes or record keeping.
          </p>
          
          <RadioGroup value={exportType} onValueChange={(value: any) => setExportType(value)}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="vehicles" id="vehicles" />
              <Label htmlFor="vehicles" className="cursor-pointer">
                Vehicle Information ({vehicles.length} vehicles)
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="maintenance" id="maintenance" />
              <Label htmlFor="maintenance" className="cursor-pointer">
                Maintenance Records ({maintenanceEvents.length} records)
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="earnings" id="earnings" />
              <Label htmlFor="earnings" className="cursor-pointer">
                Earnings Records ({earnings.length} records)
              </Label>
            </div>
          </RadioGroup>
          
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};