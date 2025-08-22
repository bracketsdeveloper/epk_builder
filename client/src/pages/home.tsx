import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ArtistTypeSelection } from "@/components/artist-type-selection";
import { useTheme } from "@/hooks/use-theme";
import { Moon, Sun, Laptop, User, BarChart3, Menu } from "lucide-react";
import { ARTIST_TYPES } from "@/lib/artist-types";
import type { EPK } from "@shared/schema";

export default function Home() {
  const [, setLocation] = useLocation();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [selectedArtistType, setSelectedArtistType] = useState<string | null>(null);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  // Mock user ID - in a real app this would come from authentication
  const userId = "demo-user";

  const { data: userEPKs, isLoading: epksLoading } = useQuery({
    queryKey: ["/api/epks", { userId }],
    queryFn: async () => {
      const response = await fetch(`/api/epks?userId=${userId}`);
      if (!response.ok) throw new Error('Failed to fetch EPKs');
      return response.json() as Promise<EPK[]>;
    },
  });

  const createEPKMutation = useMutation({
    mutationFn: async (artistType: string) => {
      const artistConfig = ARTIST_TYPES[artistType as keyof typeof ARTIST_TYPES];
      
      // Generate unique slug
      const baseSlug = `${userId}-${artistType}`;
      let slug = baseSlug;
      let counter = 1;
      
      while (true) {
        const checkResponse = await apiRequest("/api/epks/check-slug", "POST", { slug });
        const { available } = await checkResponse.json();
        if (available) break;
        slug = `${baseSlug}-${counter}`;
        counter++;
      }

      const defaultSections = artistConfig.sections.map((sectionType, index) => ({
        id: `section-${index}`,
        type: sectionType,
        order: index,
        data: {
          title: sectionType.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()),
          content: '',
          images: [],
          backgroundColor: '',
          textColor: '',
          layout: 'default',
          customData: {}
        }
      }));

      const epkData = {
        userId,
        artistName: "Your Artist Name",
        artistType,
        slug,
        theme: {
          name: "modern",
          primaryColor: "#6366F1",
          headingFont: "playfair",
          bodyFont: "inter",
          spacing: "normal",
          borderRadius: 8,
        },
        sections: defaultSections,
        isPublished: false,
        seoEnabled: true,
        analyticsEnabled: true,
      };

      const response = await apiRequest("/api/epks", "POST", epkData);
      return response.json();
    },
    onSuccess: (epk: EPK) => {
      queryClient.invalidateQueries({ queryKey: ["/api/epks"] });
      toast({
        title: "EPK Created",
        description: "Your new EPK has been created successfully!",
      });
      setLocation(`/builder/${epk.id}`);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create EPK. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleContinue = () => {
    if (selectedArtistType) {
      createEPKMutation.mutate(selectedArtistType);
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

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation Header */}
      <nav className="bg-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <span className="text-2xl font-bold text-primary">EPK Builder</span>
              <div className="hidden md:block ml-10">
                <div className="flex items-baseline space-x-4">
                  <a href="#" className="text-foreground hover:text-primary px-3 py-2 text-sm font-medium transition-colors">
                    Dashboard
                  </a>
                  <a href="#" className="text-muted-foreground hover:text-primary px-3 py-2 text-sm font-medium transition-colors">
                    Builder
                  </a>
                  <a href="#" className="text-muted-foreground hover:text-primary px-3 py-2 text-sm font-medium transition-colors">
                    Analytics
                  </a>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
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
                <span className="text-foreground text-sm">Demo User</span>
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
        
        {showMobileMenu && (
          <div className="md:hidden border-t border-border">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <a href="#" className="block px-3 py-2 text-base font-medium text-foreground hover:text-primary">
                Dashboard
              </a>
              <a href="#" className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-primary">
                Builder
              </a>
              <a href="#" className="block px-3 py-2 text-base font-medium text-muted-foreground hover:text-primary">
                Analytics
              </a>
            </div>
          </div>
        )}
      </nav>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Existing EPKs Section */}
        {userEPKs && userEPKs.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-foreground mb-6">Your EPKs</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {userEPKs.map((epk) => (
                <Card key={epk.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setLocation(`/builder/${epk.id}`)}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-foreground">{epk.artistName}</h3>
                      <div className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium ${
                        epk.isPublished 
                          ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                          : 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
                      }`}>
                        {epk.isPublished ? 'Published' : 'Draft'}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">
                      {ARTIST_TYPES[epk.artistType as keyof typeof ARTIST_TYPES]?.name || epk.artistType}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        Updated {epk.updatedAt ? new Date(epk.updatedAt).toLocaleDateString() : 'N/A'}
                      </span>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm" onClick={(e) => {
                          e.stopPropagation();
                          setLocation(`/builder/${epk.id}`);
                        }}>
                          Edit
                        </Button>
                        {epk.isPublished && (
                          <Button variant="outline" size="sm" onClick={(e) => {
                            e.stopPropagation();
                            setLocation(`/epk/${epk.slug}`);
                          }}>
                            View
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Artist Type Selection */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold font-serif text-foreground mb-4">
            What Type of Artist Are You?
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Choose your artist category to get started with a customized EPK template designed specifically for your field.
          </p>
        </div>

        <ArtistTypeSelection 
          selectedType={selectedArtistType}
          onTypeSelect={setSelectedArtistType}
        />

        <div className="text-center mt-12">
          <Button 
            onClick={handleContinue}
            disabled={!selectedArtistType || createEPKMutation.isPending}
            size="lg"
            className="px-8 py-3"
          >
            {createEPKMutation.isPending ? (
              <>
                <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2" />
                Creating EPK...
              </>
            ) : (
              <>
                Continue to Builder
                <svg className="ml-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </>
            )}
          </Button>
        </div>
      </main>
    </div>
  );
}
