import { useMemo } from "react";
import { useDrag } from "react-dnd";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ARTIST_TYPES } from "@/lib/artist-types";
import { CrossArtistSectionLibrary } from "@/components/cross-artist-section-library";
import { LayoutManager } from "@/components/layout-manager";
import type { EPK, EPKSection } from "@shared/schema";

interface SectionSidebarProps {
  epk: EPK;
  onSectionUpdate: (sections: EPKSection[]) => void;
}

export function SectionSidebar({ epk, onSectionUpdate }: SectionSidebarProps) {
  const artistConfig = ARTIST_TYPES[epk.artistType as keyof typeof ARTIST_TYPES];
  
  const availableSections = useMemo(() => {
    const usedSectionTypes = new Set(epk.sections.map(s => s.type));
    return artistConfig?.sections.filter(sectionType => !usedSectionTypes.has(sectionType)) || [];
  }, [epk.sections, artistConfig]);

  const addSectionFromLibrary = (sectionType: string, fromArtistType: string) => {
    const newSection: EPKSection = {
      id: `section_${Date.now()}`,
      type: sectionType,
      order: epk.sections.length,
      data: {
        title: sectionType.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        content: '',
        images: [],
        buttons: []
      }
    };

    const updatedSections = [...epk.sections, newSection];
    onSectionUpdate(updatedSections);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="p-6 border-b border-border">
        <h2 className="text-lg font-semibold text-foreground mb-2">EPK Sections</h2>
        <p className="text-sm text-muted-foreground">Drag and drop to customize</p>
      </div>
      
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {/* Current Sections */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              Current Sections
            </h3>
            
            {epk.sections
              .sort((a, b) => a.order - b.order)
              .map((section) => (
                <CurrentSectionCard 
                  key={section.id} 
                  section={section} 
                  epk={epk}
                  onSectionUpdate={onSectionUpdate}
                />
              ))}
          </div>

          {/* Available Sections */}
          {availableSections.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Available Sections
              </h3>
              
              {availableSections.map((sectionType) => (
                <AvailableSectionCard 
                  key={sectionType} 
                  sectionType={sectionType}
                  artistType={epk.artistType}
                />
              ))}
            </div>
          )}

          {/* Cross-Artist Section Library */}
          <Separator className="my-4" />
          
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              Explore More Sections
            </h3>
            <CrossArtistSectionLibrary
              currentArtistType={epk.artistType}
              onAddSection={addSectionFromLibrary}
              existingSections={epk.sections}
            />
          </div>

          {/* Layout Manager */}
          <Separator className="my-4" />
          
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              Layout Options
            </h3>
            <LayoutManager
              epk={epk}
              onLayoutChange={(theme) => {
                const updateEPK = async () => {
                  try {
                    const response = await fetch(`/api/epks/${epk.id}`, {
                      method: 'PUT',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ theme })
                    });
                    if (!response.ok) throw new Error('Failed to update layout');
                  } catch (error) {
                    console.error('Layout update failed:', error);
                  }
                };
                updateEPK();
              }}
            />
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}

interface CurrentSectionCardProps {
  section: EPKSection;
  epk: EPK;
  onSectionUpdate: (sections: EPKSection[]) => void;
}

