import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Trash2, Star, GripVertical } from 'lucide-react';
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

interface Testimonial {
  id?: string;
  name: string;
  role?: string;
  content: string;
  avatar?: string;
  rating?: number;
}

interface TestimonialsConfig {
  headline?: string;
  testimonials?: Testimonial[];
}

interface TestimonialsConfigEditorProps {
  config: TestimonialsConfig;
  onUpdate: (config: TestimonialsConfig) => void;
}

interface SortableTestimonialItemProps {
  testimonial: Testimonial;
  index: number;
  id: string;
  onUpdate: (index: number, updates: Partial<Testimonial>) => void;
  onRemove: (index: number) => void;
}

function SortableTestimonialItem({ testimonial, index, id, onUpdate, onRemove }: SortableTestimonialItemProps) {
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
          <Label className="text-sm font-semibold text-foreground">Name</Label>
          <Input
            value={testimonial.name}
            onChange={(e) => onUpdate(index, { name: e.target.value })}
            placeholder="John Doe"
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
        <Label className="text-sm font-semibold text-foreground">Role / Position</Label>
        <Input
          value={testimonial.role || ''}
          onChange={(e) => onUpdate(index, { role: e.target.value })}
          placeholder="CEO at Company"
          className="h-9 border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium"
        />
      </div>

      <div>
        <Label className="text-sm font-semibold text-foreground">Testimonial</Label>
        <Textarea
          value={testimonial.content}
          onChange={(e) => onUpdate(index, { content: e.target.value })}
          placeholder="What did they say about your product?"
          rows={3}
          className="text-sm border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium"
        />
      </div>

      <div>
        <Label className="text-sm font-semibold text-foreground">Avatar URL (optional)</Label>
        <Input
          value={testimonial.avatar || ''}
          onChange={(e) => onUpdate(index, { avatar: e.target.value })}
          placeholder="https://..."
          className="h-9 border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium"
        />
      </div>

      <div>
        <Label className="text-sm font-semibold text-foreground">Rating</Label>
        <div className="flex gap-1 mt-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => onUpdate(index, { rating: star })}
              className="focus:outline-none hover:scale-110 transition-transform"
            >
              <Star
                className={`h-5 w-5 transition-colors ${
                  star <= (testimonial.rating || 0)
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-muted-foreground hover:text-yellow-300'
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TestimonialsConfigEditor({ config, onUpdate }: TestimonialsConfigEditorProps) {
  const testimonials = config.testimonials || [];

  // Ensure each testimonial has a stable id for drag-and-drop
  const testimonialsWithIds = testimonials.map((t, i) => ({
    ...t,
    id: t.id || `testimonial-${i}`,
  }));

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const addTestimonial = () => {
    const newTestimonial: Testimonial = {
      id: `testimonial-${Date.now()}`,
      name: 'Customer Name',
      role: 'Position',
      content: 'Their testimonial...',
      rating: 5,
    };
    onUpdate({
      ...config,
      testimonials: [...testimonials, newTestimonial],
    });
  };

  const updateTestimonial = (index: number, updates: Partial<Testimonial>) => {
    const newTestimonials = [...testimonials];
    newTestimonials[index] = { ...newTestimonials[index], ...updates };
    onUpdate({ ...config, testimonials: newTestimonials });
  };

  const removeTestimonial = (index: number) => {
    onUpdate({
      ...config,
      testimonials: testimonials.filter((_, i) => i !== index),
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = testimonialsWithIds.findIndex((t) => t.id === active.id);
      const newIndex = testimonialsWithIds.findIndex((t) => t.id === over.id);
      const reordered = arrayMove(testimonialsWithIds, oldIndex, newIndex);
      onUpdate({ ...config, testimonials: reordered });
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <Label className="text-sm font-semibold text-foreground">Section Headline</Label>
        <Input
          value={config.headline || ''}
          onChange={(e) => onUpdate({ ...config, headline: e.target.value })}
          placeholder="What Our Customers Say"
          className="border-2 border-border/70 focus:border-primary focus:ring-2 focus:ring-primary/20 font-medium"
        />
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-sm font-semibold text-foreground">Testimonials ({testimonials.length})</Label>
          <Button 
            size="sm" 
            variant="outline" 
            onClick={addTestimonial}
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
            items={testimonialsWithIds.map((t) => t.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-3">
              {testimonialsWithIds.map((testimonial, index) => (
                <SortableTestimonialItem
                  key={testimonial.id}
                  id={testimonial.id}
                  testimonial={testimonial}
                  index={index}
                  onUpdate={updateTestimonial}
                  onRemove={removeTestimonial}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>

        {testimonials.length === 0 && (
          <p className="text-xs text-muted-foreground text-center py-4">
            No testimonials added. Click "Add" to create one.
          </p>
        )}
      </div>
    </div>
  );
}
