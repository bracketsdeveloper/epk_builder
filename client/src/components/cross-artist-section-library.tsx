import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Search, 
  Plus, 
  Filter, 
  Music, 
  Palette, 
  Camera, 
  Utensils,
  Gamepad2,
  Heart,
  GraduationCap,
  Hammer,
  Stethoscope,
  Briefcase,
  TheaterIcon as Theater,
  Users,
  Languages,
  Trophy,
  Instagram
} from "lucide-react";
import { ARTIST_TYPES } from "@/lib/artist-types";
import type { EPK, EPKSection } from "@shared/schema";

interface CrossArtistSectionLibraryProps {
  currentArtistType: string;
  onAddSection: (sectionType: string, fromArtistType: string) => void;
  existingSections: EPKSection[];
  mode?: 'section' | 'component';
}

const ARTIST_ICONS: Record<string, any> = {
  'musical-arts': Music,
  'fine-arts': Palette,
  'lensography': Camera,
  'culinary-arts': Utensils,
  'gaming': Gamepad2,
  'health-fitness': Heart,
  'education': GraduationCap,
  'home-improvement': Hammer,
  'medicine': Stethoscope,
  'planning-management': Briefcase,
  'performance-arts': Theater,
  'care': Users,
  'linguistics': Languages,
  'athletics': Trophy,
  'fashion-arts': Users
};

const SECTION_DESCRIPTIONS: Record<string, string> = {
  'hero': 'Eye-catching header with name, tagline, and hero image',
  'about': 'Personal or professional biography and background',
  'music-player': 'Embedded music tracks and audio samples',
  'discography': 'Album and release showcase with covers',
  'videos': 'Video gallery and showreel content',
  'portfolio': 'Visual work gallery and project showcase',
  'live-shows': 'Upcoming and past performance listings',
  'press-coverage': 'Media mentions and press coverage',
  'media-kit': 'Press photos and downloadable assets',
  'contact': 'Contact information and inquiry form',
  'instagram': 'Instagram feed integration and social presence',
  'custom-section': 'Build your own section with custom components',
  'exhibitions': 'Art shows and gallery exhibitions',
  'collections': 'Curated collections and series',
  'press': 'Press releases and media coverage',
  'performances': 'Theater and stage performance history',
  'reviews': 'Critic reviews and testimonials',
  'resume': 'Professional experience and credits',
  'showreel': 'Video compilation of best work',
  'services': 'Service offerings and packages',
  'clients': 'Client testimonials and case studies',
  'equipment': 'Professional equipment and technical specs',
  'pricing': 'Service pricing and package details',
  'menu': 'Culinary creations and signature dishes',
  'experience': 'Professional experience and background',
  'awards': 'Recognition and achievements',
  'lookbook': 'Fashion collections and style gallery',
  'runway': 'Fashion show and runway presentations',
  'stockists': 'Where to find and purchase work',
  'publications': 'Published works and research papers',
  'research': 'Academic research and projects',
  'speaking': 'Speaking engagements and presentations',
  'courses': 'Educational courses and workshops',
  'achievements': 'Athletic accomplishments and records',
  'stats': 'Performance statistics and metrics',
  'training': 'Training regimen and methodology',
  'sponsors': 'Sponsorships and partnerships',
  'testimonials': 'Client and customer testimonials',
  'certifications': 'Professional certifications and credentials',
  'programs': 'Training programs and offerings',
  'curriculum': 'Educational curriculum and courses',
  'projects': 'Completed projects and case studies',
  'gallery': 'Project gallery and before/after shots',
  'qualifications': 'Professional qualifications and training',
  'approach': 'Methodology and professional approach',
  'specialties': 'Areas of expertise and specialization',
  'education': 'Educational background and training',
  'games': 'Gaming achievements and portfolio',
  'streaming': 'Live streaming and content creation',
  'tournaments': 'Tournament participation and results',
  'methodology': 'Work approach and methodologies'
};

