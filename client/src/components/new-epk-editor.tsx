import { useState, useCallback } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "@/hooks/use-theme";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft,
  Save,
  Eye,
  Globe,
  Settings,
  Laptop,
  Tablet,
  Smartphone,
  Menu
} from "lucide-react";

// Import our new EPK section components
import { HeroSection } from "@/components/epk-sections/hero-section";
import { ProfileStatsSection } from "@/components/epk-sections/profile-stats-section";
import { GigExperienceSection } from "@/components/epk-sections/gig-experience-section";
import { MyWorksSection } from "@/components/epk-sections/my-works-section";
import { MediaAssetsSection } from "@/components/epk-sections/media-assets-section";
import { ArtistCrewSection } from "@/components/epk-sections/artist-crew-section";
import { AffiliationsSection } from "@/components/epk-sections/affiliations-section";

import type { EPK } from "@shared/schema";

interface NewEPKEditorProps {
  epk: EPK;
}

interface EPKComponentData {
  hero?: any;
  profileStats?: any;
  gigExperience?: any;
  myWorks?: any;
  mediaAssets?: any;
  artistCrew?: any;
  affiliations?: any;
}

export function NewEPKEditor({ epk }: NewEPKEditorProps) {
  const [, setLocation] = useLocation();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  
  const [previewMode, setPreviewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [activeTab, setActiveTab] = useState('editor');
  const [selectedComponent, setSelectedComponent] = useState<string | null>('hero');
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  
  // Initialize component data from EPK or defaults
  const [componentData, setComponentData] = useState<EPKComponentData>(() => {
    // Try to extract data from existing EPK sections or use defaults
    const existingData = epk.sections?.reduce((acc, section) => {
      if (section.type === 'hero') acc.hero = section.data;
      // Add other mappings as needed
      return acc;
    }, {} as EPKComponentData) || {};
    
    return {
      hero: existingData.hero || {},
      profileStats: existingData.profileStats || {},
      gigExperience: existingData.gigExperience || {},
      myWorks: existingData.myWorks || {},
      mediaAssets: existingData.mediaAssets || {},
      artistCrew: existingData.artistCrew || {},
      affiliations: existingData.affiliations || {},
    };
  });

  const updateEPKMutation = useMutation({
    mutationFn: async (updates: Partial<EPK>) => {
      const response = await apiRequest(`/api/epks/${epk.id}`, "PUT", updates);
      return response.json();
    },
    onSuccess: (updatedEPK: EPK) => {
      queryClient.invalidateQueries({ queryKey: ['/api/epks', epk.id] });
      queryClient.invalidateQueries({ queryKey: ['/api/epks'] });
      if (updatedEPK.isPublished && updatedEPK.slug) {
        queryClient.invalidateQueries({ queryKey: ['/api/epks/slug', updatedEPK.slug] });
      }
      toast({
        title: "EPK Saved",
        description: "Your changes have been saved successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Save Failed",
        description: error.message || "Failed to save changes. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleSave = useCallback(() => {
    // Convert component data back to EPK sections format
    const newSections = [
      {
        id: 'hero',
        type: 'hero',
        order: 0,
        data: componentData.hero || {}
      },
      {
        id: 'profile-stats',
        type: 'profile-stats',
        order: 1,
        data: componentData.profileStats || {}
      },
      {
        id: 'gig-experience',
        type: 'gig-experience',
        order: 2,
        data: componentData.gigExperience || {}
      },
      {
        id: 'my-works',
        type: 'my-works',
        order: 3,
        data: componentData.myWorks || {}
      },
      {
        id: 'media-assets',
        type: 'media-assets',
        order: 4,
        data: componentData.mediaAssets || {}
      },
      {
        id: 'artist-crew',
        type: 'artist-crew',
        order: 5,
        data: componentData.artistCrew || {}
      },
      {
        id: 'affiliations',
        type: 'affiliations',
        order: 6,
        data: componentData.affiliations || {}
      }
    ];

    updateEPKMutation.mutate({
      sections: newSections,
      theme: epk.theme,
      artistName: epk.artistName,
    });
  }, [componentData, epk, updateEPKMutation]);

  const handleComponentUpdate = (component: keyof EPKComponentData, data: any) => {
    setComponentData(prev => ({
      ...prev,
      [component]: data
    }));
  };

  const getPreviewStyle = () => {
    switch (previewMode) {
      case 'tablet':
        return { maxWidth: '768px', width: '100%' };
      case 'mobile':
        return { maxWidth: '375px', width: '100%' };
      default:
        return { width: '100%' };
    }
  };

  const componentList = [
    { id: 'hero', name: 'Hero Section', icon: '🎭' },
    { id: 'profileStats', name: 'Profile Stats', icon: '📊' },
    { id: 'gigExperience', name: 'Gig Experience', icon: '🎪' },
    { id: 'myWorks', name: 'My Works', icon: '🎵' },
    { id: 'mediaAssets', name: 'Media Assets', icon: '📷' },
    { id: 'artistCrew', name: 'Artist Crew', icon: '👥' },
    { id: 'affiliations', name: 'Affiliations', icon: '🏢' },
  ];

  const renderComponent = (componentId: string, isEditing: boolean = false) => {
    const commonProps = {
      isEditing,
      onUpdate: (data: any) => handleComponentUpdate(componentId as keyof EPKComponentData, data)
    };

    switch (componentId) {
      case 'hero':
        return <HeroSection data={componentData.hero || {}} {...commonProps} />;
      case 'profileStats':
        return <ProfileStatsSection 
          data={componentData.profileStats || {}} 
          {...commonProps}
          onLike={() => {
            const current = componentData.profileStats?.likes || 0;
            handleComponentUpdate('profileStats', { 
              ...componentData.profileStats, 
              likes: current + 1 
            });
          }}
          onShare={() => {
            const current = componentData.profileStats?.sends || 0;
            handleComponentUpdate('profileStats', { 
              ...componentData.profileStats, 
              sends: current + 1 
            });
          }}
        />;
      case 'gigExperience':
        return <GigExperienceSection data={componentData.gigExperience || {}} {...commonProps} />;
      case 'myWorks':
        return <MyWorksSection data={componentData.myWorks || {}} {...commonProps} />;
      case 'mediaAssets':
        return <MediaAssetsSection data={componentData.mediaAssets || {}} {...commonProps} />;
      case 'artistCrew':
        return <ArtistCrewSection data={componentData.artistCrew || {}} {...commonProps} />;
      case 'affiliations':
        return <AffiliationsSection data={componentData.affiliations || {}} {...commonProps} />;
      default:
        return null;
    }
  };

  return (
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
            <div className="hidden md:block">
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
              disabled={!epk.isPublished}
            >
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>

            <Button
              size="sm"
              onClick={handleSave}
              disabled={updateEPKMutation.isPending}
            >
              <Save className="h-4 w-4 mr-2" />
              {updateEPKMutation.isPending ? 'Saving...' : 'Save'}
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setShowMobileMenu(!showMobileMenu)}
            >
              <Menu className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className={`
          ${showMobileMenu ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0 transition-transform duration-200 ease-in-out
          fixed md:static inset-y-0 left-0 z-50 w-80 bg-background border-r border-border
          md:flex flex-col
        `}>
          <div className="p-4 border-b border-border">
            <h2 className="text-lg font-semibold">EPK Components</h2>
            <p className="text-sm text-muted-foreground">Customize each section</p>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-4 space-y-2">
              {componentList.map((component) => (
                <Button
                  key={component.id}
                  variant={selectedComponent === component.id ? "default" : "ghost"}
                  className="w-full justify-start"
                  onClick={() => {
                    setSelectedComponent(component.id);
                    setActiveTab('editor');
                    setShowMobileMenu(false);
                  }}
                >
                  <span className="mr-3">{component.icon}</span>
                  {component.name}
                </Button>
              ))}
            </div>
          </ScrollArea>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
            <div className="border-b border-border px-4">
              <TabsList className="h-12">
                <TabsTrigger value="editor">Editor</TabsTrigger>
                <TabsTrigger value="preview">Preview</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="editor" className="flex-1 overflow-hidden">
              <ScrollArea className="h-full">
                <div className="p-6">
                  {selectedComponent && renderComponent(selectedComponent, true)}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="preview" className="flex-1 overflow-hidden">
              <ScrollArea className="h-full">
                <div className="p-4 flex justify-center">
                  <div style={getPreviewStyle()} className="mx-auto">
                    <div className="space-y-0 bg-white rounded-lg shadow-sm overflow-hidden">
                      {componentList.map((component) => (
                        <div key={component.id}>
                          {renderComponent(component.id, false)}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </main>
      </div>

      {/* Mobile overlay */}
      {showMobileMenu && (
        <div 
          className="md:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setShowMobileMenu(false)}
        />
      )}
    </div>
  );
}