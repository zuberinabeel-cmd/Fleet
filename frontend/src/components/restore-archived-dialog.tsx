import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Archive } from 'lucide-react';
import { Vehicle } from '@/types';
import { showSuccess } from '@/utils/toast';

interface RestoreArchivedDialogProps {
  archivedVehicles: Vehicle[];
  onRestore: (vehicleId: string) => void;
}

export const RestoreArchivedDialog = ({ archivedVehicles, onRestore }: RestoreArchivedDialogProps) => {
  const [open, setOpen] = useState(false);

  const handleRestore = (vehicleId: string) => {
    onRestore(vehicleId);
    showSuccess('Vehicle restored to active fleet');
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Archive className="mr-2 h-4 w-4" />
          Restore Archived ({archivedVehicles.length})
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Restore Archived Vehicles</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {archivedVehicles.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No archived vehicles to restore
            </p>
          ) : (
            <div className="space-y-2">
              {archivedVehicles.map(vehicle => (
                <div key={vehicle.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">
                      {vehicle.year} {vehicle.make} {vehicle.model}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      VIN: {vehicle.vin}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleRestore(vehicle.id)}
                  >
                    Restore
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};