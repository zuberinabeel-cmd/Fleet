import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Download } from 'lucide-react';
import { Vehicle, MaintenanceEvent, UsageEarnings } from '@/types';
import { showSuccess } from '@/utils/toast';

interface ExportDataDialogProps {
  vehicle: Vehicle;
  maintenanceEvents: MaintenanceEvent[];
  earnings: UsageEarnings[];
}

export const ExportDataDialog = ({ vehicle, maintenanceEvents, earnings }: ExportDataDialogProps) => {
  const [open, setOpen] = useState(false);
  const [includeVehicle, setIncludeVehicle] = useState(true);
  const [includeMaintenance, setIncludeMaintenance] = useState(true);
  const [includeEarnings, setIncludeEarnings] = useState(true);

  const handleExport = () => {
    const data: any = {};
    
    if (includeVehicle) {
      data.vehicle = vehicle;
    }
    
    if (includeMaintenance) {
      data.maintenance = maintenanceEvents;
    }
    
    if (includeEarnings) {
      data.earnings = earnings;
    }
    
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${vehicle.year}-${vehicle.make}-${vehicle.model}-data.json`;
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
        <Button variant="outline" size="sm">
          <Download className="mr-2 h-4 w-4" />
          Export Data
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Export Vehicle Data</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Select which data to include in the export:
          </p>
          
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="vehicle"
                checked={includeVehicle}
                onCheckedChange={(checked) => setIncludeVehicle(checked as boolean)}
              />
              <Label htmlFor="vehicle" className="cursor-pointer">
                Vehicle Information
              </Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox
                id="maintenance"
                checked={includeMaintenance}
                onCheckedChange={(checked) => setIncludeMaintenance(checked as boolean)}
              />
              <Label htmlFor="maintenance" className="cursor-pointer">
                Maintenance History ({maintenanceEvents.length} records)
              </Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox
                id="earnings"
                checked={includeEarnings}
                onCheckedChange={(checked) => setIncludeEarnings(checked as boolean)}
              />
              <Label htmlFor="earnings" className="cursor-pointer">
                Earnings History ({earnings.length} records)
              </Label>
            </div>
          </div>
          
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};