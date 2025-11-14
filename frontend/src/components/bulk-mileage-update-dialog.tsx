import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Upload } from 'lucide-react';
import { Vehicle } from '@/types';
import { showSuccess } from '@/utils/toast';

interface BulkMileageUpdateDialogProps {
  vehicles: Vehicle[];
  onUpdate: (updates: { vehicleId: string; newMileage: number }[]) => void;
}

export const BulkMileageUpdateDialog = ({ vehicles, onUpdate }: BulkMileageUpdateDialogProps) => {
  const [open, setOpen] = useState(false);
  const [selectedVehicles, setSelectedVehicles] = useState<Set<string>>(new Set());
  const [mileageUpdates, setMileageUpdates] = useState<Map<string, string>>(new Map());

  const handleToggleVehicle = (vehicleId: string) => {
    const newSelected = new Set(selectedVehicles);
    if (newSelected.has(vehicleId)) {
      newSelected.delete(vehicleId);
    } else {
      newSelected.add(vehicleId);
    }
    setSelectedVehicles(newSelected);
  };

  const handleMileageChange = (vehicleId: string, value: string) => {
    const newUpdates = new Map(mileageUpdates);
    newUpdates.set(vehicleId, value);
    setMileageUpdates(newUpdates);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const updates = Array.from(selectedVehicles)
      .map(vehicleId => {
        const mileage = mileageUpdates.get(vehicleId);
        if (!mileage) return null;
        return {
          vehicleId,
          newMileage: parseInt(mileage),
        };
      })
      .filter(update => update !== null) as { vehicleId: string; newMileage: number }[];
    
    if (updates.length === 0) {
      return;
    }
    
    onUpdate(updates);
    showSuccess(`Updated mileage for ${updates.length} vehicle(s)`);
    setOpen(false);
    setSelectedVehicles(new Set());
    setMileageUpdates(new Map());
  };

  const activeVehicles = vehicles.filter(v => v.status === 'active');

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Upload className="mr-2 h-4 w-4" />
          Bulk Mileage Update
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Bulk Mileage Update</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Select vehicles and enter their current mileage to update multiple vehicles at once.
          </p>
          
          <div className="space-y-3">
            {activeVehicles.map(vehicle => (
              <div key={vehicle.id} className="flex items-center gap-4 p-3 border rounded-lg">
                <Checkbox
                  id={`vehicle-${vehicle.id}`}
                  checked={selectedVehicles.has(vehicle.id)}
                  onCheckedChange={() => handleToggleVehicle(vehicle.id)}
                />
                <div className="flex-1">
                  <Label htmlFor={`vehicle-${vehicle.id}`} className="cursor-pointer font-medium">
                    {vehicle.year} {vehicle.make} {vehicle.model}
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Current: {vehicle.currentMileage.toLocaleString()} miles
                  </p>
                </div>
                {selectedVehicles.has(vehicle.id) && (
                  <div className="w-40">
                    <Input
                      type="number"
                      placeholder="New mileage"
                      value={mileageUpdates.get(vehicle.id) || ''}
                      onChange={(e) => handleMileageChange(vehicle.id, e.target.value)}
                      min={vehicle.currentMileage}
                      required
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
          
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={selectedVehicles.size === 0}>
              Update {selectedVehicles.size} Vehicle(s)
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};