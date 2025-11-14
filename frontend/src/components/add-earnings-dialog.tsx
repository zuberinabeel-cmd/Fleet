import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus } from 'lucide-react';
import { UsageEarnings } from '@/types';
import { showSuccess } from '@/utils/toast';

interface AddEarningsDialogProps {
  vehicleId: string;
  onAdd: (earnings: Omit<UsageEarnings, 'id' | 'createdAt' | 'netEarnings'>) => void;
}

export const AddEarningsDialog = ({ vehicleId, onAdd }: AddEarningsDialogProps) => {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    rentalDays: '',
    milesDriven: '',
    grossEarnings: '',
    turoFees: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const earnings = {
      vehicleId,
      startDate: formData.startDate,
      endDate: formData.endDate,
      rentalDays: parseInt(formData.rentalDays),
      milesDriven: parseInt(formData.milesDriven),
      grossEarnings: parseFloat(formData.grossEarnings),
      turoFees: parseFloat(formData.turoFees),
    };
    
    onAdd(earnings);
    showSuccess('Earnings added successfully');
    setOpen(false);
    setFormData({
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
      rentalDays: '',
      milesDriven: '',
      grossEarnings: '',
      turoFees: '',
    });
  };

  const netEarnings = parseFloat(formData.grossEarnings || '0') - parseFloat(formData.turoFees || '0');

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Earnings
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add Turo Earnings</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date *</Label>
              <Input
                id="startDate"
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">End Date *</Label>
              <Input
                id="endDate"
                type="date"
                required
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="rentalDays">Rental Days *</Label>
              <Input
                id="rentalDays"
                type="number"
                required
                value={formData.rentalDays}
                onChange={(e) => setFormData({ ...formData, rentalDays: e.target.value })}
                placeholder="7"
                min="1"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="milesDriven">Miles Driven *</Label>
              <Input
                id="milesDriven"
                type="number"
                required
                value={formData.milesDriven}
                onChange={(e) => setFormData({ ...formData, milesDriven: e.target.value })}
                placeholder="450"
                min="0"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="grossEarnings">Gross Earnings *</Label>
              <Input
                id="grossEarnings"
                type="number"
                required
                value={formData.grossEarnings}
                onChange={(e) => setFormData({ ...formData, grossEarnings: e.target.value })}
                placeholder="840.00"
                min="0"
                step="0.01"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="turoFees">Turo Fees *</Label>
              <Input
                id="turoFees"
                type="number"
                required
                value={formData.turoFees}
                onChange={(e) => setFormData({ ...formData, turoFees: e.target.value })}
                placeholder="168.00"
                min="0"
                step="0.01"
              />
            </div>
          </div>
          
          <div className="p-4 bg-muted rounded-lg">
            <div className="flex justify-between items-center">
              <span className="font-medium">Net Earnings</span>
              <span className="text-xl font-bold text-green-600">
                ${netEarnings.toFixed(2)}
              </span>
            </div>
          </div>
          
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Earnings</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};