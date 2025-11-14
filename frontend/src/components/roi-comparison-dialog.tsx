import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { Vehicle, ROIMetrics } from '@/types';
import { formatCurrency } from '@/utils/calculations';

interface ROIComparisonDialogProps {
  vehicles: Vehicle[];
  roiMetrics: Map<string, ROIMetrics>;
}

export const ROIComparisonDialog = ({ vehicles, roiMetrics }: ROIComparisonDialogProps) => {
  const [open, setOpen] = useState(false);
  const [selectedVehicles, setSelectedVehicles] = useState<Set<string>>(new Set());

  const handleToggleVehicle = (vehicleId: string) => {
    const newSelected = new Set(selectedVehicles);
    if (newSelected.has(vehicleId)) {
      newSelected.delete(vehicleId);
    } else {
      if (newSelected.size >= 4) {
        return; // Limit to 4 vehicles for comparison
      }
      newSelected.add(vehicleId);
    }
    setSelectedVehicles(newSelected);
  };

  const activeVehicles = vehicles.filter(v => v.status === 'active');
  const selectedVehiclesList = Array.from(selectedVehicles)
    .map(id => vehicles.find(v => v.id === id))
    .filter(v => v !== undefined) as Vehicle[];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <TrendingUp className="mr-2 h-4 w-4" />
          Compare ROI
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>ROI Comparison</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground mb-3">
              Select up to 4 vehicles to compare their ROI metrics side-by-side.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {activeVehicles.map(vehicle => (
                <div key={vehicle.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`compare-${vehicle.id}`}
                    checked={selectedVehicles.has(vehicle.id)}
                    onCheckedChange={() => handleToggleVehicle(vehicle.id)}
                    disabled={!selectedVehicles.has(vehicle.id) && selectedVehicles.size >= 4}
                  />
                  <Label htmlFor={`compare-${vehicle.id}`} className="cursor-pointer text-sm">
                    {vehicle.year} {vehicle.make} {vehicle.model}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {selectedVehiclesList.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {selectedVehiclesList.map(vehicle => {
                const roi = roiMetrics.get(vehicle.id);
                if (!roi) return null;
                
                const isProfit = roi.netProfit >= 0;
                
                return (
                  <Card key={vehicle.id}>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">
                        {vehicle.year} {vehicle.make} {vehicle.model}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <p className="text-xs text-muted-foreground">Purchase Price</p>
                        <p className="text-lg font-semibold">{formatCurrency(vehicle.purchasePrice)}</p>
                      </div>
                      
                      <div>
                        <p className="text-xs text-muted-foreground">Total Invested</p>
                        <p className="text-lg font-semibold">{formatCurrency(roi.totalInvested)}</p>
                      </div>
                      
                      <div>
                        <p className="text-xs text-muted-foreground">Total Earned</p>
                        <p className="text-lg font-semibold">{formatCurrency(roi.totalEarned)}</p>
                      </div>
                      
                      <div>
                        <p className="text-xs text-muted-foreground">Net Profit</p>
                        <p className={`text-lg font-semibold flex items-center gap-1 ${isProfit ? 'text-green-600' : 'text-red-600'}`}>
                          {isProfit ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                          {formatCurrency(roi.netProfit)}
                        </p>
                      </div>
                      
                      <div>
                        <p className="text-xs text-muted-foreground">ROI</p>
                        <p className={`text-2xl font-bold ${isProfit ? 'text-green-600' : 'text-red-600'}`}>
                          {roi.roiPercentage.toFixed(1)}%
                        </p>
                      </div>
                      
                      <div>
                        <p className="text-xs text-muted-foreground">Months Owned</p>
                        <p className="text-sm font-medium">{roi.monthsOwned}</p>
                      </div>
                      
                      <div>
                        <p className="text-xs text-muted-foreground">Avg Monthly Earnings</p>
                        <p className="text-sm font-medium">
                          {formatCurrency(roi.totalEarned / roi.monthsOwned)}
                        </p>
                      </div>
                      
                      <div>
                        <p className="text-xs text-muted-foreground">Break Even</p>
                        <p className="text-sm font-medium">
                          {roi.monthsToBreakEven !== null 
                            ? `${roi.monthsToBreakEven} months`
                            : 'N/A'
                          }
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          {selectedVehiclesList.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              Select vehicles above to compare their ROI metrics
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};