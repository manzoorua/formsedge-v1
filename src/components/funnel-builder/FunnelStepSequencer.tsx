import { useState } from 'react';
import { 
  DndContext, 
  closestCenter, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Button } from '@/components/ui/button';
import { 
  GripVertical, 
  FileText, 
  Layout, 
  CheckCircle, 
  ExternalLink, 
  Calendar,
  Trash2,
  ChevronDown
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { FunnelStep, FunnelStepType } from '@/types/funnel';

interface FunnelStepSequencerProps {
  steps: FunnelStep[];
  selectedStepId: string | null;
  onSelectStep: (stepId: string) => void;
  onReorder: (reorderedSteps: FunnelStep[]) => void;
  onDeleteStep: (stepId: string) => void;
}

const stepTypeIcons: Record<FunnelStepType, typeof Layout> = {
  landing_page: Layout,
  form: FileText,
  thank_you: CheckCircle,
  redirect: ExternalLink,
  booking: Calendar,
};

const stepTypeLabels: Record<FunnelStepType, string> = {
  landing_page: 'Landing Page',
  form: 'Form',
  thank_you: 'Thank You',
  redirect: 'Redirect',
  booking: 'Booking',
};

interface SortableStepItemProps {
  step: FunnelStep;
  isSelected: boolean;
  isLast: boolean;
  onSelect: () => void;
  onDelete: () => void;
}

function SortableStepItem({ step, isSelected, isLast, onSelect, onDelete }: SortableStepItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: step.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const Icon = stepTypeIcons[step.step_type];

  return (
    <div ref={setNodeRef} style={style} className="relative">
      <div
        className={cn(
          "group flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all duration-200",
          isSelected 
            ? "border-primary shadow-lg ring-1 ring-primary/20" 
            : "border-border bg-background shadow-sm hover:border-primary/60 hover:shadow-md hover:ring-2 hover:ring-primary/20 hover:scale-[1.01]",
          isDragging && "opacity-50 scale-[0.98]"
        )}
        style={isSelected ? { 
          background: 'linear-gradient(135deg, hsl(var(--primary) / 0.1), hsl(var(--primary) / 0.05))',
          boxShadow: '0 4px 20px -4px hsl(var(--primary) / 0.25), inset 0 1px 0 hsl(var(--background) / 0.5)'
        } : undefined}
        onClick={onSelect}
      >
        <button
          className="cursor-grab active:cursor-grabbing touch-none p-1 rounded hover:bg-muted/50 transition-colors"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </button>
        
        <div 
          className={cn(
            "w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-all duration-200 border",
            isSelected 
              ? "text-primary-foreground shadow-md border-transparent" 
              : "bg-muted text-foreground/70 border-border shadow-sm group-hover:border-primary/40 group-hover:text-primary"
          )}
          style={isSelected ? { 
            background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--primary) / 0.8))',
          } : undefined}
        >
          <Icon className="h-4 w-4" />
        </div>
        
        <div className="flex-1 min-w-0">
          <p className={cn(
            "font-semibold text-sm truncate",
            isSelected ? "text-primary" : "text-foreground"
          )}>{step.name}</p>
          <p className={cn(
            "text-sm font-medium",
            isSelected ? "text-muted-foreground" : "text-foreground/60 group-hover:text-foreground/70"
          )}>{stepTypeLabels[step.step_type]}</p>
        </div>
        
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-all hover:bg-destructive/10 rounded-lg border border-transparent hover:border-destructive/20"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
        >
          <Trash2 className="h-3.5 w-3.5 text-destructive" />
        </Button>
      </div>
      
      {/* Connector line with gradient */}
      {!isLast && (
        <div className="flex justify-center my-1">
          <div className="w-0.5 h-4 rounded-full bg-gradient-to-b from-primary/50 to-border/30" />
        </div>
      )}
    </div>
  );
}

export function FunnelStepSequencer({ 
  steps, 
  selectedStepId, 
  onSelectStep, 
  onReorder,
  onDeleteStep 
}: FunnelStepSequencerProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = steps.findIndex((s) => s.id === active.id);
      const newIndex = steps.findIndex((s) => s.id === over.id);
      const reordered = arrayMove(steps, oldIndex, newIndex);
      onReorder(reordered);
    }
  };

  if (steps.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground border-2 border-dashed border-border/70 rounded-xl bg-background/30">
        <div 
          className="w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center border border-border/50"
          style={{ background: 'linear-gradient(135deg, hsl(var(--muted)), hsl(var(--muted) / 0.5))' }}
        >
          <Layout className="h-7 w-7 text-muted-foreground/60" />
        </div>
        <p className="text-sm font-semibold text-foreground">No steps yet</p>
        <p className="text-sm mt-1 text-muted-foreground">Add your first step to begin</p>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={steps.map(s => s.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {steps.map((step, index) => (
            <SortableStepItem
              key={step.id}
              step={step}
              isSelected={step.id === selectedStepId}
              isLast={index === steps.length - 1}
              onSelect={() => onSelectStep(step.id)}
              onDelete={() => onDeleteStep(step.id)}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}