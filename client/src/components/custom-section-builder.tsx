import { useState, useRef } from "react";
import React from "react";
import { useDrag, useDrop } from "react-dnd";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ImageUpload } from "@/components/image-upload";
import { 
  Plus, 
  Trash2, 
  Move, 
  Type, 
  Image, 
  Video, 
  Music, 
  Link,
  Users,
  MapPin,
  Mail,
  Phone,
  Grid,
  Layout,
  Palette,
  Settings
} from "lucide-react";
import type { EPKSection, CustomComponent } from "@shared/schema";

interface CustomSectionBuilderProps {
  section: EPKSection;
  onEdit: (sectionId: string, updates: Partial<EPKSection['data']>) => void;
  epk: any;
}

const COMPONENT_TYPES = {
  text: { 
    name: 'Text Block', 
    icon: Type, 
    defaultData: { content: 'Your text here...', fontSize: '16px', fontWeight: 'normal' }
  },
  image: { 
    name: 'Image', 
    icon: Image, 
    defaultData: { url: '', alt: '', caption: '' }
  },
  video: { 
    name: 'Video', 
    icon: Video, 
    defaultData: { url: '', title: '', description: '' }
  },
  music: { 
    name: 'Music Player', 
    icon: Music, 
    defaultData: { tracks: [] }
  },
  button: { 
    name: 'Button', 
    icon: Link, 
    defaultData: { text: 'Click here', url: '', style: 'primary' }
  },
  social: { 
    name: 'Social Links', 
    icon: Users, 
    defaultData: { platforms: {} }
  },
  'contact-form': { 
    name: 'Contact Form', 
    icon: Mail, 
    defaultData: { fields: ['name', 'email', 'message'] }
  },
  map: { 
    name: 'Location Map', 
    icon: MapPin, 
    defaultData: { address: '', coordinates: null }
  },
  gallery: { 
    name: 'Image Gallery', 
    icon: Grid, 
    defaultData: { images: [], layout: 'grid' }
  },
  countdown: { 
    name: 'Countdown Timer', 
    icon: Settings, 
    defaultData: { targetDate: '', title: 'Coming Soon' }
  },
  testimonial: { 
    name: 'Testimonial', 
    icon: Users, 
    defaultData: { quote: '', author: '', role: '', avatar: '' }
  }
};

