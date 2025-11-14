import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus } from 'lucide-react';
import { MaintenanceEvent } from '@/types';
import { MAINTENANCE_SCHEDULES } from '@/utils/maintenance-schedules';
import { showSuccess } from '@/utils/toast';

interface AddMaintenanceDialogProps {
  vehicleId: string;
  onAdd: (maintenance: Omit<MaintenanceEvent, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

export const AddMaintenanceDialog = ({ vehicleId, onAdd }: AddMaintenanceDialogProps) => {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    serviceType: '',
    date: new Date().toISOString().split('T')[0],
    mileage: '',
    cost: '',
    serviceProvider: '',
    notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const maintenance = {
      vehicleId,
      serviceType: formData.serviceType,
      date: formData.date,
      mileage: parseInt(formData.mileage),
      cost: parseFloat(formData.cost),
      serviceProvider: formData.serviceProvider,
      notes: formData.notes || undefined,
    };
    
    onAdd(maintenance);
    showSuccess('Maintenance logged successfully');
    setOpen(false);
    setFormData({
      serviceType: '',
      date: new Date().toISOString().split('T')[0],
      mileage: '',
      cost: '',
      serviceProvider: '',
      notes: '',
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Log Maintenance
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Log Maintenance Event</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="serviceType">Service Type *</Label>
            <Select
              value={formData.serviceType}
              onValueChange={(value) => setFormData({ ...formData, serviceType: value })}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Select service type" />
              </SelectTrigger>
              <SelectContent>
                {MAINTENANCE_SCHEDULES.map(schedule => (
                  <SelectItem key={schedule.serviceType} value={schedule.serviceType}>
                    {schedule.serviceType}
                  </SelectItem>
                ))}
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Service Date *</Label>
              <Input
                id="date"
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mileage">Mileage *</Label>
              <Input
                id="mileage"
                type="number"
                required
                value={formData.mileage}
                onChange={(e) => setFormData({ ...formData, mileage: e.target.value })}
                placeholder="50000"
                min="0"
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cost">Cost *</Label>
              <Input
                id="cost"
                type="number"
                required
                value={formData.cost}
                onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                placeholder="65.00"
                min="0"
                step="0.01"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="serviceProvider">Service Provider *</Label>
              <Input
                id="serviceProvider"
                required
                value={formData.serviceProvider}
                onChange={(e) => setFormData({ ...formData, serviceProvider: e.target.value })}
                placeholder="Quick Lube Center"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Additional details about the service..."
              rows={3}
            />
          </div>
          
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Log Maintenance</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};