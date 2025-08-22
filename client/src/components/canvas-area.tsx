import { useDrop } from "react-dnd";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SectionTemplates } from "@/components/section-templates";
import { cn } from "@/lib/utils";

function getFontFamily(fontName: string): string {
  const fontMap: Record<string, string> = {
    playfair: '"Playfair Display", serif',
    inter: '"Inter", sans-serif',
    roboto: '"Roboto", sans-serif',
    poppins: '"Poppins", sans-serif',
    montserrat: '"Montserrat", sans-serif',
    opensans: '"Open Sans", sans-serif',
    lato: '"Lato", sans-serif',
    nunito: '"Nunito", sans-serif',
  };
  
  return fontMap[fontName] || 'inherit';
}

import type { EPK, EPKSection } from "@shared/schema";

interface CanvasAreaProps {
  epk: EPK;
  previewMode: 'desktop' | 'tablet' | 'mobile';
  onSectionUpdate: (sections: EPKSection[]) => void;
}

export function CanvasArea({ epk, previewMode, onSectionUpdate }: CanvasAreaProps) {
  const [{ isOver }, drop] = useDrop({
    accept: 'SECTION',
    drop: (item: any) => {
      if (item.type === 'add') {
        const newSection: EPKSection = {
          id: `section-${Date.now()}`,
          type: item.sectionType,
          order: epk.sections.length,
          data: {
            title: item.sectionType.replace('-', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()),
            content: '',
            images: [],
            backgroundColor: '',
            textColor: '',
            layout: 'default',
            customData: {}
          }
        };
        
        onSectionUpdate([...epk.sections, newSection]);
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  });

  const handleSectionEdit = (sectionId: string, updates: Partial<EPKSection['data']>) => {
    const updatedSections = epk.sections.map(section =>
      section.id === sectionId
        ? { ...section, data: { ...section.data, ...updates } }
        : section
    );
    onSectionUpdate(updatedSections);
  };

  const handleSectionDelete = (sectionId: string) => {
    const updatedSections = epk.sections.filter(section => section.id !== sectionId);
    onSectionUpdate(updatedSections);
  };

  const handleSectionReorder = (dragIndex: number, hoverIndex: number) => {
    const draggedSection = epk.sections[dragIndex];
    const newSections = [...epk.sections];
    newSections.splice(dragIndex, 1);
    newSections.splice(hoverIndex, 0, draggedSection);
    
    // Update order values
    const reorderedSections = newSections.map((section, index) => ({
      ...section,
      order: index
    }));
    
    onSectionUpdate(reorderedSections);
  };

  return (
    <div className="flex-1 bg-muted/30 overflow-hidden">
      <ScrollArea className="h-full">
        <div className="p-6">
          <div 
            ref={drop}
            className={cn(
              "epk-canvas mx-auto bg-background rounded-lg shadow-lg min-h-full transition-all duration-300",
              {
                'max-w-sm px-4': previewMode === 'mobile',
                'max-w-2xl px-6': previewMode === 'tablet', 
                'max-w-4xl px-8': previewMode === 'desktop',
              },
              epk.theme.spacing && `layout-${epk.theme.spacing}`,
              isOver && "ring-2 ring-primary ring-opacity-50"
            )}
            style={{
              maxWidth: epk.theme.layout?.containerMaxWidth || 
                (previewMode === 'mobile' ? '24rem' : 
                 previewMode === 'tablet' ? '42rem' : '56rem'),
              gap: epk.theme.layout?.gridGap ? `${epk.theme.layout.gridGap}px` : '1.5rem',
              fontFamily: epk.theme.fontFamily ? getFontFamily(epk.theme.fontFamily) : undefined,
              fontSize: epk.theme.fontSize ? `${epk.theme.fontSize}px` : undefined,
              padding: epk.theme.sectionPadding ? `${epk.theme.sectionPadding}px` : undefined,
              gridTemplateColumns: epk.theme.layout?.layoutPreset === 'single' ? '1fr' :
                                  epk.theme.layout?.layoutPreset === 'two-column' ? 'repeat(2, 1fr)' :
                                  epk.theme.layout?.layoutPreset === 'three-column' ? 'repeat(3, 1fr)' :
                                  epk.theme.layout?.layoutPreset === 'asymmetric' ? '2fr 1fr' :
                                  epk.theme.layout?.layoutPreset === 'grid-2x2' ? 'repeat(2, 1fr)' :
                                  epk.theme.layout?.layoutPreset === 'grid-3x3' ? 'repeat(3, 1fr)' : '1fr',
              display: epk.theme.layout?.layoutPreset === 'masonry' ? 'block' : 'grid',
              '--epk-primary': epk.theme.primaryColor || 'hsl(263, 85%, 67%)',
              '--epk-border-radius': epk.theme.borderRadius ? `${epk.theme.borderRadius}px` : '8px',
              '--epk-section-padding': epk.theme.sectionPadding ? `${epk.theme.sectionPadding}px` : '24px',
              '--epk-section-margin': epk.theme.sectionMargin ? `${epk.theme.sectionMargin}px` : '16px',
            } as React.CSSProperties}
            data-layout={epk.theme.layout?.layoutPreset}
          >
            <div className={cn(
              "p-8",
              `layout-${epk.theme.spacing}`,
              // Apply layout-specific classes based on the preset
              epk.theme.layout?.layoutPreset === 'masonry' ? 'columns-1 md:columns-2 lg:columns-3 gap-4' :
              epk.theme.layout?.layoutPreset === 'two-column' ? 'grid grid-cols-1 lg:grid-cols-2 gap-6' :
              epk.theme.layout?.layoutPreset === 'three-column' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' :
              epk.theme.layout?.layoutPreset === 'grid-2x2' ? 'grid grid-cols-2 gap-4' :
              epk.theme.layout?.layoutPreset === 'grid-3x3' ? 'grid grid-cols-3 gap-4' :
              epk.theme.layout?.layoutPreset === 'asymmetric' ? 'grid grid-cols-1 lg:grid-cols-3 gap-6' :
              'space-y-6'
            )}>
              {epk.sections.length === 0 ? (
                <div className={cn(
                  "drop-zone border-2 border-dashed border-muted-foreground/30 rounded-lg p-12 text-center transition-all duration-300",
                  isOver && "drop-zone drag-over"
                )}>
                  <i className="fas fa-plus-circle text-4xl text-muted-foreground mb-4"></i>
                  <h3 className="text-lg font-medium text-muted-foreground mb-2">Drop sections here</h3>
                  <p className="text-muted-foreground">Drag sections from the sidebar to build your EPK</p>
                </div>
              ) : (
                epk.sections
                  .sort((a, b) => a.order - b.order)
                  .map((section, index) => (
                    <div
                      key={section.id}
                      className={cn(
                        // Masonry specific styles
                        epk.theme.layout?.layoutPreset === 'masonry' && 'break-inside-avoid mb-4',
                        // Grid specific styles
                        epk.theme.layout?.layoutPreset?.includes('grid') && 'min-h-[200px]',
                        // Asymmetric layout specific styles
                        epk.theme.layout?.layoutPreset === 'asymmetric' && index === 0 && 'lg:col-span-2'
                      )}
                      style={{
                        minHeight: epk.theme.layout?.rowHeight || 'auto',
                      }}
                    >
                      <SectionTemplates
                        section={section}
                        epk={epk}
                        index={index}
                        onEdit={handleSectionEdit}
                        onDelete={handleSectionDelete}
                        onReorder={handleSectionReorder}
                      />
                    </div>
                  ))
              )}
              
              {epk.sections.length > 0 && (
                <div className={cn(
                  "drop-zone border-2 border-dashed border-muted-foreground/20 rounded-lg p-8 text-center transition-all duration-300",
                  isOver && "drop-zone drag-over"
                )}>
                  <i className="fas fa-plus text-2xl text-muted-foreground/50 mb-2"></i>
                  <p className="text-sm text-muted-foreground/70">Drop more sections here</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
