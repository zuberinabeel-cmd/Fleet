import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus } from 'lucide-react';
import { Vehicle } from '@/types';
import { showSuccess } from '@/utils/toast';

interface AddVehicleDialogProps {
  onAdd: (vehicle: Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

export const AddVehicleDialog = ({ onAdd }: AddVehicleDialogProps) => {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    make: '',
    model: '',
    year: new Date().getFullYear(),
    vin: '',
    purchasePrice: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    initialMileage: '',
    currentMileage: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const vehicle = {
      make: formData.make,
      model: formData.model,
      year: formData.year,
      vin: formData.vin,
      purchasePrice: parseFloat(formData.purchasePrice),
      purchaseDate: formData.purchaseDate,
      initialMileage: parseInt(formData.initialMileage),
      currentMileage: parseInt(formData.currentMileage),
      status: 'active' as const,
    };
    
    onAdd(vehicle);
    showSuccess('Vehicle added successfully');
    setOpen(false);
    setFormData({
      make: '',
      model: '',
      year: new Date().getFullYear(),
      vin: '',
      purchasePrice: '',
      purchaseDate: new Date().toISOString().split('T')[0],
      initialMileage: '',
      currentMileage: '',
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Vehicle
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Vehicle</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="make">Make *</Label>
              <Input
                id="make"
                required
                value={formData.make}
                onChange={(e) => setFormData({ ...formData, make: e.target.value })}
                placeholder="Toyota"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="model">Model *</Label>
              <Input
                id="model"
                required
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                placeholder="Camry"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="year">Year *</Label>
              <Input
                id="year"
                type="number"
                required
                value={formData.year}
                onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                min="1900"
                max={new Date().getFullYear() + 1}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="vin">VIN *</Label>
              <Input
                id="vin"
                required
                value={formData.vin}
                onChange={(e) => setFormData({ ...formData, vin: e.target.value })}
                placeholder="1HGBH41JXMN109186"
                maxLength={17}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="purchasePrice">Purchase Price *</Label>
              <Input
                id="purchasePrice"
                type="number"
                required
                value={formData.purchasePrice}
                onChange={(e) => setFormData({ ...formData, purchasePrice: e.target.value })}
                placeholder="25000"
                min="0"
                step="0.01"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="purchaseDate">Purchase Date *</Label>
              <Input
                id="purchaseDate"
                type="date"
                required
                value={formData.purchaseDate}
                onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="initialMileage">Initial Mileage *</Label>
              <Input
                id="initialMileage"
                type="number"
                required
                value={formData.initialMileage}
                onChange={(e) => setFormData({ ...formData, initialMileage: e.target.value })}
                placeholder="50000"
                min="0"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currentMileage">Current Mileage *</Label>
              <Input
                id="currentMileage"
                type="number"
                required
                value={formData.currentMileage}
                onChange={(e) => setFormData({ ...formData, currentMileage: e.target.value })}
                placeholder="50000"
                min="0"
              />
            </div>
          </div>
          
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Vehicle</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};