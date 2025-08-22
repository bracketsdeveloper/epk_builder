import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Grid, 
  Columns, 
  Square, 
  Layers, 
  Settings,
  Monitor,
  Tablet,
  Smartphone,
  RotateCw,
  Maximize,
  AlignLeft,
  AlignCenter,
  AlignRight
} from "lucide-react";
import type { EPK } from "@shared/schema";

interface LayoutManagerProps {
  epk: EPK;
  onLayoutChange: (theme: any) => void;
}

const LAYOUT_PRESETS = {
  'single': {
    name: 'Single Column',
    icon: AlignCenter,
    description: 'Traditional single-column layout',
    sectionsPerRow: 1,
    sectionWidths: [100],
    gridGap: 24,
    containerMaxWidth: '800px'
  },
  'two-column': {
    name: 'Two Column',
    icon: Columns,
    description: '50/50 split layout',
    sectionsPerRow: 2,
    sectionWidths: [50, 50],
    gridGap: 24,
    containerMaxWidth: '1200px'
  },
  'three-column': {
    name: 'Three Column',
    icon: Columns,
    description: '33/33/33 layout',
    sectionsPerRow: 3,
    sectionWidths: [33.33, 33.33, 33.33],
    gridGap: 20,
    containerMaxWidth: '1400px'
  },
  'asymmetric': {
    name: 'Asymmetric',
    icon: Grid,
    description: '70/30 split layout',
    sectionsPerRow: 2,
    sectionWidths: [70, 30],
    gridGap: 24,
    containerMaxWidth: '1200px'
  },
  'grid-2x2': {
    name: '2x2 Grid',
    icon: Square,
    description: 'Four sections in a grid',
    sectionsPerRow: 2,
    sectionWidths: [50, 50],
    gridGap: 20,
    containerMaxWidth: '1000px',
    rowHeight: '300px'
  },
  'grid-3x3': {
    name: '3x3 Grid',
    icon: Grid,
    description: 'Nine sections in a grid',
    sectionsPerRow: 3,
    sectionWidths: [33.33, 33.33, 33.33],
    gridGap: 16,
    containerMaxWidth: '1400px',
    rowHeight: '250px'
  },
  'masonry': {
    name: 'Masonry',
    icon: Layers,
    description: 'Pinterest-style layout',
    sectionsPerRow: 3,
    sectionWidths: [33.33, 33.33, 33.33],
    gridGap: 20,
    containerMaxWidth: '1200px'
  },
  'custom': {
    name: 'Custom',
    icon: Settings,
    description: 'Fully customizable layout',
    sectionsPerRow: 2,
    sectionWidths: [60, 40],
    gridGap: 24,
    containerMaxWidth: '1200px'
  }
};

