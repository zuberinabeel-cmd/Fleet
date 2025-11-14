import { Badge } from '@/components/ui/badge';
import { MaintenanceAlert } from '@/types';
import { AlertCircle, Clock, AlertTriangle } from 'lucide-react';

interface MaintenanceAlertBadgeProps {
  alert: MaintenanceAlert;
}

export const MaintenanceAlertBadge = ({ alert }: MaintenanceAlertBadgeProps) => {
  const getAlertConfig = () => {
    switch (alert.status) {
      case 'overdue':
        return {
          variant: 'destructive' as const,
          icon: AlertCircle,
          label: 'Overdue',
        };
      case 'due-soon':
        return {
          variant: 'default' as const,
          icon: AlertTriangle,
          label: 'Due Soon',
        };
      case 'upcoming':
        return {
          variant: 'secondary' as const,
          icon: Clock,
          label: 'Upcoming',
        };
    }
  };

  const config = getAlertConfig();
  const Icon = config.icon;

  return (
    <Badge variant={config.variant} className="flex items-center gap-1">
      <Icon className="h-3 w-3" />
      {config.label}
    </Badge>
  );
};