import { useState, useCallback, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft,
  Save,
  Eye,
  Globe,
  Lock,
  Share2,
  Plus,
  Edit3,
  Trash2,
  GripVertical,
  Laptop,
  Tablet,
  Smartphone
} from "lucide-react";

// Import our EPK section components
import { HeroSection } from "@/components/epk-sections/hero-section";
import { ProfileStatsSection } from "@/components/epk-sections/profile-stats-section";
import { GigExperienceSection } from "@/components/epk-sections/gig-experience-section";
import { MyWorksSection } from "@/components/epk-sections/my-works-section";
import { MediaAssetsSection } from "@/components/epk-sections/media-assets-section";
import { ArtistCrewSection } from "@/components/epk-sections/artist-crew-section";
import { AffiliationsSection } from "@/components/epk-sections/affiliations-section";

import type { EPK } from "@shared/schema";

interface ThreePanelEPKEditorProps {
  epk: EPK;
}

interface EPKSection {
  id: string;
  type: string;
  name: string;
  icon: string;
  enabled: boolean;
  order: number;
  data: any;
}

interface PublishSettings {
  isPublished: boolean;
  isPublic: boolean;
  password?: string;
}

interface ShareData {
  url: string;
  qrCode: string;
  heroData: any;
}

// Draggable Section Item Component
interface DraggableSectionItemProps {
  section: EPKSection;
  index: number;
  onToggle: (sectionId: string) => void;
  onMove: (dragIndex: number, hoverIndex: number) => void;
}