export function LayoutManager({ epk, onLayoutChange }: LayoutManagerProps) {
  const [showLayoutModal, setShowLayoutModal] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState(epk.theme.layout?.layoutPreset || 'single');
  const [customSettings, setCustomSettings] = useState({
    sectionsPerRow: epk.theme.layout?.sectionsPerRow || 1,
    sectionWidths: epk.theme.layout?.sectionWidths || [100],
    gridGap: epk.theme.layout?.gridGap || 24,
    containerMaxWidth: epk.theme.layout?.containerMaxWidth || '800px',
    rowHeight: epk.theme.layout?.rowHeight || 'auto'
  });

  const currentLayout = LAYOUT_PRESETS[selectedPreset as keyof typeof LAYOUT_PRESETS];

  const applyLayout = (presetKey: string) => {
    const preset = LAYOUT_PRESETS[presetKey as keyof typeof LAYOUT_PRESETS];
    const newLayout = {
      layoutPreset: presetKey,
      sectionsPerRow: preset.sectionsPerRow,
      sectionWidths: preset.sectionWidths,
      gridGap: preset.gridGap,
      containerMaxWidth: preset.containerMaxWidth,
      rowHeight: (preset as any).rowHeight || 'auto'
    };

    const updatedTheme = {
      ...epk.theme,
      layout: newLayout
    };

    setSelectedPreset(presetKey as any);
    setCustomSettings(newLayout);
    onLayoutChange(updatedTheme);
    setShowLayoutModal(false);
  };

  const applyCustomLayout = () => {
    const newLayout = {
      layoutPreset: 'custom',
      ...customSettings
    };

    const updatedTheme = {
      ...epk.theme,
      layout: newLayout
    };

    onLayoutChange(updatedTheme);
    setShowLayoutModal(false);
  };

  const updateSectionWidth = (index: number, width: number) => {
    const newWidths = [...customSettings.sectionWidths];
    newWidths[index] = width;

    // Ensure total doesn't exceed 100%
    const total = newWidths.reduce((sum, w) => sum + w, 0);
    if (total <= 100) {
      setCustomSettings(prev => ({
        ...prev,
        sectionWidths: newWidths
      }));
    }
  };

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setShowLayoutModal(true)}
        className="w-full"
      >
        <Grid className="h-4 w-4 mr-2" />
        Layout Options
      </Button>

      <Dialog open={showLayoutModal} onOpenChange={setShowLayoutModal}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Layout Manager</DialogTitle>
            <p className="text-sm text-muted-foreground">
              Choose how sections are arranged in your EPK
            </p>
          </DialogHeader>

          <Tabs defaultValue="presets" className="flex-1 overflow-hidden">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="presets">Layout Presets</TabsTrigger>
              <TabsTrigger value="custom">Custom Layout</TabsTrigger>
            </TabsList>

            <TabsContent value="presets" className="space-y-4 overflow-auto max-h-96">
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(LAYOUT_PRESETS).map(([key, preset]) => {
                  const IconComponent = preset.icon;
                  const isSelected = selectedPreset === key;
                  
                  return (
                    <Card 
                      key={key}
                      className={`cursor-pointer transition-all ${
                        isSelected ? 'ring-2 ring-primary' : 'hover:shadow-md'
                      }`}
                      onClick={() => applyLayout(key)}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-base flex items-center gap-2">
                            <IconComponent className="h-4 w-4" />
                            {preset.name}
                          </CardTitle>
                          {isSelected && (
                            <Badge variant="default">Current</Badge>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <p className="text-sm text-muted-foreground mb-3">
                          {preset.description}
                        </p>
                        
                        {/* Layout Preview */}
                        <div className="p-2 border rounded bg-muted/20">
                          <div className="flex gap-1" style={{ gap: `${preset.gridGap/10}px` }}>
                            {preset.sectionWidths.map((width, index) => (
                              <div
                                key={index}
                                className="bg-primary/20 rounded h-8"
                                style={{ width: `${width}%` }}
                              />
                            ))}
                          </div>
                        </div>
                        
                        <div className="mt-2 text-xs text-muted-foreground">
                          {preset.sectionsPerRow} per row • {preset.containerMaxWidth} max width
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="custom" className="space-y-6 overflow-auto max-h-96">
              <div className="space-y-4">
                <div>
                  <Label className="text-base font-medium">Sections Per Row</Label>
                  <div className="mt-2">
                    <Slider
                      value={[customSettings.sectionsPerRow]}
                      onValueChange={([value]) => setCustomSettings(prev => ({
                        ...prev,
                        sectionsPerRow: value,
                        sectionWidths: Array(value).fill(100 / value)
                      }))}
                      min={1}
                      max={4}
                      step={1}
                      className="w-full"
                    />
                    <div className="text-sm text-muted-foreground mt-1">
                      Current: {customSettings.sectionsPerRow}
                    </div>
                  </div>
                </div>

                <div>
                  <Label className="text-base font-medium">Section Widths (%)</Label>
                  <div className="mt-2 space-y-2">
                    {customSettings.sectionWidths.map((width, index) => (
                      <div key={index} className="flex items-center gap-4">
                        <span className="text-sm w-16">Section {index + 1}:</span>
                        <Slider
                          value={[width]}
                          onValueChange={([value]) => updateSectionWidth(index, value)}
                          min={10}
                          max={100}
                          step={5}
                          className="flex-1"
                        />
                        <span className="text-sm w-12">{width.toFixed(0)}%</span>
                      </div>
                    ))}
                  </div>
                  <div className="text-xs text-muted-foreground mt-2">
                    Total: {customSettings.sectionWidths.reduce((sum, w) => sum + w, 0).toFixed(0)}%
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Grid Gap (px)</Label>
                    <Slider
                      value={[customSettings.gridGap]}
                      onValueChange={([value]) => setCustomSettings(prev => ({
                        ...prev,
                        gridGap: value
                      }))}
                      min={0}
                      max={50}
                      step={2}
                      className="w-full mt-2"
                    />
                    <div className="text-sm text-muted-foreground mt-1">
                      {customSettings.gridGap}px
                    </div>
                  </div>

                  <div>
                    <Label>Container Max Width</Label>
                    <Select
                      value={customSettings.containerMaxWidth}
                      onValueChange={(value) => setCustomSettings(prev => ({
                        ...prev,
                        containerMaxWidth: value
                      }))}
                    >
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="600px">600px</SelectItem>
                        <SelectItem value="800px">800px</SelectItem>
                        <SelectItem value="1000px">1000px</SelectItem>
                        <SelectItem value="1200px">1200px</SelectItem>
                        <SelectItem value="1400px">1400px</SelectItem>
                        <SelectItem value="100%">Full Width</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Custom Layout Preview */}
                <div>
                  <Label className="text-base font-medium">Preview</Label>
                  <div className="mt-2 p-4 border rounded bg-muted/20">
                    <div 
                      className="flex gap-1" 
                      style={{ gap: `${customSettings.gridGap/4}px` }}
                    >
                      {customSettings.sectionWidths.map((width, index) => (
                        <div
                          key={index}
                          className="bg-primary/40 rounded h-12 flex items-center justify-center text-xs font-medium"
                          style={{ width: `${width}%` }}
                        >
                          {width.toFixed(0)}%
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <Button onClick={applyCustomLayout} className="w-full">
                  Apply Custom Layout
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </>
  );
}