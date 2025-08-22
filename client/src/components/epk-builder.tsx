import { useState, useCallback } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "@/hooks/use-theme";
import { Button } from "@/components/ui/button";
import { SectionSidebar } from "@/components/section-sidebar";
import { CanvasArea } from "@/components/canvas-area";
import { ThemeSidebar } from "@/components/theme-sidebar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Moon, 
  Sun, 
  Laptop, 
  User, 
  Menu,
  Dock,
  Tablet,
  Smartphone,
  Eye,
  Globe,
  ArrowLeft,
  Save
} from "lucide-react";
import type { EPK, EPKSection } from "@shared/schema";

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

interface EPKBuilderProps {
  epk: EPK;
}

// Simple debounce implementation
function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function EPKBuilder({ epk }: EPKBuilderProps) {
  const [, setLocation] = useLocation();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  
  const [previewMode, setPreviewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [publishData, setPublishData] = useState({
    slug: epk.slug,
    seoEnabled: epk.seoEnabled,
    analyticsEnabled: epk.analyticsEnabled,
  });

  const updateEPKMutation = useMutation({
    mutationFn: async (updates: Partial<EPK>) => {
      const response = await apiRequest(`/api/epks/${epk.id}`, "PUT", updates);
      return response.json();
    },
    onSuccess: (updatedEPK: EPK) => {
      // Invalidate both individual EPK and list queries
      queryClient.invalidateQueries({ queryKey: ['/api/epks', epk.id] });
      queryClient.invalidateQueries({ queryKey: ['/api/epks'] });
      // Also invalidate the slug-based query if published
      if (updatedEPK.isPublished && updatedEPK.slug) {
        queryClient.invalidateQueries({ queryKey: ['/api/epks/slug', updatedEPK.slug] });
      }
    },
  });

  const publishMutation = useMutation({
    mutationFn: async () => {
      // First update the EPK with publish settings
      await updateEPKMutation.mutateAsync({
        slug: publishData.slug,
        seoEnabled: publishData.seoEnabled,
        analyticsEnabled: publishData.analyticsEnabled,
      });
      
      // Then publish it
      const response = await apiRequest(`/api/epks/${epk.id}/publish`, "POST");
      return response.json();
    },
    onSuccess: (publishedEPK: EPK) => {
      queryClient.invalidateQueries({ queryKey: ["/api/epks"] });
      setShowPublishModal(false);
      toast({
        title: "EPK Published!",
        description: `Your EPK is now live at ${window.location.origin}/epk/${publishedEPK.slug}`,
      });
    },
    onError: () => {
      toast({
        title: "Publish Failed",
        description: "Failed to publish your EPK. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSave = useCallback(() => {
    updateEPKMutation.mutate({
      sections: epk.sections,
      theme: epk.theme,
      artistName: epk.artistName,
    });
    
    toast({
      title: "EPK Saved",
      description: "Your changes have been saved automatically.",
    });
  }, [epk, updateEPKMutation, toast]);

  const handleSectionUpdate = useCallback((sections: EPKSection[]) => {
    updateEPKMutation.mutate({ sections });
  }, [updateEPKMutation]);

  // Debounce theme updates to prevent excessive API calls
  const debouncedThemeUpdate = useCallback(
    debounce((themeUpdates: Partial<EPK['theme']>) => {
      updateEPKMutation.mutate({ theme: themeUpdates });
    }, 500),
    [updateEPKMutation]
  );

  const handleThemeUpdate = useCallback((themeUpdates: Partial<EPK['theme']>) => {
    const newTheme = { ...epk.theme, ...themeUpdates };
    
    // Update the EPK object immediately for UI reactivity
    const updatedEPK = { ...epk, theme: newTheme };
    
    // Optimistically update the cache
    queryClient.setQueryData(['/api/epks', epk.id], updatedEPK);
    
    // Apply theme changes immediately to CSS custom properties
    const root = document.documentElement;
    
    // Apply layout settings if they exist
    if (themeUpdates.layout) {
      const canvas = document.querySelector('.epk-canvas');
      if (canvas) {
        // Apply layout styles dynamically
        const layout = themeUpdates.layout;
        
        // Set CSS custom properties for layout
        if (layout.containerMaxWidth) {
          root.style.setProperty('--container-max-width', layout.containerMaxWidth);
        }
        if (layout.gridGap) {
          root.style.setProperty('--grid-gap', `${layout.gridGap}px`);
        }
        
        // Set data attribute for layout preset
        if (layout.layoutPreset) {
          (canvas as HTMLElement).setAttribute('data-layout', layout.layoutPreset);
        }
      }
    }
    
    // Apply theme colors and styles
    if (newTheme.primaryColor) {
      root.style.setProperty('--epk-primary', newTheme.primaryColor);
      root.style.setProperty('--primary', newTheme.primaryColor);
    }
    if (newTheme.borderRadius !== undefined) {
      root.style.setProperty('--epk-border-radius', `${newTheme.borderRadius}px`);
    }
    if (newTheme.fontFamily) {
      root.style.setProperty('--epk-font-family', getFontFamily(newTheme.fontFamily));
    }
    if (newTheme.fontSize) {
      root.style.setProperty('--epk-font-size', `${newTheme.fontSize}px`);
    }
    if (newTheme.sectionPadding !== undefined) {
      root.style.setProperty('--epk-section-padding', `${newTheme.sectionPadding}px`);
    }
    if (newTheme.sectionMargin !== undefined) {
      root.style.setProperty('--epk-section-margin', `${newTheme.sectionMargin}px`);
    }
    
    // Debounced API call to prevent excessive requests
    debouncedThemeUpdate(newTheme);
  }, [epk.theme, debouncedThemeUpdate]);

  const handlePreview = () => {
    if (epk.isPublished) {
      window.open(`/epk/${epk.slug}`, '_blank');
    } else {
      toast({
        title: "Preview Unavailable",
        description: "Please publish your EPK first to preview it.",
        variant: "destructive",
      });
    }
  };

  const cycleTheme = () => {
    const themes = ['light', 'dark', 'system'] as const;
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  const getThemeIcon = () => {
    switch (theme) {
      case 'light': return <Sun className="h-4 w-4" />;
      case 'dark': return <Moon className="h-4 w-4" />;
      default: return <Laptop className="h-4 w-4" />;
    }
  };

  const getPreviewIcon = () => {
    switch (previewMode) {
      case 'desktop': return <Dock className="h-4 w-4" />;
      case 'tablet': return <Tablet className="h-4 w-4" />;
      case 'mobile': return <Smartphone className="h-4 w-4" />;
    }
  };

  return (
    <div className="epk-builder-container bg-background">
      {/* Navigation Header */}
      <nav className="bg-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation('/')}
                className="p-2"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-lg font-semibold text-foreground">{epk.artistName}'s EPK</h1>
                <div className="flex items-center space-x-2">
                  <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200">
                    <div className="w-2 h-2 bg-green-500 rounded-full mr-1" />
                    Auto-saving
                  </span>
                  {epk.isPublished && (
                    <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200">
                      Published
                    </span>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              {/* Preview Mode Toggle */}
              <div className="hidden md:flex bg-muted rounded-lg p-1">
                <Button
                  variant={previewMode === 'desktop' ? 'default' : 'ghost'}
                  size="sm"
                  className="px-3 py-1"
                  onClick={() => setPreviewMode('desktop')}
                >
                  <Dock className="h-4 w-4" />
                </Button>
                <Button
                  variant={previewMode === 'tablet' ? 'default' : 'ghost'}
                  size="sm"
                  className="px-3 py-1"
                  onClick={() => setPreviewMode('tablet')}
                >
                  <Tablet className="h-4 w-4" />
                </Button>
                <Button
                  variant={previewMode === 'mobile' ? 'default' : 'ghost'}
                  size="sm"
                  className="px-3 py-1"
                  onClick={() => setPreviewMode('mobile')}
                >
                  <Smartphone className="h-4 w-4" />
                </Button>
              </div>
              
              <Button variant="outline" size="sm" onClick={handleSave}>
                <Save className="h-4 w-4 mr-1" />
                Save
              </Button>
              
              <Button variant="outline" size="sm" onClick={handlePreview}>
                <Eye className="h-4 w-4 mr-1" />
                Preview
              </Button>
              
              <Button size="sm" onClick={() => setShowPublishModal(true)}>
                <Globe className="h-4 w-4 mr-1" />
                Publish
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={cycleTheme}
                className="p-2"
              >
                {getThemeIcon()}
              </Button>
              
              <div className="hidden sm:flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <User className="h-4 w-4 text-primary-foreground" />
                </div>
              </div>
              
              <Button
                variant="ghost"
                size="sm"
                className="md:hidden p-2"
                onClick={() => setShowMobileMenu(!showMobileMenu)}
              >
                <Menu className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Builder Interface */}
      <div className="flex h-[calc(100vh-4rem)]">
        {/* Left Sidebar - Sections */}
        <div className={`w-80 bg-card border-r border-border flex-shrink-0 ${showMobileMenu ? 'block' : 'hidden md:block'}`}>
          <SectionSidebar 
            epk={epk}
            onSectionUpdate={handleSectionUpdate}
          />
        </div>

        {/* Center Canvas */}
        <div className="flex-1 flex flex-col min-w-0">
          <CanvasArea 
            epk={epk}
            previewMode={previewMode}
            onSectionUpdate={handleSectionUpdate}
          />
        </div>

        {/* Right Sidebar - Theme Customization */}
        <div className={`w-80 bg-card border-l border-border flex-shrink-0 ${showMobileMenu ? 'hidden' : 'hidden lg:block'}`}>
          <ThemeSidebar 
            epk={epk}
            onThemeUpdate={handleThemeUpdate}
          />
        </div>
      </div>

      {/* Publish Modal */}
      <Dialog open={showPublishModal} onOpenChange={setShowPublishModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <Globe className="h-5 w-5 text-primary mr-2" />
              Publish Your EPK
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 pt-4">
            <p className="text-muted-foreground">
              Your EPK will be live and shareable worldwide
            </p>
            
            <div className="space-y-2">
              <Label htmlFor="slug">EPK URL</Label>
              <div className="flex">
                <span className="inline-flex items-center px-3 py-2 border border-r-0 border-input bg-muted text-muted-foreground text-sm rounded-l-md">
                  {window.location.origin}/epk/
                </span>
                <Input
                  id="slug"
                  value={publishData.slug}
                  onChange={(e) => setPublishData(prev => ({ ...prev, slug: e.target.value }))}
                  className="rounded-l-none"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox
                id="seo"
                checked={publishData.seoEnabled || false}
                onCheckedChange={(checked) => 
                  setPublishData(prev => ({ ...prev, seoEnabled: !!checked }))
                }
              />
              <Label htmlFor="seo" className="text-sm">Enable SEO optimization</Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox
                id="analytics"
                checked={publishData.analyticsEnabled || false}
                onCheckedChange={(checked) => 
                  setPublishData(prev => ({ ...prev, analyticsEnabled: !!checked }))
                }
              />
              <Label htmlFor="analytics" className="text-sm">Track analytics</Label>
            </div>
          </div>
          
          <div className="flex justify-end space-x-3 pt-6">
            <Button variant="outline" onClick={() => setShowPublishModal(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => publishMutation.mutate()}
              disabled={publishMutation.isPending}
            >
              {publishMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2" />
                  Publishing...
                </>
              ) : (
                <>
                  <Globe className="h-4 w-4 mr-2" />
                  Publish EPK
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
