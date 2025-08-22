import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent } from "@/components/ui/card";
import type { EPK } from "@shared/schema";

interface ThemeSidebarProps {
  epk: EPK;
  onThemeUpdate: (updates: Partial<EPK['theme']>) => void;
}

export function ThemeSidebar({ epk, onThemeUpdate }: ThemeSidebarProps) {
  const themes = [
    { id: 'modern', name: 'Modern', gradient: 'from-blue-500 to-purple-500' },
    { id: 'minimal', name: 'Minimal', gradient: 'from-gray-100 to-gray-200' },
    { id: 'dark', name: 'Dark', gradient: 'from-gray-800 to-gray-900' },
    { id: 'vibrant', name: 'Vibrant', gradient: 'from-pink-500 to-orange-500' },
  ];

  const colors = [
    '#3B82F6', // Blue
    '#8B5CF6', // Purple
    '#10B981', // Green
    '#EF4444', // Red
    '#F59E0B', // Yellow
    '#EC4899', // Pink
    '#06B6D4', // Cyan
    '#7C3AED', // Violet
  ];

  return (
    <div className="h-full flex flex-col">
      <div className="p-6 border-b border-border">
        <h2 className="text-lg font-semibold text-foreground mb-2">Customize</h2>
        <p className="text-sm text-muted-foreground">Themes, colors & styles</p>
      </div>
      
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-6">
          {/* Theme Selection */}
          <div>
            <h3 className="text-sm font-medium text-foreground mb-3">Theme</h3>
            <div className="grid grid-cols-2 gap-3">
              {themes.map((theme) => (
                <Card 
                  key={theme.id}
                  className={`cursor-pointer transition-all ${
                    epk.theme.name === theme.id 
                      ? 'ring-2 ring-primary border-primary' 
                      : 'hover:border-muted-foreground/50'
                  }`}
                  onClick={() => onThemeUpdate({ name: theme.id })}
                >
                  <CardContent className="p-3">
                    <div className={`h-12 bg-gradient-to-r ${theme.gradient} rounded mb-2`}></div>
                    <div className="space-y-1">
                      <div className="h-2 bg-muted rounded"></div>
                      <div className="h-2 bg-muted/60 rounded w-3/4"></div>
                    </div>
                    <div className="text-center mt-2">
                      <span className="text-xs font-medium text-foreground">{theme.name}</span>
                      {epk.theme.name === theme.id && (
                        <i className="fas fa-check-circle text-primary ml-1 text-xs"></i>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Primary Color */}
          <div>
            <h3 className="text-sm font-medium text-foreground mb-3">Primary Color</h3>
            <div className="grid grid-cols-4 gap-2 mb-3">
              {colors.map((color) => (
                <button
                  key={color}
                  className={`w-10 h-10 rounded-lg border-2 transition-all ${
                    epk.theme.primaryColor === color 
                      ? 'border-white shadow-lg scale-110' 
                      : 'border-muted hover:border-muted-foreground'
                  }`}
                  style={{ backgroundColor: color }}
                  onClick={() => onThemeUpdate({ primaryColor: color })}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="custom-color" className="text-sm">Custom:</Label>
              <input
                id="custom-color"
                type="color"
                value={epk.theme.primaryColor || '#3B82F6'}
                onChange={(e) => onThemeUpdate({ primaryColor: e.target.value })}
                className="w-10 h-8 rounded border border-border cursor-pointer"
              />
            </div>
          </div>

          {/* Typography */}
          <div>
            <h3 className="text-sm font-medium text-foreground mb-3">Typography</h3>
            <div className="space-y-3">
              <div>
                <Label htmlFor="font-family" className="text-xs text-muted-foreground">Font Family</Label>
                <Select
                  value={epk.theme.fontFamily || 'inter'}
                  onValueChange={(value) => onThemeUpdate({ fontFamily: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="inter">Inter</SelectItem>
                    <SelectItem value="playfair">Playfair Display</SelectItem>
                    <SelectItem value="roboto">Roboto</SelectItem>
                    <SelectItem value="poppins">Poppins</SelectItem>
                    <SelectItem value="montserrat">Montserrat</SelectItem>
                    <SelectItem value="opensans">Open Sans</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label className="text-xs text-muted-foreground">Font Size: {epk.theme.fontSize || 16}px</Label>
                <Slider
                  value={[epk.theme.fontSize || 16]}
                  onValueChange={([value]) => onThemeUpdate({ fontSize: value })}
                  min={12}
                  max={24}
                  step={1}
                  className="mt-2"
                />
              </div>
            </div>
          </div>

          {/* Layout Spacing */}
          <div>
            <h3 className="text-sm font-medium text-foreground mb-3">Layout Spacing</h3>
            <div className="space-y-3">
              <div>
                <Label className="text-xs text-muted-foreground">Section Spacing: {epk.theme.spacing || 'normal'}</Label>
                <Select
                  value={epk.theme.spacing || 'normal'}
                  onValueChange={(value) => onThemeUpdate({ spacing: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="compact">Compact</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="spacious">Spacious</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label className="text-xs text-muted-foreground">Section Padding: {epk.theme.sectionPadding || 24}px</Label>
                <Slider
                  value={[epk.theme.sectionPadding || 24]}
                  onValueChange={([value]) => onThemeUpdate({ sectionPadding: value })}
                  min={8}
                  max={48}
                  step={4}
                  className="mt-2"
                />
              </div>
              
              <div>
                <Label className="text-xs text-muted-foreground">Section Margin: {epk.theme.sectionMargin || 16}px</Label>
                <Slider
                  value={[epk.theme.sectionMargin || 16]}
                  onValueChange={([value]) => onThemeUpdate({ sectionMargin: value })}
                  min={0}
                  max={32}
                  step={4}
                  className="mt-2"
                />
              </div>
              
              <div>
                <Label className="text-xs text-muted-foreground">Border Radius: {epk.theme.borderRadius || 8}px</Label>
                <Slider
                  value={[epk.theme.borderRadius || 8]}
                  onValueChange={([value]) => onThemeUpdate({ borderRadius: value })}
                  min={0}
                  max={24}
                  step={2}
                  className="mt-2"
                />
              </div>
            </div>
          </div>

          {/* Layout Options */}
          <div>
            <h3 className="text-sm font-medium text-foreground mb-3">Layout Options</h3>
            <div className="space-y-3">
              <div>
                <Label className="text-xs text-muted-foreground">Layout Preset</Label>
                <Select
                  value={epk.theme.layout?.layoutPreset || 'single'}
                  onValueChange={(value) => onThemeUpdate({ 
                    layout: { ...epk.theme.layout, layoutPreset: value } 
                  })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single">Single Column</SelectItem>
                    <SelectItem value="two-column">Two Column</SelectItem>
                    <SelectItem value="three-column">Three Column</SelectItem>
                    <SelectItem value="grid-2x2">Grid 2x2</SelectItem>
                    <SelectItem value="grid-3x3">Grid 3x3</SelectItem>
                    <SelectItem value="masonry">Masonry</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label className="text-xs text-muted-foreground">Container Width</Label>
                <Select
                  value={epk.theme.layout?.containerMaxWidth || '100%'}
                  onValueChange={(value) => onThemeUpdate({ 
                    layout: { ...epk.theme.layout, containerMaxWidth: value } 
                  })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="100%">Full Width</SelectItem>
                    <SelectItem value="1200px">Large (1200px)</SelectItem>
                    <SelectItem value="1000px">Medium (1000px)</SelectItem>
                    <SelectItem value="800px">Small (800px)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label className="text-xs text-muted-foreground">Grid Gap: {epk.theme.layout?.gridGap || 16}px</Label>
                <Slider
                  value={[epk.theme.layout?.gridGap || 16]}
                  onValueChange={([value]) => onThemeUpdate({ 
                    layout: { ...epk.theme.layout, gridGap: value } 
                  })}
                  min={8}
                  max={48}
                  step={4}
                  className="mt-2"
                />
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}