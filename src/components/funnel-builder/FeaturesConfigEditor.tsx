import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Trash2, Star, Zap, Shield, Clock, Heart, Target, Users, Award, CheckCircle, Lightbulb, Rocket, Globe, GripVertical } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const ICON_OPTIONS = [
  { name: 'star', label: 'Star', Icon: Star },
  { name: 'zap', label: 'Lightning', Icon: Zap },
  { name: 'shield', label: 'Shield', Icon: Shield },
  { name: 'clock', label: 'Clock', Icon: Clock },
  { name: 'heart', label: 'Heart', Icon: Heart },
  { name: 'target', label: 'Target', Icon: Target },
  { name: 'users', label: 'Users', Icon: Users },
  { name: 'award', label: 'Award', Icon: Award },
  { name: 'check-circle', label: 'Check', Icon: CheckCircle },
  { name: 'lightbulb', label: 'Idea', Icon: Lightbulb },
  { name: 'rocket', label: 'Rocket', Icon: Rocket },
  { name: 'globe', label: 'Globe', Icon: Globe },
] as const;

interface Feature {
  id?: string;
  title: string;
  description: string;
  icon?: string;
}

interface FeaturesConfig {
  headline?: string;
  features?: Feature[];
}

interface FeaturesConfigEditorProps {
  config: FeaturesConfig;
  onUpdate: (config: FeaturesConfig) => void;
}

interface SortableFeatureItemProps {
  feature: Feature;
  index: number;
  id: string;
  onUpdate: (index: number, updates: Partial<Feature>) => void;
  onRemove: (index: number) => void;
}

function SortableFeatureItem({ feature, index, id, onUpdate, onRemove }: SortableFeatureItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="border-2 border-border/80 rounded-xl p-4 space-y-3 bg-background/80 shadow-sm hover:shadow-md transition-all"
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="cursor-grab active:cursor-grabbing touch-none text-muted-foreground hover:text-foreground shrink-0"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <div className="flex-1">
          <Label className="text-sm font-semibold text-foreground">Title</Label>
          <Input
            value={feature.title}
            onChange={(e) => onUpdate(index, { title: e.target.value })}
            placeholder="Feature title"
            className="h-9 border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium"
          />
        </div>
        <Button
          size="icon"
          variant="ghost"
          className="h-8 w-8 text-destructive shrink-0 mt-4 hover:bg-destructive/10 border border-transparent hover:border-destructive/20"
          onClick={() => onRemove(index)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>

      <div>
        <Label className="text-sm font-semibold text-foreground">Description</Label>
        <Textarea
          value={feature.description}
          onChange={(e) => onUpdate(index, { description: e.target.value })}
          placeholder="Feature description"
          rows={2}
          className="text-sm border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium"
        />
      </div>

      <div>
        <Label className="text-sm font-semibold text-foreground">Icon</Label>
        <Select
          value={feature.icon || 'star'}
          onValueChange={(value) => onUpdate(index, { icon: value })}
        >
          <SelectTrigger className="h-9 border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ICON_OPTIONS.map(({ name, label, Icon }) => (
              <SelectItem key={name} value={name} className="font-medium">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export function FeaturesConfigEditor({ config, onUpdate }: FeaturesConfigEditorProps) {
  const features = config.features || [];

  // Ensure each feature has a stable id for drag-and-drop
  const featuresWithIds = features.map((f, i) => ({
    ...f,
    id: f.id || `feature-${i}`,
  }));

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const addFeature = () => {
    const newFeature: Feature = {
      id: `feature-${Date.now()}`,
      title: 'New Feature',
      description: 'Feature description',
      icon: 'star',
    };
    onUpdate({
      ...config,
      features: [...features, newFeature],
    });
  };

  const updateFeature = (index: number, updates: Partial<Feature>) => {
    const newFeatures = [...features];
    newFeatures[index] = { ...newFeatures[index], ...updates };
    onUpdate({ ...config, features: newFeatures });
  };

  const removeFeature = (index: number) => {
    onUpdate({
      ...config,
      features: features.filter((_, i) => i !== index),
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = featuresWithIds.findIndex((f) => f.id === active.id);
      const newIndex = featuresWithIds.findIndex((f) => f.id === over.id);
      const reordered = arrayMove(featuresWithIds, oldIndex, newIndex);
      onUpdate({ ...config, features: reordered });
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <Label className="text-sm font-semibold text-foreground">Section Headline</Label>
        <Input
          value={config.headline || ''}
          onChange={(e) => onUpdate({ ...config, headline: e.target.value })}
          placeholder="Why Choose Us"
          className="border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium"
        />
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-semibold text-foreground">Features ({features.length})</Label>
          <Button 
            size="sm" 
            variant="outline" 
            onClick={addFeature}
            className="bg-primary/10 border-2 border-primary/50 text-primary hover:bg-primary/20 font-semibold shadow-sm"
          >
            <Plus className="h-3 w-3 mr-1" />
            Add
          </Button>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={featuresWithIds.map((f) => f.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-3">
              {featuresWithIds.map((feature, index) => (
                <SortableFeatureItem
                  key={feature.id}
                  id={feature.id}
                  feature={feature}
                  index={index}
                  onUpdate={updateFeature}
                  onRemove={removeFeature}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>

        {features.length === 0 && (
          <p className="text-xs text-muted-foreground text-center py-4">
            No features added. Click "Add" to create one.
          </p>
        )}
      </div>
    </div>
  );
}

// Export icon map for use in preview
export const FEATURE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  star: Star,
  zap: Zap,
  shield: Shield,
  clock: Clock,
  heart: Heart,
  target: Target,
  users: Users,
  award: Award,
  'check-circle': CheckCircle,
  lightbulb: Lightbulb,
  rocket: Rocket,
  globe: Globe,
};
