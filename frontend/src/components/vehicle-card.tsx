import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Vehicle, ROIMetrics } from '@/types';
import { formatCurrency, formatNumber } from '@/utils/calculations';
import { Car, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';

interface VehicleCardProps {
  vehicle: Vehicle;
  roiMetrics: ROIMetrics;
  alertCount: number;
  onClick: () => void;
}

export const VehicleCard = ({ vehicle, roiMetrics, alertCount, onClick }: VehicleCardProps) => {
  const isProfit = roiMetrics.netProfit >= 0;
  
  return (
    <Card 
      className="cursor-pointer hover:shadow-lg transition-shadow"
      onClick={onClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <Car className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-lg">
              {vehicle.year} {vehicle.make} {vehicle.model}
            </CardTitle>
          </div>
          {alertCount > 0 && (
            <Badge variant="destructive" className="flex items-center gap-1">
              <AlertCircle className="h-3 w-3" />
              {alertCount}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Current Mileage</span>
            <span className="font-medium">{formatNumber(vehicle.currentMileage)} mi</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Purchase Price</span>
            <span className="font-medium">{formatCurrency(vehicle.purchasePrice)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Net Profit</span>
            <span className={`font-medium flex items-center gap-1 ${isProfit ? 'text-green-600' : 'text-red-600'}`}>
              {isProfit ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
              {formatCurrency(roiMetrics.netProfit)}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">ROI</span>
            <span className={`font-medium ${isProfit ? 'text-green-600' : 'text-red-600'}`}>
              {roiMetrics.roiPercentage.toFixed(1)}%
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};