export function CustomSectionBuilder({ section, onEdit, epk }: CustomSectionBuilderProps) {
  const [editData, setEditData] = useState(section.data);
  const [selectedComponent, setSelectedComponent] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const customComponents = editData.customComponents || [];

  const addComponent = (type: keyof typeof COMPONENT_TYPES) => {
    const newComponent: CustomComponent = {
      id: `component_${Date.now()}`,
      type,
      data: { ...COMPONENT_TYPES[type].defaultData },
      styling: {
        width: '300px',
        height: 'auto',
        padding: '16px',
        margin: '8px',
        backgroundColor: 'transparent',
        textColor: '#000000',
        borderRadius: '8px',
        border: 'none'
      },
      position: {
        x: 20,
        y: customComponents.length * 120 + 20
      }
    };

    const newComponents = [...customComponents, newComponent];
    const updatedData = {
      ...editData,
      customComponents: newComponents
    };
    
    setEditData(updatedData);
    onEdit(section.id, updatedData);
  };

  const updateComponent = (componentId: string, updates: Partial<CustomComponent>) => {
    const newComponents = customComponents.map(comp => 
      comp.id === componentId ? { ...comp, ...updates } : comp
    );
    
    const updatedData = {
      ...editData,
      customComponents: newComponents
    };
    
    setEditData(updatedData);
    onEdit(section.id, updatedData);
  };

  const deleteComponent = (componentId: string) => {
    const newComponents = customComponents.filter(comp => comp.id !== componentId);
    const updatedData = {
      ...editData,
      customComponents: newComponents
    };
    
    setEditData(updatedData);
    onEdit(section.id, updatedData);
  };

  const moveComponent = (componentId: string, x: number, y: number) => {
    updateComponent(componentId, {
      position: { x, y }
    });
  };

  return (
    <Card className="relative">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Layout className="h-5 w-5" />
          Custom Section Builder
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Tabs defaultValue="canvas" className="w-full h-[600px] flex flex-col">
          <TabsList className="grid w-full grid-cols-3 mx-4 mt-4">
            <TabsTrigger value="canvas">Canvas</TabsTrigger>
            <TabsTrigger value="components">Components</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          
          <TabsContent value="canvas" className="flex-1 mx-4 mb-4 space-y-4 overflow-hidden">
            <div className="flex gap-4 h-full">
              {/* Canvas Area */}
              <div className="flex-1 flex flex-col">
                <div 
                  ref={canvasRef}
                  className="relative flex-1 border-2 border-dashed border-muted rounded-lg p-4 bg-muted/5 overflow-auto"
                  style={{ 
                    backgroundImage: 'radial-gradient(circle, #e5e7eb 1px, transparent 1px)',
                    backgroundSize: '20px 20px'
                  }}
                >
                  {customComponents.length === 0 ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <Layout className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">Add components to build your custom section</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {customComponents.map((component) => (
                        <DraggableComponent
                          key={component.id}
                          component={component}
                          isSelected={selectedComponent === component.id}
                          onSelect={() => setSelectedComponent(component.id)}
                          onMove={moveComponent}
                          onUpdate={updateComponent}
                          onDelete={deleteComponent}
                          epk={epk}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
              
              {/* Component List Sidebar */}
              <div className="w-64 border-l pl-4">
                <h4 className="font-medium mb-3">Added Components</h4>
                <ScrollArea className="h-48">
                  <div className="space-y-2">
                    {customComponents.length === 0 ? (
                      <p className="text-sm text-muted-foreground">No components added yet</p>
                    ) : (
                      customComponents.map((component) => {
                        const ComponentType = COMPONENT_TYPES[component.type as keyof typeof COMPONENT_TYPES];
                        const IconComponent = ComponentType?.icon || Type;
                        return (
                          <div
                            key={component.id}
                            className={`p-2 border rounded cursor-pointer transition-colors ${
                              selectedComponent === component.id 
                                ? 'border-primary bg-primary/10' 
                                : 'border-muted hover:border-primary/50'
                            }`}
                            onClick={() => setSelectedComponent(component.id)}
                          >
                            <div className="flex items-center gap-2">
                              <IconComponent className="h-4 w-4" />
                              <span className="text-sm font-medium">
                                {ComponentType?.name || 'Component'}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              {component.data.content?.substring(0, 30) || 
                               component.data.title?.substring(0, 30) || 
                               component.data.text?.substring(0, 30) || 
                               'Click to edit'}
                            </p>
                          </div>
                        );
                      })
                    )}
                  </div>
                </ScrollArea>
              </div>
            </div>
            
            {selectedComponent && (
              <div className="border-t pt-4">
                <ComponentEditor
                  component={customComponents.find(c => c.id === selectedComponent)!}
                  onUpdate={updateComponent}
                  epk={epk}
                />
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="components" className="flex-1 mx-4 mb-4 overflow-auto">
            <ScrollArea className="h-full">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {Object.entries(COMPONENT_TYPES).map(([type, config]) => {
                    const IconComponent = config.icon;
                    return (
                      <Button
                        key={type}
                        variant="outline"
                        className="h-20 flex flex-col gap-2"
                        onClick={() => addComponent(type as keyof typeof COMPONENT_TYPES)}
                      >
                        <IconComponent className="h-6 w-6" />
                        <span className="text-xs">{config.name}</span>
                      </Button>
                    );
                  })}
                </div>
                
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Component Library</h4>
                  <p className="text-sm text-muted-foreground">
                    Add pre-built components to create unique section layouts. 
                    Each component can be customized with its own styling and content.
                  </p>
                </div>
              </div>
            </ScrollArea>
          </TabsContent>
          
          <TabsContent value="settings" className="flex-1 mx-4 mb-4 overflow-auto">
            <ScrollArea className="h-full">
              <div className="space-y-4">
                <div>
              <Label htmlFor="section-title">Section Title</Label>
              <Input
                id="section-title"
                value={editData.title || ''}
                onChange={(e) => {
                  const updatedData = { ...editData, title: e.target.value };
                  setEditData(updatedData);
                  onEdit(section.id, updatedData);
                }}
                placeholder="Custom Section Title"
              />
            </div>
            
            <div>
              <Label htmlFor="section-bg">Background Color</Label>
              <input
                id="section-bg"
                type="color"
                value={editData.backgroundColor || '#ffffff'}
                onChange={(e) => {
                  const updatedData = { ...editData, backgroundColor: e.target.value };
                  setEditData(updatedData);
                  onEdit(section.id, updatedData);
                }}
                className="w-full h-10 rounded-lg border border-border cursor-pointer"
              />
                </div>
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

interface DraggableComponentProps {
  component: CustomComponent;
  isSelected: boolean;
  onSelect: () => void;
  onMove: (id: string, x: number, y: number) => void;
  onUpdate: (id: string, updates: Partial<CustomComponent>) => void;
  onDelete: (id: string) => void;
  epk: any;
}

function DraggableComponent({ 
  component, 
  isSelected, 
  onSelect, 
  onMove, 
  onUpdate, 
  onDelete,
  epk 
}: DraggableComponentProps) {
  const ref = useRef<HTMLDivElement>(null);

  const [{ isDragging }, drag] = useDrag({
    type: 'CUSTOM_COMPONENT',
    item: { id: component.id },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: 'CUSTOM_COMPONENT',
    drop: (item: any, monitor) => {
      const delta = monitor.getDifferenceFromInitialOffset();
      if (delta && item.id === component.id) {
        onMove(
          component.id,
          component.position.x + delta.x,
          component.position.y + delta.y
        );
      }
    },
  });

  drag(drop(ref));

  const renderComponentContent = () => {
    switch (component.type) {
      case 'text':
        return (
          <div 
            style={{ 
              fontSize: component.data.fontSize,
              fontWeight: component.data.fontWeight 
            }}
          >
            {component.data.content}
          </div>
        );
      case 'image':
        return component.data.url ? (
          <img 
            src={component.data.url} 
            alt={component.data.alt || ''} 
            className="max-w-full h-auto"
          />
        ) : (
          <div className="w-full h-32 bg-muted flex items-center justify-center">
            <Image className="h-8 w-8 text-muted-foreground" />
          </div>
        );
      case 'button':
        return (
          <Button variant={component.data.style === 'primary' ? 'default' : 'outline'}>
            {component.data.text}
          </Button>
        );
      default:
        return (
          <div className="flex items-center gap-2">
            {React.createElement(COMPONENT_TYPES[component.type]?.icon || Layout, { 
              className: "h-4 w-4" 
            })}
            {COMPONENT_TYPES[component.type]?.name || component.type}
          </div>
        );
    }
  };

  return (
    <div
      ref={ref}
      className={`absolute cursor-move border-2 rounded-lg ${
        isSelected ? 'border-primary' : 'border-transparent hover:border-muted-foreground'
      } ${isDragging ? 'opacity-50' : ''}`}
      style={{
        left: component.position.x,
        top: component.position.y,
        width: component.styling.width,
        height: component.styling.height === 'auto' ? 'auto' : component.styling.height,
        padding: component.styling.padding,
        margin: component.styling.margin,
        backgroundColor: component.styling.backgroundColor,
        color: component.styling.textColor,
        borderRadius: component.styling.borderRadius,
        border: component.styling.border !== 'none' ? component.styling.border : undefined
      }}
      onClick={onSelect}
    >
      {renderComponentContent()}
      
      {isSelected && (
        <div className="absolute -top-8 right-0 flex gap-1">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(component.id);
            }}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      )}
    </div>
  );
}

interface ComponentEditorProps {
  component: CustomComponent;
  onUpdate: (id: string, updates: Partial<CustomComponent>) => void;
  epk: any;
}

function ComponentEditor({ component, onUpdate, epk }: ComponentEditorProps) {
  const updateData = (updates: Partial<CustomComponent['data']>) => {
    onUpdate(component.id, {
      data: { ...component.data, ...updates }
    });
  };

  const updateStyling = (updates: Partial<CustomComponent['styling']>) => {
    onUpdate(component.id, {
      styling: { ...component.styling, ...updates }
    });
  };

  const renderDataEditor = () => {
    switch (component.type) {
      case 'text':
        return (
          <div className="space-y-4">
            <div>
              <Label>Content</Label>
              <Textarea
                value={component.data.content || ''}
                onChange={(e) => updateData({ content: e.target.value })}
                placeholder="Enter your text content..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Font Size</Label>
                <Input
                  value={component.data.fontSize || '16px'}
                  onChange={(e) => updateData({ fontSize: e.target.value })}
                />
              </div>
              <div>
                <Label>Font Weight</Label>
                <select
                  value={component.data.fontWeight || 'normal'}
                  onChange={(e) => updateData({ fontWeight: e.target.value })}
                  className="w-full p-2 border rounded"
                >
                  <option value="normal">Normal</option>
                  <option value="bold">Bold</option>
                  <option value="lighter">Light</option>
                </select>
              </div>
            </div>
          </div>
        );
      case 'image':
        return (
          <div className="space-y-4">
            <div>
              <Label>Image Upload</Label>
              <ImageUpload
                onImageUpload={(url) => updateData({ url })}
                epkId={epk.id}
              />
            </div>
            <div>
              <Label>Alt Text</Label>
              <Input
                value={component.data.alt || ''}
                onChange={(e) => updateData({ alt: e.target.value })}
                placeholder="Describe the image"
              />
            </div>
            <div>
              <Label>Caption</Label>
              <Input
                value={component.data.caption || ''}
                onChange={(e) => updateData({ caption: e.target.value })}
                placeholder="Image caption"
              />
            </div>
          </div>
        );
      case 'button':
        return (
          <div className="space-y-4">
            <div>
              <Label>Button Text</Label>
              <Input
                value={component.data.text || ''}
                onChange={(e) => updateData({ text: e.target.value })}
                placeholder="Button text"
              />
            </div>
            <div>
              <Label>URL</Label>
              <Input
                value={component.data.url || ''}
                onChange={(e) => updateData({ url: e.target.value })}
                placeholder="https://example.com"
              />
            </div>
            <div>
              <Label>Style</Label>
              <select
                value={component.data.style || 'primary'}
                onChange={(e) => updateData({ style: e.target.value })}
                className="w-full p-2 border rounded"
              >
                <option value="primary">Primary</option>
                <option value="secondary">Secondary</option>
                <option value="outline">Outline</option>
              </select>
            </div>
          </div>
        );
      default:
        return (
          <div className="text-sm text-muted-foreground">
            Editor for {component.type} coming soon
          </div>
        );
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">
          Edit {COMPONENT_TYPES[component.type]?.name || component.type}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="content">
          <TabsList>
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="styling">Styling</TabsTrigger>
          </TabsList>
          
          <TabsContent value="content" className="space-y-4">
            {renderDataEditor()}
          </TabsContent>
          
          <TabsContent value="styling" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Width</Label>
                <Input
                  value={component.styling.width || '300px'}
                  onChange={(e) => updateStyling({ width: e.target.value })}
                />
              </div>
              <div>
                <Label>Height</Label>
                <Input
                  value={component.styling.height || 'auto'}
                  onChange={(e) => updateStyling({ height: e.target.value })}
                />
              </div>
              <div>
                <Label>Padding</Label>
                <Input
                  value={component.styling.padding || '16px'}
                  onChange={(e) => updateStyling({ padding: e.target.value })}
                />
              </div>
              <div>
                <Label>Margin</Label>
                <Input
                  value={component.styling.margin || '8px'}
                  onChange={(e) => updateStyling({ margin: e.target.value })}
                />
              </div>
              <div>
                <Label>Background Color</Label>
                <input
                  type="color"
                  value={component.styling.backgroundColor || '#ffffff'}
                  onChange={(e) => updateStyling({ backgroundColor: e.target.value })}
                  className="w-full h-10 rounded border cursor-pointer"
                />
              </div>
              <div>
                <Label>Text Color</Label>
                <input
                  type="color"
                  value={component.styling.textColor || '#000000'}
                  onChange={(e) => updateStyling({ textColor: e.target.value })}
                  className="w-full h-10 rounded border cursor-pointer"
                />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}