function CurrentSectionCard({ section, epk, onSectionUpdate }: CurrentSectionCardProps) {
  const [{ isDragging }, drag] = useDrag({
    type: 'SECTION',
    item: { id: section.id, type: 'reorder' },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const sectionInfo = getSectionInfo(section.type);

  const handleRemove = () => {
    const newSections = epk.sections.filter(s => s.id !== section.id);
    onSectionUpdate(newSections);
  };

  return (
    <Card 
      ref={drag}
      className={`cursor-move border-primary/20 hover:border-primary transition-colors ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <i className={`fas ${sectionInfo.icon} text-primary`}></i>
            <div>
              <div className="font-medium text-foreground">{sectionInfo.title}</div>
              <div className="text-xs text-muted-foreground">Order: {section.order + 1}</div>
            </div>
          </div>
          <button
            onClick={handleRemove}
            className="text-muted-foreground hover:text-destructive transition-colors p-1"
          >
            <i className="fas fa-trash text-xs"></i>
          </button>
        </div>
      </CardContent>
    </Card>
  );
}

interface AvailableSectionCardProps {
  sectionType: string;
  artistType: string;
}

function AvailableSectionCard({ sectionType, artistType }: AvailableSectionCardProps) {
  const [{ isDragging }, drag] = useDrag({
    type: 'SECTION',
    item: { sectionType, artistType, type: 'add' },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const sectionInfo = getSectionInfo(sectionType);

  return (
    <Card 
      ref={drag}
      className={`cursor-move border-dashed border-muted-foreground/30 hover:border-primary transition-colors ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      <CardContent className="p-4">
        <div className="flex items-center space-x-3">
          <i className={`fas ${sectionInfo.icon} text-primary`}></i>
          <div>
            <div className="font-medium text-foreground">{sectionInfo.title}</div>
            <div className="text-xs text-muted-foreground">{sectionInfo.description}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function getSectionInfo(sectionType: string) {
  const sectionMappings: Record<string, { title: string; description: string; icon: string }> = {
    hero: { title: 'Hero Section', description: 'Main introduction', icon: 'fa-star' },
    about: { title: 'About', description: 'Artist biography', icon: 'fa-user' },
    portfolio: { title: 'Portfolio', description: 'Work showcase', icon: 'fa-images' },
    discography: { title: 'Discography', description: 'Albums & singles', icon: 'fa-compact-disc' },
    'live-shows': { title: 'Live Shows', description: 'Tour dates & venues', icon: 'fa-calendar-alt' },
    'press-coverage': { title: 'Press Coverage', description: 'Media mentions', icon: 'fa-newspaper' },
    'media-kit': { title: 'Media Kit', description: 'Press materials', icon: 'fa-folder' },
    contact: { title: 'Contact', description: 'Get in touch', icon: 'fa-envelope' },
    performances: { title: 'Performances', description: 'Live performances', icon: 'fa-theater-masks' },
    reviews: { title: 'Reviews', description: 'Critical reviews', icon: 'fa-star' },
    resume: { title: 'Resume', description: 'Professional experience', icon: 'fa-file-alt' },
    showreel: { title: 'Showreel', description: 'Video showcase', icon: 'fa-video' },
    exhibitions: { title: 'Exhibitions', description: 'Art exhibitions', icon: 'fa-museum' },
    collections: { title: 'Collections', description: 'Art collections', icon: 'fa-palette' },
    press: { title: 'Press', description: 'Media coverage', icon: 'fa-newspaper' },
    services: { title: 'Services', description: 'Professional services', icon: 'fa-concierge-bell' },
    clients: { title: 'Clients', description: 'Client testimonials', icon: 'fa-users' },
    equipment: { title: 'Equipment', description: 'Professional equipment', icon: 'fa-camera' },
    pricing: { title: 'Pricing', description: 'Service pricing', icon: 'fa-dollar-sign' },
    menu: { title: 'Menu', description: 'Culinary offerings', icon: 'fa-utensils' },
    experience: { title: 'Experience', description: 'Professional experience', icon: 'fa-briefcase' },
    awards: { title: 'Awards', description: 'Recognition & awards', icon: 'fa-trophy' },
    lookbook: { title: 'Lookbook', description: 'Fashion lookbook', icon: 'fa-eye' },
    runway: { title: 'Runway', description: 'Runway shows', icon: 'fa-walking' },
    stockists: { title: 'Stockists', description: 'Where to buy', icon: 'fa-store' },
    publications: { title: 'Publications', description: 'Published works', icon: 'fa-book' },
    research: { title: 'Research', description: 'Research work', icon: 'fa-search' },
    speaking: { title: 'Speaking', description: 'Speaking engagements', icon: 'fa-microphone' },
    education: { title: 'Education', description: 'Educational background', icon: 'fa-graduation-cap' },
    achievements: { title: 'Achievements', description: 'Career achievements', icon: 'fa-medal' },
    stats: { title: 'Statistics', description: 'Performance stats', icon: 'fa-chart-bar' },
    training: { title: 'Training', description: 'Training regimen', icon: 'fa-dumbbell' },
    sponsors: { title: 'Sponsors', description: 'Sponsor partnerships', icon: 'fa-handshake' },
    testimonials: { title: 'Testimonials', description: 'Client testimonials', icon: 'fa-quote-left' },
    certifications: { title: 'Certifications', description: 'Professional certifications', icon: 'fa-certificate' },
    programs: { title: 'Programs', description: 'Training programs', icon: 'fa-list' },
    curriculum: { title: 'Curriculum', description: 'Course curriculum', icon: 'fa-book-open' },
    courses: { title: 'Courses', description: 'Available courses', icon: 'fa-chalkboard-teacher' },
    projects: { title: 'Projects', description: 'Completed projects', icon: 'fa-hammer' },
    gallery: { title: 'Gallery', description: 'Project gallery', icon: 'fa-images' },
    qualifications: { title: 'Qualifications', description: 'Professional qualifications', icon: 'fa-scroll' },
    approach: { title: 'Approach', description: 'Care approach', icon: 'fa-heart' },
    specialties: { title: 'Specialties', description: 'Medical specialties', icon: 'fa-stethoscope' },
    games: { title: 'Games', description: 'Game portfolio', icon: 'fa-gamepad' },
    streaming: { title: 'Streaming', description: 'Live streaming', icon: 'fa-video' },
    tournaments: { title: 'Tournaments', description: 'Gaming tournaments', icon: 'fa-trophy' },
    methodology: { title: 'Methodology', description: 'Work methodology', icon: 'fa-cogs' },
    'music-player': { title: 'Music Player', description: 'Interactive music player', icon: 'fa-play-circle' },
    videos: { title: 'Videos', description: 'Video showcase', icon: 'fa-video' },
  };

  return sectionMappings[sectionType] || {
    title: sectionType.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()),
    description: 'Section content',
    icon: 'fa-square'
  };
}
