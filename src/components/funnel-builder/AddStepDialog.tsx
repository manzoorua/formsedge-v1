import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { Layout, FileText, CheckCircle, ExternalLink, Calendar } from 'lucide-react';
import type { FunnelStepType } from '@/types/funnel';

interface AddStepDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddStep: (type: FunnelStepType, name: string) => void;
}

const stepOptions: Array<{
  type: FunnelStepType;
  label: string;
  description: string;
  icon: typeof Layout;
}> = [
  {
    type: 'landing_page',
    label: 'Landing Page',
    description: 'Build a custom landing page with sections',
    icon: Layout,
  },
  {
    type: 'form',
    label: 'Form',
    description: 'Embed one of your existing forms',
    icon: FileText,
  },
  {
    type: 'thank_you',
    label: 'Thank You',
    description: 'Show a confirmation message after submission',
    icon: CheckCircle,
  },
  {
    type: 'redirect',
    label: 'Redirect',
    description: 'Redirect to an external URL',
    icon: ExternalLink,
  },
  {
    type: 'booking',
    label: 'Booking',
    description: 'Embed a calendar booking widget',
    icon: Calendar,
  },
];

export function AddStepDialog({ open, onOpenChange, onAddStep }: AddStepDialogProps) {
  const [selectedType, setSelectedType] = useState<FunnelStepType | null>(null);
  const [stepName, setStepName] = useState('');

  const handleAdd = () => {
    if (!selectedType || !stepName.trim()) return;
    onAddStep(selectedType, stepName);
    setSelectedType(null);
    setStepName('');
  };

  const handleTypeSelect = (type: FunnelStepType) => {
    setSelectedType(type);
    const option = stepOptions.find(o => o.type === type);
    if (option && !stepName) {
      setStepName(option.label);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Funnel Step</DialogTitle>
          <DialogDescription>
            Choose a step type and give it a name
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <div className="grid grid-cols-2 gap-3 mb-4">
            {stepOptions.map((option) => (
              <button
                key={option.type}
                onClick={() => handleTypeSelect(option.type)}
                className={cn(
                  "flex flex-col items-start p-4 rounded-lg border-2 transition-all text-left",
                  selectedType === option.type
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                )}
              >
                <option.icon className={cn(
                  "h-6 w-6 mb-2",
                  selectedType === option.type ? "text-primary" : "text-muted-foreground"
                )} />
                <span className="font-medium text-sm">{option.label}</span>
                <span className="text-xs text-muted-foreground mt-1">
                  {option.description}
                </span>
              </button>
            ))}
          </div>

          {selectedType && (
            <div className="space-y-2">
              <Label htmlFor="step-name">Step Name</Label>
              <Input
                id="step-name"
                value={stepName}
                onChange={(e) => setStepName(e.target.value)}
                placeholder="e.g., Welcome Page"
                autoFocus
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleAdd}
            disabled={!selectedType || !stepName.trim()}
            className="bg-gradient-primary text-white"
          >
            Add Step
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
