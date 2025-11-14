import { useState } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Trash2, Archive } from 'lucide-react';
import { showSuccess } from '@/utils/toast';

interface DeleteVehicleDialogProps {
  onArchive: () => void;
  onDelete: () => void;
}

export const DeleteVehicleDialog = ({ onArchive, onDelete }: DeleteVehicleDialogProps) => {
  const [open, setOpen] = useState(false);
  const [action, setAction] = useState<'archive' | 'delete' | null>(null);

  const handleConfirm = () => {
    if (action === 'archive') {
      onArchive();
      showSuccess('Vehicle archived successfully');
    } else if (action === 'delete') {
      onDelete();
      showSuccess('Vehicle deleted successfully');
    }
    setOpen(false);
    setAction(null);
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <div className="flex gap-2">
        <AlertDialogTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAction('archive')}
          >
            <Archive className="mr-2 h-4 w-4" />
            Archive
          </Button>
        </AlertDialogTrigger>
        
        <AlertDialogTrigger asChild>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setAction('delete')}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </AlertDialogTrigger>
      </div>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {action === 'archive' ? 'Archive Vehicle?' : 'Delete Vehicle?'}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {action === 'archive' ? (
              <>
                Archiving will remove this vehicle from your active fleet but preserve all historical data including maintenance records and earnings. You can restore it later if needed.
              </>
            ) : (
              <>
                <span className="text-destructive font-semibold">Warning: This action cannot be undone.</span>
                <br /><br />
                Deleting will permanently remove this vehicle and all associated maintenance records and earnings data. Consider archiving instead to preserve historical data.
              </>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm}>
            {action === 'archive' ? 'Archive Vehicle' : 'Delete Permanently'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};