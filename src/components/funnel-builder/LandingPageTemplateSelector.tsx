import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LayoutTemplate, Check, Sparkles } from 'lucide-react';
import { landingPageTemplates, templateCategories, type LandingPageTemplate } from './landingPageTemplates';
import type { LandingPageSection } from '@/types/funnel';
import { cn } from '@/lib/utils';

interface LandingPageTemplateSelectorProps {
  onSelectTemplate: (sections: LandingPageSection[]) => void;
  disabled?: boolean;
}

export function LandingPageTemplateSelector({ onSelectTemplate, disabled }: LandingPageTemplateSelectorProps) {
  const [open, setOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<LandingPageTemplate | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('lead-capture');

  const handleApplyTemplate = () => {
    if (!selectedTemplate) return;

    const sections: LandingPageSection[] = selectedTemplate.sections.map((section, index) => ({
      ...section,
      id: crypto.randomUUID(),
      order_index: index,
    }));

    onSelectTemplate(sections);
    setOpen(false);
    setSelectedTemplate(null);
  };

  const filteredTemplates = landingPageTemplates.filter(
    (template) => template.category === activeCategory
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          disabled={disabled}
          className="bg-primary/10 border-2 border-primary/50 text-primary hover:bg-primary/20 
                     hover:border-primary font-semibold shadow-sm hover:shadow-md transition-all"
        >
          <LayoutTemplate className="h-4 w-4 mr-2" />
          Use Template
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[85vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Landing Page Templates
          </DialogTitle>
          <DialogDescription>
            Choose a pre-built template to get started quickly. You can customize everything after applying.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeCategory} onValueChange={setActiveCategory} className="mt-4">
          <TabsList className="grid grid-cols-5 w-full">
            {templateCategories.map((category) => (
              <TabsTrigger key={category.id} value={category.id} className="text-xs">
                {category.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <ScrollArea className="h-[450px] mt-4 pr-4">
            {templateCategories.map((category) => (
              <TabsContent key={category.id} value={category.id} className="mt-0">
                <div className="grid grid-cols-2 gap-4">
                  {filteredTemplates.map((template) => (
                    <Card
                      key={template.id}
                      className={cn(
                        'cursor-pointer transition-all hover:border-primary/50',
                        selectedTemplate?.id === template.id && 'border-primary ring-2 ring-primary/20'
                      )}
                      onClick={() => setSelectedTemplate(template)}
                    >
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-base">{template.name}</CardTitle>
                            <CardDescription className="text-xs mt-1">
                              {template.description}
                            </CardDescription>
                          </div>
                          {selectedTemplate?.id === template.id && (
                            <div className="h-6 w-6 rounded-full bg-primary flex items-center justify-center">
                              <Check className="h-4 w-4 text-primary-foreground" />
                            </div>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-1.5">
                          {template.sections.map((section, idx) => (
                            <Badge
                              key={idx}
                              variant="secondary"
                              className="text-[10px] capitalize"
                            >
                              {section.type.replace('_', ' ')}
                            </Badge>
                          ))}
                        </div>
                        <p className="text-xs text-muted-foreground mt-3">
                          {template.sections.length} sections
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {filteredTemplates.length === 0 && (
                  <div className="text-center py-12 text-muted-foreground">
                    No templates in this category yet.
                  </div>
                )}
              </TabsContent>
            ))}
          </ScrollArea>
        </Tabs>

        <div className="flex justify-end gap-2 mt-4 pt-4 border-t">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleApplyTemplate}
            disabled={!selectedTemplate}
          >
            Apply Template
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