export function CrossArtistSectionLibrary({ 
  currentArtistType, 
  onAddSection, 
  existingSections,
  mode = 'section'
}: CrossArtistSectionLibraryProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedArtistType, setSelectedArtistType] = useState<string | null>(null);
  const [showLibrary, setShowLibrary] = useState(false);

  const existingSectionTypes = new Set(existingSections.map(s => s.type));

  const filteredArtistTypes = useMemo(() => {
    return Object.entries(ARTIST_TYPES).filter(([key]) => key !== currentArtistType);
  }, [currentArtistType]);

  const filteredSections = useMemo(() => {
    if (!selectedArtistType) return [];
    
    const artistConfig = ARTIST_TYPES[selectedArtistType as keyof typeof ARTIST_TYPES];
    if (!artistConfig) return [];

    return artistConfig.sections
      .filter(sectionType => {
        if (existingSectionTypes.has(sectionType)) return false;
        
        const matchesSearch = searchTerm === '' || 
          sectionType.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (SECTION_DESCRIPTIONS[sectionType] || '').toLowerCase().includes(searchTerm.toLowerCase());
        
        return matchesSearch;
      })
      .map(sectionType => ({
        type: sectionType,
        description: SECTION_DESCRIPTIONS[sectionType] || 'Professional section component',
        isNew: !ARTIST_TYPES[currentArtistType as keyof typeof ARTIST_TYPES]?.sections.includes(sectionType as any)
      }));
  }, [selectedArtistType, searchTerm, existingSectionTypes, currentArtistType]);

  const handleAddSection = (sectionType: string) => {
    if (selectedArtistType) {
      onAddSection(sectionType, selectedArtistType);
      setShowLibrary(false);
    }
  };

  return (
    <>
      <Button 
        variant="outline" 
        onClick={() => setShowLibrary(true)}
        className="w-full"
      >
        <Plus className="h-4 w-4 mr-2" />
        Browse All Section Types
      </Button>

      <Dialog open={showLibrary} onOpenChange={setShowLibrary}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Cross-Artist Section Library</DialogTitle>
            <p className="text-sm text-muted-foreground">
              Discover sections from different artist types to enhance your EPK
            </p>
          </DialogHeader>

          <div className="flex-1 overflow-hidden">
            <Tabs value={selectedArtistType || ''} onValueChange={setSelectedArtistType} className="h-full flex flex-col">
              <div className="flex items-center gap-4 mb-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search sections..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Badge variant="outline">
                  {filteredSections.length} available
                </Badge>
              </div>

              <div className="flex gap-4 h-full min-h-0">
                {/* Artist Type Selector */}
                <div className="w-64 shrink-0">
                  <ScrollArea className="h-full">
                    <TabsList className="flex flex-col h-auto w-full bg-transparent p-0 space-y-2">
                      {filteredArtistTypes.map(([key, config]) => {
                        const IconComponent = ARTIST_ICONS[key] || Users;
                        const availableSections = config.sections.filter(s => !existingSectionTypes.has(s)).length;
                        
                        return (
                          <TabsTrigger
                            key={key}
                            value={key}
                            className="w-full justify-start p-3 h-auto data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
                          >
                            <div className="flex items-center gap-3 w-full">
                              <IconComponent className="h-5 w-5 shrink-0" />
                              <div className="text-left min-w-0">
                                <div className="font-medium truncate">{config.name}</div>
                                <div className="text-xs opacity-70">
                                  {availableSections} sections
                                </div>
                              </div>
                            </div>
                          </TabsTrigger>
                        );
                      })}
                    </TabsList>
                  </ScrollArea>
                </div>

                {/* Sections Grid */}
                <div className="flex-1 min-w-0">
                  {selectedArtistType ? (
                    <TabsContent value={selectedArtistType} className="h-full mt-0">
                      <ScrollArea className="h-full">
                        {filteredSections.length > 0 ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pr-4">
                            {filteredSections.map((section) => (
                              <Card key={section.type} className="relative">
                                <CardHeader className="pb-3">
                                  <div className="flex items-start justify-between">
                                    <CardTitle className="text-base capitalize">
                                      {section.type.replace(/-/g, ' ')}
                                    </CardTitle>
                                    {section.isNew && (
                                      <Badge variant="secondary" className="text-xs">
                                        New
                                      </Badge>
                                    )}
                                  </div>
                                </CardHeader>
                                <CardContent className="pt-0">
                                  <p className="text-sm text-muted-foreground mb-4">
                                    {section.description}
                                  </p>
                                  <Button 
                                    size="sm" 
                                    onClick={() => handleAddSection(section.type)}
                                    className="w-full"
                                  >
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add Section
                                  </Button>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        ) : (
                          <div className="flex items-center justify-center h-64">
                            <div className="text-center">
                              <Filter className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                              <p className="text-muted-foreground">
                                {searchTerm 
                                  ? 'No sections match your search' 
                                  : 'All sections from this artist type are already added'
                                }
                              </p>
                            </div>
                          </div>
                        )}
                      </ScrollArea>
                    </TabsContent>
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center">
                        <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">
                          Select an artist type to browse available sections
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Tabs>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}