function DraggableSectionItem({ section, index, onToggle, onMove }: DraggableSectionItemProps) {
  const [{ isDragging }, drag] = useDrag({
    type: 'section',
    item: { index },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: 'section',
    hover: (item: { index: number }) => {
      if (item.index !== index) {
        onMove(item.index, index);
        item.index = index;
      }
    },
  });

  return (
    <div ref={(node) => drag(drop(node))}>
      <Card className={`transition-all cursor-move ${
        section.enabled ? 'ring-1 ring-primary/20' : 'opacity-60'
      } ${isDragging ? 'opacity-50' : ''}`}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <GripVertical className="h-4 w-4 text-muted-foreground" />
            <span className="text-lg">{section.icon}</span>
            <div className="flex-1">
              <h4 className="font-medium">{section.name}</h4>
            </div>
            <Switch
              checked={section.enabled}
              onCheckedChange={() => onToggle(section.id)}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function ThreePanelEPKEditor({ epk }: ThreePanelEPKEditorProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [previewMode, setPreviewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [showPublishDialog, setShowPublishDialog] = useState(false);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [shareData, setShareData] = useState<ShareData | null>(null);
  
  // Initialize sections from EPK or defaults
  const [sections, setSections] = useState<EPKSection[]>(() => {
    const defaultSections = [
      { id: 'hero', type: 'hero', name: 'Hero Section', icon: '🎭', enabled: true, order: 0, data: {} },
      { id: 'profile-stats', type: 'profile-stats', name: 'Profile Stats', icon: '📊', enabled: true, order: 1, data: {} },
      { id: 'gig-experience', type: 'gig-experience', name: 'Gig Experience', icon: '🎪', enabled: false, order: 2, data: {} },
      { id: 'my-works', type: 'my-works', name: 'My Works', icon: '🎵', enabled: false, order: 3, data: {} },
      { id: 'media-assets', type: 'media-assets', name: 'Media Assets', icon: '📷', enabled: false, order: 4, data: {} },
      { id: 'artist-crew', type: 'artist-crew', name: 'Artist Crew', icon: '👥', enabled: false, order: 5, data: {} },
      { id: 'affiliations', type: 'affiliations', name: 'Affiliations', icon: '🏢', enabled: false, order: 6, data: {} },
    ];
    
    // Try to extract from existing EPK sections
    if (epk.sections && epk.sections.length > 0) {
      return defaultSections.map(section => {
        const existingSection = epk.sections.find(s => s.type === section.type);
        return {
          ...section,
          enabled: !!existingSection,
          data: existingSection?.data || {}
        };
      });
    }
    
    return defaultSections;
  });

  const [publishSettings, setPublishSettings] = useState<PublishSettings>({
    isPublished: epk.isPublished || false,
    isPublic: true, // Default to public since password field doesn't exist in EPK type yet
    password: ''
  });

  const [theme, setTheme] = useState({
    primaryColor: epk.theme?.primaryColor || '#8b5cf6',
    fontFamily: epk.theme?.fontFamily || 'inter',
    fontSize: epk.theme?.fontSize || 16,
    borderRadius: epk.theme?.borderRadius || 8,
    spacing: epk.theme?.spacing || 'normal',
    backgroundColor: '#ffffff' // Add backgroundColor as a custom field
  });

  // Auto-save mutation
  const autoSaveMutation = useMutation({
    mutationFn: async (updates: Partial<EPK>) => {
      const response = await apiRequest(`/api/epks/${epk.id}`, "PUT", updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/epks', epk.id] });
    },
    onError: (error: any) => {
      console.error('Auto-save failed:', error);
    }
  });

  // Auto-save effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const enabledSections = sections.filter(s => s.enabled);
      const epkSections = enabledSections.map(section => ({
        id: section.id,
        type: section.type,
        order: section.order,
        data: section.data
      }));

      autoSaveMutation.mutate({
        sections: epkSections,
        theme,
        ...publishSettings
      });
    }, 1000);

    return () => clearTimeout(timeoutId);
  }, [sections, theme, publishSettings]);

  const publishMutation = useMutation({
    mutationFn: async (settings: PublishSettings) => {
      const response = await apiRequest(`/api/epks/${epk.id}/publish`, "POST", settings);
      return response.json();
    },
    onSuccess: (data) => {
      setPublishSettings(prev => ({ ...prev, isPublished: true }));
      queryClient.invalidateQueries({ queryKey: ['/api/epks', epk.id] });
      toast({
        title: "EPK Published",
        description: "Your EPK is now live and accessible via your public URL.",
      });
      setShowPublishDialog(false);
    },
    onError: (error: any) => {
      toast({
        title: "Publish Failed",
        description: error.message || "Failed to publish EPK. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleSectionToggle = (sectionId: string) => {
    setSections(prev => prev.map(section => 
      section.id === sectionId 
        ? { ...section, enabled: !section.enabled }
        : section
    ));
  };

  const handleSectionUpdate = (sectionId: string, data: any) => {
    setSections(prev => prev.map(section =>
      section.id === sectionId
        ? { ...section, data }
        : section
    ));
  };

  const handleSectionReorder = (dragIndex: number, hoverIndex: number) => {
    setSections(prev => {
      const newSections = [...prev];
      const draggedSection = newSections[dragIndex];
      newSections.splice(dragIndex, 1);
      newSections.splice(hoverIndex, 0, draggedSection);
      
      return newSections.map((section, index) => ({
        ...section,
        order: index
      }));
    });
  };

  const handlePublish = () => {
    publishMutation.mutate(publishSettings);
  };

  const generateShareData = async () => {
    const heroSection = sections.find(s => s.id === 'hero');
    const publicUrl = `${window.location.origin}/epk/${epk.slug}`;
    
    // Generate QR code (you'll need to implement QR generation)
    const qrCode = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(publicUrl)}`;
    
    setShareData({
      url: publicUrl,
      qrCode,
      heroData: heroSection?.data || {}
    });
    setShowShareDialog(true);
  };

  const renderComponent = (section: EPKSection, isEditing: boolean = false) => {
    const commonProps = {
      data: section.data,
      isEditing,
      onUpdate: (data: any) => handleSectionUpdate(section.id, data)
    };

    switch (section.type) {
      case 'hero':
        return <HeroSection {...commonProps} />;
      case 'profile-stats':
        return <ProfileStatsSection {...commonProps} />;
      case 'gig-experience':
        return <GigExperienceSection {...commonProps} />;
      case 'my-works':
        return <MyWorksSection {...commonProps} />;
      case 'media-assets':
        return <MediaAssetsSection {...commonProps} />;
      case 'artist-crew':
        return <ArtistCrewSection {...commonProps} />;
      case 'affiliations':
        return <AffiliationsSection {...commonProps} />;
      default:
        return null;
    }
  };

  const getPreviewStyle = () => {
    switch (previewMode) {
      case 'tablet':
        return { maxWidth: '768px' };
      case 'mobile':
        return { maxWidth: '375px' };
      default:
        return { maxWidth: '1200px' };
    }
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation('/dashboard')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-lg font-semibold">{epk.artistName}</h1>
              <p className="text-sm text-muted-foreground">EPK Editor</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Preview Mode Selector */}
            <div className="hidden md:flex items-center gap-1 bg-muted rounded-lg p-1">
              <Button
                variant={previewMode === 'desktop' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setPreviewMode('desktop')}
              >
                <Laptop className="h-4 w-4" />
              </Button>
              <Button
                variant={previewMode === 'tablet' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setPreviewMode('tablet')}
              >
                <Tablet className="h-4 w-4" />
              </Button>
              <Button
                variant={previewMode === 'mobile' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setPreviewMode('mobile')}
              >
                <Smartphone className="h-4 w-4" />
              </Button>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => window.open(`/epk/${epk.slug}`, '_blank')}
              disabled={!publishSettings.isPublished}
            >
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={generateShareData}
              disabled={!publishSettings.isPublished}
            >
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>

            <Button
              size="sm"
              onClick={() => setShowPublishDialog(true)}
              className={publishSettings.isPublished ? "bg-green-600 hover:bg-green-700" : ""}
            >
              {publishSettings.isPublished ? (
                <>
                  <Globe className="h-4 w-4 mr-2" />
                  Published
                </>
              ) : (
                <>
                  <Globe className="h-4 w-4 mr-2" />
                  Publish
                </>
              )}
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Sections */}
        <aside className="w-80 bg-background border-r border-border flex flex-col">
          <div className="p-4 border-b border-border">
            <h2 className="text-lg font-semibold">Sections</h2>
            <p className="text-sm text-muted-foreground">Manage your EPK sections</p>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-4 space-y-2">
              {sections.map((section, index) => (
                <DraggableSectionItem
                  key={section.id}
                  section={section}
                  index={index}
                  onToggle={handleSectionToggle}
                  onMove={handleSectionReorder}
                />
              ))}
            </div>
          </ScrollArea>
        </aside>

        {/* Center - Preview */}
        <main className="flex-1 overflow-hidden bg-muted/30">
          <ScrollArea className="h-full">
            <div className="p-6 flex justify-center">
              <div style={getPreviewStyle()} className="w-full">
                <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                  {sections
                    .filter(section => section.enabled)
                    .sort((a, b) => a.order - b.order)
                    .map(section => (
                      <div key={section.id} className="relative group">
                        {renderComponent(section)}
                        <Button
                          size="sm"
                          variant="outline"
                          className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 backdrop-blur"
                          onClick={() => setEditingSection(section.id)}
                        >
                          <Edit3 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </ScrollArea>
        </main>

        {/* Right Sidebar - Theme */}
        <aside className="w-80 bg-background border-l border-border flex flex-col">
          <div className="p-4 border-b border-border">
            <h2 className="text-lg font-semibold">Theme</h2>
            <p className="text-sm text-muted-foreground">Customize appearance</p>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-4 space-y-6">
              <div>
                <Label>Primary Color</Label>
                <Input
                  type="color"
                  value={theme.primaryColor}
                  onChange={(e) => setTheme(prev => ({ ...prev, primaryColor: e.target.value }))}
                />
              </div>

              <div>
                <Label>Font Family</Label>
                <select
                  value={theme.fontFamily}
                  onChange={(e) => setTheme(prev => ({ ...prev, fontFamily: e.target.value }))}
                  className="w-full p-2 border rounded"
                >
                  <option value="inter">Inter</option>
                  <option value="playfair">Playfair Display</option>
                  <option value="roboto">Roboto</option>
                  <option value="poppins">Poppins</option>
                  <option value="montserrat">Montserrat</option>
                </select>
              </div>

              <div>
                <Label>Font Size: {theme.fontSize}px</Label>
                <input
                  type="range"
                  min="12"
                  max="24"
                  value={theme.fontSize}
                  onChange={(e) => setTheme(prev => ({ ...prev, fontSize: parseInt(e.target.value) }))}
                  className="w-full"
                />
              </div>

              <div>
                <Label>Border Radius: {theme.borderRadius}px</Label>
                <input
                  type="range"
                  min="0"
                  max="20"
                  value={theme.borderRadius}
                  onChange={(e) => setTheme(prev => ({ ...prev, borderRadius: parseInt(e.target.value) }))}
                  className="w-full"
                />
              </div>

              <div>
                <Label>Background Color</Label>
                <Input
                  type="color"
                  value={theme.backgroundColor}
                  onChange={(e) => setTheme(prev => ({ ...prev, backgroundColor: e.target.value }))}
                />
              </div>

              <div>
                <Label>Spacing</Label>
                <select
                  value={theme.spacing}
                  onChange={(e) => setTheme(prev => ({ ...prev, spacing: e.target.value }))}
                  className="w-full p-2 border rounded"
                >
                  <option value="compact">Compact</option>
                  <option value="normal">Normal</option>
                  <option value="relaxed">Relaxed</option>
                </select>
              </div>
            </div>
          </ScrollArea>
        </aside>
      </div>

      {/* Edit Section Modal */}
      <Dialog open={!!editingSection} onOpenChange={() => setEditingSection(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Edit {sections.find(s => s.id === editingSection)?.name}
            </DialogTitle>
          </DialogHeader>
          {editingSection && (
            <div className="mt-4">
              {renderComponent(sections.find(s => s.id === editingSection)!, true)}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Publish Dialog */}
      <Dialog open={showPublishDialog} onOpenChange={setShowPublishDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Publish EPK</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label>Make Public</Label>
              <Switch
                checked={publishSettings.isPublic}
                onCheckedChange={(checked) => setPublishSettings(prev => ({ ...prev, isPublic: checked }))}
              />
            </div>
            
            {!publishSettings.isPublic && (
              <div>
                <Label>Password</Label>
                <Input
                  type="password"
                  value={publishSettings.password}
                  onChange={(e) => setPublishSettings(prev => ({ ...prev, password: e.target.value }))}
                  placeholder="Enter password for private access"
                />
              </div>
            )}

            <div className="flex gap-2">
              <Button onClick={handlePublish} disabled={publishMutation.isPending}>
                {publishMutation.isPending ? 'Publishing...' : 'Publish EPK'}
              </Button>
              <Button variant="outline" onClick={() => setShowPublishDialog(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Share Dialog */}
      <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Your EPK</DialogTitle>
          </DialogHeader>
          {shareData && (
            <div className="space-y-4">
              <div className="text-center">
                <img src={shareData.qrCode} alt="QR Code" className="mx-auto mb-4" />
                <p className="text-sm text-muted-foreground mb-2">Scan QR code or copy link below</p>
                <div className="flex gap-2">
                  <Input value={shareData.url} readOnly />
                  <Button
                    variant="outline"
                    onClick={() => navigator.clipboard.writeText(shareData.url)}
                  >
                    Copy
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      </div>
    </DndProvider>
  );
}