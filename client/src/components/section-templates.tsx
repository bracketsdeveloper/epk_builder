import { useState, useRef } from "react";
import { useDrag, useDrop } from "react-dnd";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ImageUpload } from "@/components/image-upload";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Edit, Copy, Trash2, GripVertical, Play, Pause, Volume2, Heart, Share2, Plus, Instagram, Layout } from "lucide-react";
import { InstagramSection } from "@/components/instagram-section";
import { CustomSectionBuilder } from "@/components/custom-section-builder";
import { CrossArtistSectionLibrary } from "@/components/cross-artist-section-library";
import type { EPK, EPKSection, MusicTrack, VideoItem } from "@shared/schema";

interface SectionTemplatesProps {
  section: EPKSection;
  epk: EPK;
  index: number;
  onEdit: (sectionId: string, updates: Partial<EPKSection['data']>) => void;
  onDelete: (sectionId: string) => void;
  onReorder: (dragIndex: number, hoverIndex: number) => void;
}

export function SectionTemplates({ 
  section, 
  epk, 
  index, 
  onEdit, 
  onDelete, 
  onReorder 
}: SectionTemplatesProps) {
  const [showEditModal, setShowEditModal] = useState(false);
  const [editData, setEditData] = useState(section.data);
  const ref = useRef<HTMLDivElement>(null);

  const [{ handlerId }, drop] = useDrop({
    accept: 'SECTION',
    collect(monitor) {
      return {
        handlerId: monitor.getHandlerId(),
      };
    },
    drop(item: any) {
      if (item.type === 'reorder') {
        const dragIndex = epk.sections.findIndex(s => s.id === item.id);
        const hoverIndex = index;
        
        if (dragIndex !== hoverIndex) {
          onReorder(dragIndex, hoverIndex);
        }
      }
    },
  });

  const [{ isDragging }, drag] = useDrag({
    type: 'SECTION',
    item: { id: section.id, type: 'reorder' },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  drag(drop(ref));

  const handleSave = () => {
    onEdit(section.id, editData);
    setShowEditModal(false);
  };

  const getDefaultDataForSectionType = (sectionType: string) => {
    const defaults: Record<string, any> = {
      'music-player': { tracks: [] },
      'videos': { videos: [] },
      'discography': { albums: [] },
      'live-shows': { shows: [] },
      'press-coverage': { articles: [] },
      'media-kit': { assets: [] },
      'portfolio': { items: [] },
      'contact': { social: {}, contact: {} },
      'instagram': { instagram: { username: '', isPublic: true } }
    };
    return defaults[sectionType] || { title: '', content: '' };
  };

  const handleDuplicate = () => {
    // This would create a copy of the section
    console.log('Duplicate section:', section.id);
  };

  const renderEditForm = () => {
    switch (section.type) {
      case 'hero':
        return <HeroEditForm editData={editData} setEditData={setEditData} epk={epk} />;
      case 'about':
        return <AboutEditForm editData={editData} setEditData={setEditData} epk={epk} />;
      case 'music-player':
        return <MusicPlayerEditForm editData={editData} setEditData={setEditData} epk={epk} />;
      case 'videos':
        return <VideoEditForm editData={editData} setEditData={setEditData} epk={epk} />;
      case 'portfolio':
        return <PortfolioEditForm editData={editData} setEditData={setEditData} epk={epk} />;
      case 'discography':
        return <DiscographyEditForm editData={editData} setEditData={setEditData} epk={epk} />;
      case 'live-shows':
        return <LiveShowsEditForm editData={editData} setEditData={setEditData} epk={epk} />;
      case 'press-coverage':
        return <PressCoverageEditForm editData={editData} setEditData={setEditData} epk={epk} />;
      case 'media-kit':
        return <MediaKitEditForm editData={editData} setEditData={setEditData} epk={epk} />;
      case 'contact':
        return <ContactEditForm editData={editData} setEditData={setEditData} epk={epk} />;
      default:
        return <DefaultEditForm editData={editData} setEditData={setEditData} epk={epk} />;
    }
  };

  const renderSectionContent = () => {
    switch (section.type) {
      case 'hero':
        return <HeroSection section={section} epk={epk} />;
      case 'about':
        return <AboutSection section={section} epk={epk} />;
      case 'portfolio':
        return <PortfolioSection section={section} epk={epk} />;
      case 'discography':
        return <DiscographySection section={section} epk={epk} />;
      case 'music-player':
        return <MusicPlayerSection section={section} epk={epk} />;
      case 'videos':
        return <VideoSection section={section} epk={epk} />;
      case 'live-shows':
        return <LiveShowsSection section={section} epk={epk} />;
      case 'press-coverage':
        return <PressCoverageSection section={section} epk={epk} />;
      case 'media-kit':
        return <MediaKitSection section={section} epk={epk} />;
      case 'contact':
        return <ContactSection section={section} epk={epk} />;
      case 'instagram':
        return <InstagramSection section={section} onEdit={onEdit} epk={epk} />;
      case 'custom-section':
        return <CustomSectionBuilder section={section} onEdit={onEdit} epk={epk} />;
      default:
        return <DefaultSection section={section} epk={epk} />;
    }
  };

  return (
    <>
      <div
        ref={ref}
        data-handler-id={handlerId}
        className={cn(
          "epk-section group relative",
          isDragging && "opacity-50"
        )}
        style={{
          '--section-padding': epk.theme.sectionPadding ? `${epk.theme.sectionPadding}px` : '1.5rem',
          '--section-margin': epk.theme.sectionMargin ? `${epk.theme.sectionMargin}px` : '1rem',
          '--section-padding-mobile': epk.theme.sectionPadding ? `${Math.max(epk.theme.sectionPadding / 2, 8)}px` : '1rem',
          '--section-margin-mobile': epk.theme.sectionMargin ? `${Math.max(epk.theme.sectionMargin / 2, 4)}px` : '0.5rem',
          '--border-radius': epk.theme.borderRadius ? `${epk.theme.borderRadius}px` : '0.5rem',
        } as React.CSSProperties}
      >
        {renderSectionContent()}
        
        {/* Section Controls */}
        <div className="epk-section-controls">
          <div className="flex space-x-2">
            <Button
              variant="secondary"
              size="sm"
              className="p-2 h-8 w-8"
              onClick={() => setShowEditModal(true)}
            >
              <Edit className="h-3 w-3" />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="p-2 h-8 w-8"
              onClick={handleDuplicate}
            >
              <Copy className="h-3 w-3" />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="p-2 h-8 w-8 drag-handle"
            >
              <GripVertical className="h-3 w-3" />
            </Button>
            <Button
              variant="destructive"
              size="sm"
              className="p-2 h-8 w-8"
              onClick={() => onDelete(section.id)}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </div>

      {/* Section-Specific Edit Modal */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Edit {section.data.title || section.type.replace('-', ' ')}</DialogTitle>
            <p className="text-sm text-muted-foreground">
              Customize this section and add components from other sections
            </p>
          </DialogHeader>
          
          <div className="flex-1 overflow-hidden">
            <Tabs defaultValue="content" className="h-full flex flex-col">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="content">Section Content</TabsTrigger>
                <TabsTrigger value="components">Add Components</TabsTrigger>
              </TabsList>
              
              <TabsContent value="content" className="flex-1 overflow-auto p-1">
                <div className="max-h-[60vh] overflow-y-auto pr-2">
                  {renderEditForm()}
                </div>
              </TabsContent>
              
              <TabsContent value="components" className="flex-1 overflow-auto p-1">
                <div className="max-h-[60vh] overflow-y-auto pr-2">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-semibold mb-2">Add Components from Other Sections</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Drag components from other artist types to enhance this section
                      </p>
                    </div>
                    
                    <CrossArtistSectionLibrary
                      currentArtistType={epk.artistType}
                      onAddSection={(sectionType, fromArtistType) => {
                        // Add component data to current section instead of creating new section
                        const componentData = {
                          id: `component_${Date.now()}`,
                          type: sectionType,
                          fromArtistType,
                          data: getDefaultDataForSectionType(sectionType),
                          addedAt: new Date().toISOString()
                        };
                        
                        const updatedData = {
                          ...editData,
                          crossSectionComponents: [
                            ...(editData.crossSectionComponents || []),
                            componentData
                          ]
                        };
                        
                        setEditData(updatedData);
                      }}
                      existingSections={epk.sections}
                      mode="component"
                    />
                    
                    {/* Show added components */}
                    {editData.crossSectionComponents && editData.crossSectionComponents.length > 0 && (
                      <div className="mt-6">
                        <h4 className="font-medium mb-3">Added Components</h4>
                        <div className="space-y-2 max-h-40 overflow-y-auto">
                          {editData.crossSectionComponents.map((component: any, index: number) => (
                            <div key={component.id} className="flex items-center justify-between p-3 border rounded-lg">
                              <div>
                                <span className="font-medium">{component.type.replace(/-/g, ' ')}</span>
                                <span className="text-sm text-muted-foreground ml-2">
                                  from {component.fromArtistType}
                                </span>
                              </div>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  const updated = {
                                    ...editData,
                                    crossSectionComponents: (editData.crossSectionComponents || []).filter(
                                      (c: any) => c.id !== component.id
                                    )
                                  };
                                  setEditData(updated);
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
          
          <div className="border-t p-4 flex justify-end space-x-3">
            <Button variant="outline" onClick={() => setShowEditModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

// Section Components
function HeroSection({ section, epk }: { section: EPKSection; epk: EPK }) {
  const backgroundImage = section.data.images?.[0];
  
  return (
    <div 
      className="relative h-96 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl overflow-hidden mb-6"
      style={{
        backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundColor: section.data.backgroundColor || undefined,
      }}
    >
      <div className="absolute inset-0 bg-black bg-opacity-40"></div>
      <div className="absolute inset-0 flex items-center justify-center text-center p-8">
        <div>
          <h1 
            className="text-5xl font-bold font-serif text-white mb-4"
            style={{ color: section.data.textColor || 'white' }}
          >
            {section.data.title || epk.artistName}
          </h1>
          <p 
            className="text-xl text-white/90 mb-6"
            style={{ color: section.data.textColor ? `${section.data.textColor}90` : 'rgba(255,255,255,0.9)' }}
          >
            {section.data.content || 'Artist Description'}
          </p>
          <div className="flex justify-center space-x-4">
            {section.data.buttons?.length ? (
              section.data.buttons.map((button) => (
                <a
                  key={button.id}
                  href={button.url || '#'}
                  target={button.url ? '_blank' : undefined}
                  rel={button.url ? 'noopener noreferrer' : undefined}
                  className={`hero-button ${button.style}`}
                >
                  {button.icon && <i className={`fas ${button.icon} mr-2`}></i>}
                  {button.text}
                </a>
              ))
            ) : (
              <>
                <a href="#music-player" className="hero-button primary">
                  <i className="fas fa-play mr-2"></i>Listen Now
                </a>
                <a href="#contact" className="hero-button secondary">
                  <i className="fas fa-download mr-2"></i>Press Kit
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function AboutSection({ section, epk }: { section: EPKSection; epk: EPK }) {
  return (
    <div className="grid md:grid-cols-2 gap-8 items-center">
      <div>
        {section.data.images?.[0] ? (
          <img 
            src={section.data.images[0]} 
            alt="Artist portrait" 
            className="rounded-xl shadow-lg w-full h-auto"
          />
        ) : (
          <div className="bg-muted rounded-xl aspect-square flex items-center justify-center">
            <i className="fas fa-user text-4xl text-muted-foreground"></i>
          </div>
        )}
      </div>
      <div>
        <h2 className="text-3xl font-bold font-serif text-foreground mb-4">
          {section.data.title || 'About'}
        </h2>
        <div className="prose dark:prose-invert">
          <p>{section.data.content || 'Artist biography and information will appear here.'}</p>
        </div>
        {section.data.social && (
          <div className="flex space-x-4 mt-6">
            {section.data.social.spotify && (
              <a 
                href={section.data.social.spotify} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:text-primary/80 transition-colors"
              >
                <i className="fab fa-spotify text-2xl"></i>
              </a>
            )}
            {section.data.social.apple && (
              <a 
                href={section.data.social.apple} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:text-primary/80 transition-colors"
              >
                <i className="fab fa-apple text-2xl"></i>
              </a>
            )}
            {section.data.social.youtube && (
              <a 
                href={section.data.social.youtube} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:text-primary/80 transition-colors"
              >
                <i className="fab fa-youtube text-2xl"></i>
              </a>
            )}
            {section.data.social.instagram && (
              <a 
                href={section.data.social.instagram} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:text-primary/80 transition-colors"
              >
                <i className="fab fa-instagram text-2xl"></i>
              </a>
            )}
            {section.data.social.twitter && (
              <a 
                href={section.data.social.twitter} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:text-primary/80 transition-colors"
              >
                <i className="fab fa-twitter text-2xl"></i>
              </a>
            )}
            {section.data.social.facebook && (
              <a 
                href={section.data.social.facebook} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:text-primary/80 transition-colors"
              >
                <i className="fab fa-facebook text-2xl"></i>
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function PortfolioSection({ section }: { section: EPKSection; epk: EPK }) {
  const portfolioItems = section.data.items || [];
  
  return (
    <div>
      <h2 className="text-3xl font-bold font-serif text-foreground mb-6">
        {section.data.title || 'Portfolio'}
      </h2>
      {section.data.content && (
        <p className="text-muted-foreground mb-8">{section.data.content}</p>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {portfolioItems.length > 0 ? (
          portfolioItems.map((item: any, index: number) => (
            <div key={item.id || index} className="group cursor-pointer">
              <div className="aspect-square bg-muted rounded-lg overflow-hidden mb-4">
                {item.image ? (
                  <img 
                    src={item.image} 
                    alt={item.title || `Portfolio item ${index + 1}`}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <i className="fas fa-image text-4xl text-muted-foreground"></i>
                  </div>
                )}
              </div>
              {(item.title || item.category || item.description) && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    {item.title && (
                      <h3 className="font-semibold text-foreground">{item.title}</h3>
                    )}
                    {item.category && (
                      <span className="text-xs px-2 py-1 bg-secondary text-secondary-foreground rounded-full">
                        {item.category}
                      </span>
                    )}
                  </div>
                  {item.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">{item.description}</p>
                  )}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            <i className="fas fa-images text-4xl mb-4 opacity-30"></i>
            <p className="text-lg font-medium mb-2">No portfolio items added yet</p>
            <p className="text-sm">Click the edit button to add your work</p>
          </div>
        )}
      </div>
    </div>
  );
}

function DiscographySection({ section }: { section: EPKSection; epk: EPK }) {
  const albums = section.data.albums || [];
  
  return (
    <div>
      <h2 className="text-3xl font-bold font-serif text-foreground mb-6">
        {section.data.title || 'Discography'}
      </h2>
      {section.data.content && (
        <p className="text-muted-foreground mb-8">{section.data.content}</p>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {albums.length > 0 ? (
          albums.map((album: any, index: number) => (
            <Card key={album.id || index} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="flex">
                  <div className="w-24 h-24 bg-muted flex items-center justify-center">
                    {album.coverImage ? (
                      <img 
                        src={album.coverImage} 
                        alt={album.title} 
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <i className="fas fa-compact-disc text-2xl text-muted-foreground"></i>
                    )}
                  </div>
                  <div className="p-4 flex-1">
                    <h3 className="font-semibold text-foreground mb-1">{album.title}</h3>
                    <p className="text-sm text-muted-foreground mb-2">{album.year}</p>
                    {album.description && (
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{album.description}</p>
                    )}
                    <div className="flex space-x-2">
                      {album.spotifyUrl && (
                        <Button size="sm" variant="outline" asChild>
                          <a href={album.spotifyUrl} target="_blank" rel="noopener noreferrer">
                            <i className="fab fa-spotify mr-1"></i>Spotify
                          </a>
                        </Button>
                      )}
                      {album.appleUrl && (
                        <Button size="sm" variant="outline" asChild>
                          <a href={album.appleUrl} target="_blank" rel="noopener noreferrer">
                            <i className="fab fa-apple mr-1"></i>Apple
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            <i className="fas fa-compact-disc text-4xl mb-4 opacity-30"></i>
            <p className="text-lg font-medium mb-2">No albums added yet</p>
            <p className="text-sm">Click the edit button to add your discography</p>
          </div>
        )}
      </div>
    </div>
  );
}

function ContactSection({ section }: { section: EPKSection; epk: EPK }) {
  return (
    <div className="text-center">
      <h2 className="text-3xl font-bold font-serif text-foreground mb-6">
        {section.data.title || 'Contact'}
      </h2>
      {section.data.content && (
        <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">{section.data.content}</p>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
        {section.data.contact?.email && (
          <Card>
            <CardContent className="p-6 text-center">
              <i className="fas fa-envelope text-2xl text-primary mb-4"></i>
              <h3 className="font-semibold mb-2">Email</h3>
              <p className="text-muted-foreground">{section.data.contact.email}</p>
            </CardContent>
          </Card>
        )}
        
        {section.data.contact?.phone && (
          <Card>
            <CardContent className="p-6 text-center">
              <i className="fas fa-phone text-2xl text-primary mb-4"></i>
              <h3 className="font-semibold mb-2">Phone</h3>
              <p className="text-muted-foreground">{section.data.contact.phone}</p>
            </CardContent>
          </Card>
        )}
        
        {section.data.contact?.location && (
          <Card>
            <CardContent className="p-6 text-center">
              <i className="fas fa-map-marker-alt text-2xl text-primary mb-4"></i>
              <h3 className="font-semibold mb-2">Location</h3>
              <p className="text-muted-foreground">{section.data.contact.location}</p>
            </CardContent>
          </Card>
        )}
        
        {(!section.data.contact?.email && !section.data.contact?.phone && !section.data.contact?.location) && (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            <i className="fas fa-address-book text-4xl mb-4 opacity-30"></i>
            <p className="text-lg font-medium mb-2">No contact information added yet</p>
            <p className="text-sm">Click the edit button to add contact details</p>
          </div>
        )}
      </div>
    </div>
  );
}

function MusicPlayerSection({ section, epk }: { section: EPKSection; epk: EPK }) {
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const tracks: MusicTrack[] = (section.data.tracks || section.data.musicTracks || []).map((track: any) => ({
    ...track,
    id: track.id || `track_${Date.now()}_${Math.random()}`,
    url: track.audioUrl || track.url || '#',
    type: track.type || 'upload' as const
  }));

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const selectTrack = (index: number) => {
    setCurrentTrack(index);
    setIsPlaying(true);
  };

  return (
    <div id="music-player" className="music-player">
      <h2 className="text-3xl font-bold font-serif text-foreground mb-6">
        {section.data.title || 'Music Player'}
      </h2>
      
      {/* Current Track Display */}
      {tracks.length > 0 ? (
        <div className="bg-white dark:bg-gray-900 rounded-lg p-6 mb-6 shadow-lg">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-primary rounded-lg flex items-center justify-center">
              {tracks[currentTrack]?.coverArt ? (
                <img 
                  src={tracks[currentTrack].coverArt} 
                  alt={tracks[currentTrack].title}
                  className="w-full h-full object-cover rounded-lg"
                />
              ) : (
                <i className="fas fa-music text-white text-xl"></i>
              )}
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-lg">{tracks[currentTrack]?.title}</h3>
              <p className="text-muted-foreground">{tracks[currentTrack]?.artist}</p>
              <p className="text-sm text-muted-foreground">{tracks[currentTrack]?.album}</p>
            </div>
            <div className="flex items-center space-x-3">
              <Button variant="ghost" size="sm">
                <Heart className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Share2 className="h-4 w-4" />
              </Button>
              <Button 
                onClick={togglePlay} 
                size="lg" 
                className="rounded-full"
                disabled={!tracks[currentTrack]?.url || tracks[currentTrack]?.url === '#'}
              >
                {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        
        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <span>0:00</span>
            <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div className="bg-primary h-2 rounded-full w-1/3"></div>
            </div>
            <span>{tracks[currentTrack]?.duration}</span>
          </div>
        </div>
        </div>
      ) : (
        <div className="text-center py-12 text-muted-foreground">
          <i className="fas fa-music text-4xl mb-4 opacity-30"></i>
          <p className="text-lg font-medium mb-2">No music tracks added yet</p>
          <p className="text-sm">Click the edit button to add your music tracks</p>
        </div>
      )}

      {/* Track List */}
      {tracks.length > 0 ? (
        <div className="space-y-2">
          {tracks.map((track, index) => (
            <div
              key={track.id}
              onClick={() => selectTrack(index)}
              className={`music-track ${currentTrack === index ? 'playing' : ''} cursor-pointer p-3 rounded-lg border hover:bg-muted/50 transition-colors ${
                currentTrack === index ? 'bg-primary/10 border-primary' : 'border-border'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary bg-opacity-20 rounded flex items-center justify-center">
                  {currentTrack === index && isPlaying ? (
                    <Pause className="h-4 w-4 text-primary" />
                  ) : (
                    <Play className="h-4 w-4 text-primary" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="font-medium">{track.title}</div>
                  <div className="text-sm text-muted-foreground">{track.album}</div>
                </div>
                <div className="text-sm text-muted-foreground">{track.duration}</div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 text-muted-foreground">
          <i className="fas fa-music text-4xl mb-4 opacity-30"></i>
          <p className="text-lg font-medium mb-2">No music tracks added yet</p>
          <p className="text-sm">Click the edit button to add your music tracks</p>
        </div>
      )}
    </div>
  );
}

function VideoSection({ section, epk }: { section: EPKSection; epk: EPK }) {
  const videos: VideoItem[] = section.data.videoItems || [];

  return (
    <div>
      <h2 className="text-3xl font-bold font-serif text-foreground mb-6">
        {section.data.title || 'Videos'}
      </h2>
      {section.data.content && (
        <p className="text-muted-foreground mb-8">{section.data.content}</p>
      )}
      
      <div className="video-grid">
        {videos.length > 0 ? videos.map((video) => (
          <div key={video.id} className="video-item group">
            <div className="video-thumbnail relative overflow-hidden">
              {video.thumbnail ? (
                <img 
                  src={video.thumbnail} 
                  alt={video.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                  <i className="fas fa-play text-white text-3xl"></i>
                </div>
              )}
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-opacity flex items-center justify-center">
                <Button 
                  size="lg" 
                  className="opacity-0 group-hover:opacity-100 transition-opacity rounded-full"
                  onClick={() => window.open(video.url, '_blank')}
                >
                  <Play className="h-6 w-6" />
                </Button>
              </div>
            </div>
            <div className="p-4">
              <h3 className="font-semibold text-foreground mb-2">{video.title}</h3>
              <p className="text-sm text-muted-foreground mb-3">{video.description}</p>
              <div className="flex items-center justify-between">
                <span className={`text-xs px-2 py-1 rounded-full ${
                  video.type === 'youtube' ? 'bg-red-100 text-red-700' :
                  video.type === 'vimeo' ? 'bg-blue-100 text-blue-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {video.type.toUpperCase()}
                </span>
                <Button variant="ghost" size="sm">
                  <Share2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )) : (
          <div className="text-center py-12 text-muted-foreground">
            <i className="fas fa-video text-4xl mb-4 opacity-30"></i>
            <p className="text-lg font-medium mb-2">No videos added yet</p>
            <p className="text-sm">Click the edit button to add your videos</p>
          </div>
        )}
      </div>
    </div>
  );
}

function LiveShowsSection({ section, epk }: { section: EPKSection; epk: EPK }) {
  const shows = section.data.shows || [];
  
  return (
    <div>
      <h2 className="text-3xl font-bold font-serif text-foreground mb-6">
        {section.data.title || 'Live Shows'}
      </h2>
      {section.data.content && (
        <p className="text-muted-foreground mb-6">{section.data.content}</p>
      )}
      
      <div className="grid gap-4">
        {shows.map((show, index) => (
          <div key={index} className="border rounded-lg p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-foreground mb-2">{show.title}</h3>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                  <span>{show.date}</span>
                  <span>•</span>
                  <span>{show.venue}</span>
                  <span>•</span>
                  <span>{show.location}</span>
                </div>
                {show.description && (
                  <p className="text-muted-foreground mb-3">{show.description}</p>
                )}
                {show.ticketUrl && (
                  <a
                    href={show.ticketUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                  >
                    Get Tickets
                  </a>
                )}
              </div>
              {show.image && (
                <img 
                  src={show.image} 
                  alt={show.title}
                  className="w-24 h-24 object-cover rounded-lg ml-4"
                />
              )}
            </div>
          </div>
        ))}
        {shows.length === 0 && (
          <p className="text-muted-foreground text-center py-8">
            No shows scheduled. Click edit to add upcoming performances.
          </p>
        )}
      </div>
    </div>
  );
}

function PressCoverageSection({ section, epk }: { section: EPKSection; epk: EPK }) {
  const articles = section.data.articles || [];
  
  return (
    <div>
      <h2 className="text-3xl font-bold font-serif text-foreground mb-6">
        {section.data.title || 'Press Coverage'}
      </h2>
      {section.data.content && (
        <p className="text-muted-foreground mb-6">{section.data.content}</p>
      )}
      
      <div className="grid md:grid-cols-2 gap-6">
        {articles.map((article, index) => (
          <div key={index} className="border rounded-lg overflow-hidden hover:shadow-md transition-shadow">
            {article.image && (
              <img 
                src={article.image} 
                alt={article.title}
                className="w-full h-48 object-cover"
              />
            )}
            <div className="p-6">
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                <span className="font-medium">{article.publication}</span>
                <span>•</span>
                <span>{article.date}</span>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-3">{article.title}</h3>
              {article.excerpt && (
                <p className="text-muted-foreground mb-4">{article.excerpt}</p>
              )}
              {article.url && (
                <a
                  href={article.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-primary hover:text-primary/80 transition-colors"
                >
                  Read Article →
                </a>
              )}
            </div>
          </div>
        ))}
        {articles.length === 0 && (
          <div className="col-span-full text-center py-8">
            <p className="text-muted-foreground">
              No press coverage added yet. Click edit to add media mentions and reviews.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function MediaKitSection({ section, epk }: { section: EPKSection; epk: EPK }) {
  const assets = section.data.assets || [];
  
  return (
    <div>
      <h2 className="text-3xl font-bold font-serif text-foreground mb-6">
        {section.data.title || 'Media Kit'}
      </h2>
      {section.data.content && (
        <p className="text-muted-foreground mb-6">{section.data.content}</p>
      )}
      
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {assets.map((asset, index) => (
          <div key={index} className="border rounded-lg p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-4">
              {asset.type === 'image' && <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">📷</div>}
              {asset.type === 'press-release' && <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">📄</div>}
              {asset.type === 'bio' && <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">👤</div>}
              {asset.type === 'rider' && <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">📋</div>}
              <div>
                <h3 className="font-semibold text-foreground">{asset.title}</h3>
                <p className="text-xs text-muted-foreground uppercase">{asset.type.replace('-', ' ')}</p>
              </div>
            </div>
            {asset.description && (
              <p className="text-sm text-muted-foreground mb-4">{asset.description}</p>
            )}
            {asset.url && (
              <a
                href={asset.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-3 py-2 text-sm bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 transition-colors"
              >
                Download
              </a>
            )}
          </div>
        ))}
        {assets.length === 0 && (
          <div className="col-span-full text-center py-8">
            <p className="text-muted-foreground">
              No media assets added yet. Click edit to add press photos, bios, and other materials.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function DefaultSection({ section }: { section: EPKSection; epk: EPK }) {
  return (
    <div>
      <h2 className="text-3xl font-bold font-serif text-foreground mb-6">
        {section.data.title || section.type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
      </h2>
      {section.data.content && (
        <div className="prose dark:prose-invert max-w-none">
          <p>{section.data.content}</p>
        </div>
      )}
      {!section.data.content && (
        <p className="text-muted-foreground">
          Content for this section will appear here. Click the edit button to add content.
        </p>
      )}
    </div>
  );
}

// Section-Specific Edit Forms
interface EditFormProps {
  editData: any;
  setEditData: (data: (prev: any) => any) => void;
  epk: EPK;
}

function HeroEditForm({ editData, setEditData, epk }: EditFormProps) {
  return (
    <div className="space-y-6 pt-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="title">Artist/Section Title</Label>
          <Input
            id="title"
            value={editData.title || ''}
            onChange={(e) => setEditData(prev => ({ ...prev, title: e.target.value }))}
            placeholder="Enter artist or section name"
          />
        </div>
        <div>
          <Label htmlFor="subtitle">Subtitle/Tagline</Label>
          <Input
            id="subtitle"
            value={editData.subtitle || ''}
            onChange={(e) => setEditData(prev => ({ ...prev, subtitle: e.target.value }))}
            placeholder="Enter tagline or subtitle"
          />
        </div>
      </div>
      
      <div>
        <Label htmlFor="content">Description</Label>
        <Textarea
          id="content"
          value={editData.content || ''}
          onChange={(e) => setEditData(prev => ({ ...prev, content: e.target.value }))}
          placeholder="Enter artist description"
          rows={4}
        />
      </div>
      
      <div>
        <Label>Hero Background Image</Label>
        <ImageUpload
          onImageUpload={(url) => setEditData(prev => ({ 
            ...prev, 
            images: [url, ...(prev.images?.slice(1) || [])]
          }))}
          epkId={epk.id}
        />
        {editData.images?.[0] && (
          <div className="mt-2">
            <img src={editData.images[0]} alt="Hero background" className="w-32 h-20 object-cover rounded" />
          </div>
        )}
      </div>
      
      <div>
        <Label>Call-to-Action Buttons</Label>
        <div className="space-y-2 mt-2">
          {(editData.buttons || []).map((button: any, index: number) => (
            <div key={index} className="flex gap-2">
              <Input
                placeholder="Button text"
                value={button.text || ''}
                onChange={(e) => {
                  const newButtons = [...(editData.buttons || [])];
                  newButtons[index] = { ...button, text: e.target.value };
                  setEditData(prev => ({ ...prev, buttons: newButtons }));
                }}
              />
              <Input
                placeholder="Button URL"
                value={button.url || ''}
                onChange={(e) => {
                  const newButtons = [...(editData.buttons || [])];
                  newButtons[index] = { ...button, url: e.target.value };
                  setEditData(prev => ({ ...prev, buttons: newButtons }));
                }}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const newButtons = (editData.buttons || []).filter((_: any, i: number) => i !== index);
                  setEditData(prev => ({ ...prev, buttons: newButtons }));
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button
            variant="outline"
            onClick={() => {
              const newButtons = [...(editData.buttons || []), { text: '', url: '', style: 'primary' }];
              setEditData(prev => ({ ...prev, buttons: newButtons }));
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Button
          </Button>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="bg-color">Background Color</Label>
          <input
            id="bg-color"
            type="color"
            value={editData.backgroundColor || '#6366f1'}
            onChange={(e) => setEditData(prev => ({ ...prev, backgroundColor: e.target.value }))}
            className="w-full h-10 rounded-lg border border-border cursor-pointer"
          />
        </div>
        <div>
          <Label htmlFor="text-color">Text Color</Label>
          <input
            id="text-color"
            type="color"
            value={editData.textColor || '#ffffff'}
            onChange={(e) => setEditData(prev => ({ ...prev, textColor: e.target.value }))}
            className="w-full h-10 rounded-lg border border-border cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}

function AboutEditForm({ editData, setEditData, epk }: EditFormProps) {
  return (
    <div className="space-y-6 pt-4">
      <div>
        <Label htmlFor="title">Section Title</Label>
        <Input
          id="title"
          value={editData.title || ''}
          onChange={(e) => setEditData(prev => ({ ...prev, title: e.target.value }))}
          placeholder="e.g., About, Biography, Story"
        />
      </div>
      
      <div>
        <Label htmlFor="content">Biography/About Text</Label>
        <Textarea
          id="content"
          value={editData.content || ''}
          onChange={(e) => setEditData(prev => ({ ...prev, content: e.target.value }))}
          placeholder="Enter artist biography, background, and story"
          rows={8}
        />
      </div>
      
      <div>
        <Label>Artist Photo</Label>
        <ImageUpload
          onImageUpload={(url) => setEditData(prev => ({ 
            ...prev, 
            images: [url, ...(prev.images?.slice(1) || [])]
          }))}
          epkId={epk.id}
        />
        {editData.images?.[0] && (
          <div className="mt-2">
            <img src={editData.images[0]} alt="Artist photo" className="w-32 h-32 object-cover rounded" />
          </div>
        )}
      </div>
      
      <div>
        <Label>Social Media Links</Label>
        <div className="space-y-2 mt-2">
          {['spotify', 'apple', 'youtube', 'instagram', 'twitter', 'facebook'].map((platform) => (
            <div key={platform} className="flex items-center gap-3">
              <Label className="w-20 capitalize">{platform}</Label>
              <Input
                placeholder={`${platform} profile URL`}
                value={editData.social?.[platform] || ''}
                onChange={(e) => {
                  const newSocial = { ...(editData.social || {}), [platform]: e.target.value };
                  setEditData(prev => ({ ...prev, social: newSocial }));
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DiscographyEditForm({ editData, setEditData, epk }: EditFormProps) {
  return (
    <div className="space-y-6 pt-4">
      <div>
        <Label htmlFor="title">Section Title</Label>
        <Input
          id="title"
          value={editData.title || ''}
          onChange={(e) => setEditData(prev => ({ ...prev, title: e.target.value }))}
          placeholder="e.g., Discography, Albums, Releases"
        />
      </div>
      
      <div>
        <Label>Albums/Releases</Label>
        <div className="space-y-4 mt-2">
          {(editData.albums || []).map((album: any, index: number) => (
            <div key={index} className="border rounded-lg p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Input
                  placeholder="Album title"
                  value={album.title || ''}
                  onChange={(e) => {
                    const newAlbums = [...(editData.albums || [])];
                    newAlbums[index] = { ...album, title: e.target.value };
                    setEditData(prev => ({ ...prev, albums: newAlbums }));
                  }}
                />
                <Input
                  placeholder="Release year"
                  value={album.year || ''}
                  onChange={(e) => {
                    const newAlbums = [...(editData.albums || [])];
                    newAlbums[index] = { ...album, year: e.target.value };
                    setEditData(prev => ({ ...prev, albums: newAlbums }));
                  }}
                />
              </div>
              <Textarea
                placeholder="Album description"
                value={album.description || ''}
                onChange={(e) => {
                  const newAlbums = [...(editData.albums || [])];
                  newAlbums[index] = { ...album, description: e.target.value };
                  setEditData(prev => ({ ...prev, albums: newAlbums }));
                }}
                rows={2}
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  placeholder="Spotify URL"
                  value={album.spotifyUrl || ''}
                  onChange={(e) => {
                    const newAlbums = [...(editData.albums || [])];
                    newAlbums[index] = { ...album, spotifyUrl: e.target.value };
                    setEditData(prev => ({ ...prev, albums: newAlbums }));
                  }}
                />
                <Input
                  placeholder="Apple Music URL"
                  value={album.appleUrl || ''}
                  onChange={(e) => {
                    const newAlbums = [...(editData.albums || [])];
                    newAlbums[index] = { ...album, appleUrl: e.target.value };
                    setEditData(prev => ({ ...prev, albums: newAlbums }));
                  }}
                />
              </div>
              <div className="flex justify-between items-center">
                <Label>Album Cover</Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newAlbums = (editData.albums || []).filter((_: any, i: number) => i !== index);
                    setEditData(prev => ({ ...prev, albums: newAlbums }));
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <ImageUpload
                onImageUpload={(url) => {
                  const newAlbums = [...(editData.albums || [])];
                  newAlbums[index] = { ...album, coverImage: url };
                  setEditData(prev => ({ ...prev, albums: newAlbums }));
                }}
                epkId={epk.id}
              />
              {album.coverImage && (
                <img src={album.coverImage} alt="Album cover" className="w-20 h-20 object-cover rounded" />
              )}
            </div>
          ))}
        </div>
        <Button
          variant="outline"
          onClick={() => {
            const newAlbums = [...(editData.albums || []), { 
              title: '', 
              year: '', 
              description: '',
              coverImage: '',
              spotifyUrl: '',
              appleUrl: ''
            }];
            setEditData(prev => ({ ...prev, albums: newAlbums }));
          }}
          className="mt-3"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Album
        </Button>
      </div>
    </div>
  );
}

function LiveShowsEditForm({ editData, setEditData, epk }: EditFormProps) {
  return (
    <div className="space-y-6 pt-4">
      <div>
        <Label htmlFor="title">Section Title</Label>
        <Input
          id="title"
          value={editData.title || ''}
          onChange={(e) => setEditData(prev => ({ ...prev, title: e.target.value }))}
          placeholder="e.g., Live Shows, Tour Dates, Upcoming Shows"
        />
      </div>
      
      <div>
        <Label htmlFor="content">Section Description</Label>
        <Textarea
          id="content"
          value={editData.content || ''}
          onChange={(e) => setEditData(prev => ({ ...prev, content: e.target.value }))}
          placeholder="Optional description for this section"
          rows={2}
        />
      </div>
      
      <div>
        <Label>Shows/Events</Label>
        <div className="space-y-4 mt-2">
          {(editData.shows || []).map((show: any, index: number) => (
            <div key={index} className="border rounded-lg p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Input
                  placeholder="Show/Event title"
                  value={show.title || ''}
                  onChange={(e) => {
                    const newShows = [...(editData.shows || [])];
                    newShows[index] = { ...show, title: e.target.value };
                    setEditData(prev => ({ ...prev, shows: newShows }));
                  }}
                />
                <Input
                  type="date"
                  placeholder="Show date"
                  value={show.date || ''}
                  onChange={(e) => {
                    const newShows = [...(editData.shows || [])];
                    newShows[index] = { ...show, date: e.target.value };
                    setEditData(prev => ({ ...prev, shows: newShows }));
                  }}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  placeholder="Venue name"
                  value={show.venue || ''}
                  onChange={(e) => {
                    const newShows = [...(editData.shows || [])];
                    newShows[index] = { ...show, venue: e.target.value };
                    setEditData(prev => ({ ...prev, shows: newShows }));
                  }}
                />
                <Input
                  placeholder="City, State/Country"
                  value={show.location || ''}
                  onChange={(e) => {
                    const newShows = [...(editData.shows || [])];
                    newShows[index] = { ...show, location: e.target.value };
                    setEditData(prev => ({ ...prev, shows: newShows }));
                  }}
                />
              </div>
              <Textarea
                placeholder="Show description (optional)"
                value={show.description || ''}
                onChange={(e) => {
                  const newShows = [...(editData.shows || [])];
                  newShows[index] = { ...show, description: e.target.value };
                  setEditData(prev => ({ ...prev, shows: newShows }));
                }}
                rows={2}
              />
              <Input
                placeholder="Ticket URL (optional)"
                value={show.ticketUrl || ''}
                onChange={(e) => {
                  const newShows = [...(editData.shows || [])];
                  newShows[index] = { ...show, ticketUrl: e.target.value };
                  setEditData(prev => ({ ...prev, shows: newShows }));
                }}
              />
              <div className="flex justify-between items-center">
                <Label>Show Image</Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newShows = (editData.shows || []).filter((_: any, i: number) => i !== index);
                    setEditData(prev => ({ ...prev, shows: newShows }));
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <ImageUpload
                onImageUpload={(url) => {
                  const newShows = [...(editData.shows || [])];
                  newShows[index] = { ...show, image: url };
                  setEditData(prev => ({ ...prev, shows: newShows }));
                }}
                epkId={epk.id}
              />
              {show.image && (
                <img src={show.image} alt="Show image" className="w-24 h-24 object-cover rounded" />
              )}
            </div>
          ))}
        </div>
        <Button
          variant="outline"
          onClick={() => {
            const newShows = [...(editData.shows || []), { 
              title: '', 
              date: '', 
              venue: '',
              location: '',
              description: '',
              ticketUrl: '',
              image: ''
            }];
            setEditData(prev => ({ ...prev, shows: newShows }));
          }}
          className="mt-3"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Show
        </Button>
      </div>
    </div>
  );
}

function PressCoverageEditForm({ editData, setEditData, epk }: EditFormProps) {
  return (
    <div className="space-y-6 pt-4">
      <div>
        <Label htmlFor="title">Section Title</Label>
        <Input
          id="title"
          value={editData.title || ''}
          onChange={(e) => setEditData(prev => ({ ...prev, title: e.target.value }))}
          placeholder="e.g., Press Coverage, Media Mentions, Reviews"
        />
      </div>
      
      <div>
        <Label htmlFor="content">Section Description</Label>
        <Textarea
          id="content"
          value={editData.content || ''}
          onChange={(e) => setEditData(prev => ({ ...prev, content: e.target.value }))}
          placeholder="Optional description for this section"
          rows={2}
        />
      </div>
      
      <div>
        <Label>Press Articles</Label>
        <div className="space-y-4 mt-2">
          {(editData.articles || []).map((article: any, index: number) => (
            <div key={index} className="border rounded-lg p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Input
                  placeholder="Article title"
                  value={article.title || ''}
                  onChange={(e) => {
                    const newArticles = [...(editData.articles || [])];
                    newArticles[index] = { ...article, title: e.target.value };
                    setEditData(prev => ({ ...prev, articles: newArticles }));
                  }}
                />
                <Input
                  placeholder="Publication name"
                  value={article.publication || ''}
                  onChange={(e) => {
                    const newArticles = [...(editData.articles || [])];
                    newArticles[index] = { ...article, publication: e.target.value };
                    setEditData(prev => ({ ...prev, articles: newArticles }));
                  }}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  type="date"
                  placeholder="Publication date"
                  value={article.date || ''}
                  onChange={(e) => {
                    const newArticles = [...(editData.articles || [])];
                    newArticles[index] = { ...article, date: e.target.value };
                    setEditData(prev => ({ ...prev, articles: newArticles }));
                  }}
                />
                <Input
                  placeholder="Article URL"
                  value={article.url || ''}
                  onChange={(e) => {
                    const newArticles = [...(editData.articles || [])];
                    newArticles[index] = { ...article, url: e.target.value };
                    setEditData(prev => ({ ...prev, articles: newArticles }));
                  }}
                />
              </div>
              <Textarea
                placeholder="Article excerpt or summary"
                value={article.excerpt || ''}
                onChange={(e) => {
                  const newArticles = [...(editData.articles || [])];
                  newArticles[index] = { ...article, excerpt: e.target.value };
                  setEditData(prev => ({ ...prev, articles: newArticles }));
                }}
                rows={3}
              />
              <div className="flex justify-between items-center">
                <Label>Article Image</Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newArticles = (editData.articles || []).filter((_: any, i: number) => i !== index);
                    setEditData(prev => ({ ...prev, articles: newArticles }));
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <ImageUpload
                onImageUpload={(url) => {
                  const newArticles = [...(editData.articles || [])];
                  newArticles[index] = { ...article, image: url };
                  setEditData(prev => ({ ...prev, articles: newArticles }));
                }}
                epkId={epk.id}
              />
              {article.image && (
                <img src={article.image} alt="Article image" className="w-32 h-20 object-cover rounded" />
              )}
            </div>
          ))}
        </div>
        <Button
          variant="outline"
          onClick={() => {
            const newArticles = [...(editData.articles || []), { 
              title: '', 
              publication: '', 
              date: '',
              url: '',
              excerpt: '',
              image: ''
            }];
            setEditData(prev => ({ ...prev, articles: newArticles }));
          }}
          className="mt-3"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Article
        </Button>
      </div>
    </div>
  );
}

function MediaKitEditForm({ editData, setEditData, epk }: EditFormProps) {
  return (
    <div className="space-y-6 pt-4">
      <div>
        <Label htmlFor="title">Section Title</Label>
        <Input
          id="title"
          value={editData.title || ''}
          onChange={(e) => setEditData(prev => ({ ...prev, title: e.target.value }))}
          placeholder="e.g., Media Kit, Press Materials, Downloads"
        />
      </div>
      
      <div>
        <Label htmlFor="content">Section Description</Label>
        <Textarea
          id="content"
          value={editData.content || ''}
          onChange={(e) => setEditData(prev => ({ ...prev, content: e.target.value }))}
          placeholder="Description of available media assets"
          rows={2}
        />
      </div>
      
      <div>
        <Label>Media Assets</Label>
        <div className="space-y-4 mt-2">
          {(editData.assets || []).map((asset: any, index: number) => (
            <div key={index} className="border rounded-lg p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Input
                  placeholder="Asset title"
                  value={asset.title || ''}
                  onChange={(e) => {
                    const newAssets = [...(editData.assets || [])];
                    newAssets[index] = { ...asset, title: e.target.value };
                    setEditData(prev => ({ ...prev, assets: newAssets }));
                  }}
                />
                <Select
                  value={asset.type || 'image'}
                  onValueChange={(value) => {
                    const newAssets = [...(editData.assets || [])];
                    newAssets[index] = { ...asset, type: value };
                    setEditData(prev => ({ ...prev, assets: newAssets }));
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Asset type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="image">Press Photo</SelectItem>
                    <SelectItem value="press-release">Press Release</SelectItem>
                    <SelectItem value="bio">Biography</SelectItem>
                    <SelectItem value="rider">Technical Rider</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Textarea
                placeholder="Asset description"
                value={asset.description || ''}
                onChange={(e) => {
                  const newAssets = [...(editData.assets || [])];
                  newAssets[index] = { ...asset, description: e.target.value };
                  setEditData(prev => ({ ...prev, assets: newAssets }));
                }}
                rows={2}
              />
              <Input
                placeholder="Download URL or file link"
                value={asset.url || ''}
                onChange={(e) => {
                  const newAssets = [...(editData.assets || [])];
                  newAssets[index] = { ...asset, url: e.target.value };
                  setEditData(prev => ({ ...prev, assets: newAssets }));
                }}
              />
              <div className="flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newAssets = (editData.assets || []).filter((_: any, i: number) => i !== index);
                    setEditData(prev => ({ ...prev, assets: newAssets }));
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
        <Button
          variant="outline"
          onClick={() => {
            const newAssets = [...(editData.assets || []), { 
              title: '', 
              type: 'image', 
              description: '',
              url: ''
            }];
            setEditData(prev => ({ ...prev, assets: newAssets }));
          }}
          className="mt-3"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Asset
        </Button>
      </div>
    </div>
  );
}

function MusicPlayerEditForm({ editData, setEditData, epk }: EditFormProps) {
  return (
    <div className="space-y-6 pt-4">
      <div>
        <Label htmlFor="title">Section Title</Label>
        <Input
          id="title"
          value={editData.title || ''}
          onChange={(e) => setEditData(prev => ({ ...prev, title: e.target.value }))}
          placeholder="e.g., Latest Tracks, Music Player"
        />
      </div>
      
      <div>
        <Label>Music Tracks</Label>
        <div className="space-y-4 mt-2">
          {(editData.musicTracks || editData.tracks || []).map((track: any, index: number) => (
            <div key={index} className="border rounded-lg p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Input
                  placeholder="Track title"
                  value={track.title || ''}
                  onChange={(e) => {
                    const newTracks = [...(editData.musicTracks || editData.tracks || [])];
                    newTracks[index] = { ...track, title: e.target.value };
                    setEditData(prev => ({ ...prev, musicTracks: newTracks, tracks: newTracks }));
                  }}
                />
                <Input
                  placeholder="Artist name"
                  value={track.artist || ''}
                  onChange={(e) => {
                    const newTracks = [...(editData.musicTracks || editData.tracks || [])];
                    newTracks[index] = { ...track, artist: e.target.value };
                    setEditData(prev => ({ ...prev, musicTracks: newTracks, tracks: newTracks }));
                  }}
                />
              </div>
              
              <div>
                <Label>Audio File</Label>
                <div className="mt-2">
                  <div className="space-y-2">
                    <Input
                      placeholder="Audio file URL or external link"
                      value={track.url || track.audioUrl || ''}
                      onChange={(e) => {
                        const newTracks = [...(editData.musicTracks || editData.tracks || [])];
                        newTracks[index] = { ...track, url: e.target.value, audioUrl: e.target.value };
                        setEditData(prev => ({ ...prev, musicTracks: newTracks, tracks: newTracks }));
                      }}
                    />
                    <div className="text-xs text-muted-foreground">
                      Upload audio files to the uploads folder and reference them, or use external URLs (Spotify, SoundCloud, etc.)
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-3">
                <Input
                  placeholder="Duration (e.g., 3:45)"
                  value={track.duration || ''}
                  onChange={(e) => {
                    const newTracks = [...(editData.musicTracks || editData.tracks || [])];
                    newTracks[index] = { ...track, duration: e.target.value };
                    setEditData(prev => ({ ...prev, musicTracks: newTracks, tracks: newTracks }));
                  }}
                />
                <Input
                  placeholder="Album name"
                  value={track.album || ''}
                  onChange={(e) => {
                    const newTracks = [...(editData.musicTracks || editData.tracks || [])];
                    newTracks[index] = { ...track, album: e.target.value };
                    setEditData(prev => ({ ...prev, musicTracks: newTracks, tracks: newTracks }));
                  }}
                />
                <Select
                  value={track.type || 'upload'}
                  onValueChange={(value) => {
                    const newTracks = [...(editData.musicTracks || editData.tracks || [])];
                    newTracks[index] = { ...track, type: value };
                    setEditData(prev => ({ ...prev, musicTracks: newTracks, tracks: newTracks }));
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Track type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="upload">Upload</SelectItem>
                    <SelectItem value="spotify">Spotify</SelectItem>
                    <SelectItem value="soundcloud">SoundCloud</SelectItem>
                    <SelectItem value="bandcamp">Bandcamp</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-between items-center">
                <Label>Cover Image</Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newTracks = (editData.musicTracks || editData.tracks || []).filter((_: any, i: number) => i !== index);
                    setEditData(prev => ({ ...prev, musicTracks: newTracks, tracks: newTracks }));
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <ImageUpload
                onImageUpload={(url) => {
                  const newTracks = [...(editData.musicTracks || editData.tracks || [])];
                  newTracks[index] = { ...track, coverArt: url, coverImage: url };
                  setEditData(prev => ({ ...prev, musicTracks: newTracks, tracks: newTracks }));
                }}
                epkId={epk.id}
              />
              {(track.coverArt || track.coverImage) && (
                <img src={track.coverArt || track.coverImage} alt="Track cover" className="w-16 h-16 object-cover rounded" />
              )}
            </div>
          ))}
        </div>
        <Button
          variant="outline"
          onClick={() => {
            const newTrack = { 
              id: `track_${Date.now()}`,
              title: '', 
              artist: '', 
              url: '',
              audioUrl: '', 
              duration: '',
              album: '',
              type: 'upload',
              coverArt: ''
            };
            const newTracks = [...(editData.musicTracks || editData.tracks || []), newTrack];
            setEditData(prev => ({ ...prev, musicTracks: newTracks, tracks: newTracks }));
          }}
          className="mt-3"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Track
        </Button>
      </div>
      
      <div>
        <Label>Streaming Platform Links</Label>
        <div className="space-y-2 mt-2">
          {['spotify', 'apple', 'youtube', 'soundcloud'].map((platform) => (
            <div key={platform} className="flex items-center gap-3">
              <Label className="w-20 capitalize">{platform}</Label>
              <Input
                placeholder={`${platform} profile/playlist URL`}
                value={editData.platforms?.[platform] || ''}
                onChange={(e) => {
                  const newPlatforms = { ...(editData.platforms || {}), [platform]: e.target.value };
                  setEditData(prev => ({ ...prev, platforms: newPlatforms }));
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function VideoEditForm({ editData, setEditData, epk }: EditFormProps) {
  return (
    <div className="space-y-6 pt-4">
      <div>
        <Label htmlFor="title">Section Title</Label>
        <Input
          id="title"
          value={editData.title || ''}
          onChange={(e) => setEditData(prev => ({ ...prev, title: e.target.value }))}
          placeholder="e.g., Music Videos, Live Performances"
        />
      </div>
      
      <div>
        <Label>Videos</Label>
        <div className="space-y-4 mt-2">
          {(editData.videos || []).map((video: any, index: number) => (
            <div key={index} className="border rounded-lg p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Input
                  placeholder="Video title"
                  value={video.title || ''}
                  onChange={(e) => {
                    const newVideos = [...(editData.videos || [])];
                    newVideos[index] = { ...video, title: e.target.value };
                    setEditData(prev => ({ ...prev, videos: newVideos }));
                  }}
                />
                <Select
                  value={video.type || 'youtube'}
                  onValueChange={(value) => {
                    const newVideos = [...(editData.videos || [])];
                    newVideos[index] = { ...video, type: value };
                    setEditData(prev => ({ ...prev, videos: newVideos }));
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Video platform" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="youtube">YouTube</SelectItem>
                    <SelectItem value="vimeo">Vimeo</SelectItem>
                    <SelectItem value="direct">Direct Link</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Input
                placeholder="Video URL or embed ID"
                value={video.url || ''}
                onChange={(e) => {
                  const newVideos = [...(editData.videos || [])];
                  newVideos[index] = { ...video, url: e.target.value };
                  setEditData(prev => ({ ...prev, videos: newVideos }));
                }}
              />
              <Textarea
                placeholder="Video description"
                value={video.description || ''}
                onChange={(e) => {
                  const newVideos = [...(editData.videos || [])];
                  newVideos[index] = { ...video, description: e.target.value };
                  setEditData(prev => ({ ...prev, videos: newVideos }));
                }}
                rows={2}
              />
              <div className="flex justify-between items-center">
                <Label>Thumbnail Image</Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newVideos = (editData.videos || []).filter((_: any, i: number) => i !== index);
                    setEditData(prev => ({ ...prev, videos: newVideos }));
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <ImageUpload
                onImageUpload={(url) => {
                  const newVideos = [...(editData.videos || [])];
                  newVideos[index] = { ...video, thumbnail: url };
                  setEditData(prev => ({ ...prev, videos: newVideos }));
                }}
                epkId={epk.id}
              />
              {video.thumbnail && (
                <img src={video.thumbnail} alt="Video thumbnail" className="w-32 h-18 object-cover rounded" />
              )}
            </div>
          ))}
        </div>
        <Button
          variant="outline"
          onClick={() => {
            const newVideos = [...(editData.videos || []), { 
              title: '', 
              url: '', 
              type: 'youtube',
              description: '',
              thumbnail: ''
            }];
            setEditData(prev => ({ ...prev, videos: newVideos }));
          }}
          className="mt-3"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Video
        </Button>
      </div>
    </div>
  );
}

function PortfolioEditForm({ editData, setEditData, epk }: EditFormProps) {
  return (
    <div className="space-y-6 pt-4">
      <div>
        <Label htmlFor="title">Section Title</Label>
        <Input
          id="title"
          value={editData.title || ''}
          onChange={(e) => setEditData(prev => ({ ...prev, title: e.target.value }))}
          placeholder="e.g., Portfolio, Gallery, Works"
        />
      </div>
      
      <div>
        <Label>Portfolio Items</Label>
        <div className="space-y-4 mt-2">
          {(editData.items || []).map((item: any, index: number) => (
            <div key={index} className="border rounded-lg p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Input
                  placeholder="Item title"
                  value={item.title || ''}
                  onChange={(e) => {
                    const newItems = [...(editData.items || [])];
                    newItems[index] = { ...item, title: e.target.value };
                    setEditData(prev => ({ ...prev, items: newItems }));
                  }}
                />
                <Input
                  placeholder="Category/Type"
                  value={item.category || ''}
                  onChange={(e) => {
                    const newItems = [...(editData.items || [])];
                    newItems[index] = { ...item, category: e.target.value };
                    setEditData(prev => ({ ...prev, items: newItems }));
                  }}
                />
              </div>
              <Textarea
                placeholder="Item description"
                value={item.description || ''}
                onChange={(e) => {
                  const newItems = [...(editData.items || [])];
                  newItems[index] = { ...item, description: e.target.value };
                  setEditData(prev => ({ ...prev, items: newItems }));
                }}
                rows={2}
              />
              <div className="flex justify-between items-center">
                <Label>Portfolio Image</Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newItems = (editData.items || []).filter((_: any, i: number) => i !== index);
                    setEditData(prev => ({ ...prev, items: newItems }));
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <ImageUpload
                onImageUpload={(url) => {
                  const newItems = [...(editData.items || [])];
                  newItems[index] = { ...item, image: url };
                  setEditData(prev => ({ ...prev, items: newItems }));
                }}
                epkId={epk.id}
              />
              {item.image && (
                <img src={item.image} alt="Portfolio item" className="w-32 h-24 object-cover rounded" />
              )}
            </div>
          ))}
        </div>
        <Button
          variant="outline"
          onClick={() => {
            const newItems = [...(editData.items || []), { 
              title: '', 
              category: '', 
              description: '',
              image: ''
            }];
            setEditData(prev => ({ ...prev, items: newItems }));
          }}
          className="mt-3"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Portfolio Item
        </Button>
      </div>
    </div>
  );
}

function ContactEditForm({ editData, setEditData, epk }: EditFormProps) {
  return (
    <div className="space-y-6 pt-4">
      <div>
        <Label htmlFor="title">Section Title</Label>
        <Input
          id="title"
          value={editData.title || ''}
          onChange={(e) => setEditData(prev => ({ ...prev, title: e.target.value }))}
          placeholder="e.g., Contact, Get In Touch"
        />
      </div>
      
      <div>
        <Label htmlFor="content">Contact Message</Label>
        <Textarea
          id="content"
          value={editData.content || ''}
          onChange={(e) => setEditData(prev => ({ ...prev, content: e.target.value }))}
          placeholder="Enter contact information or message"
          rows={3}
        />
      </div>
      
      <div>
        <Label>Contact Information</Label>
        <div className="space-y-3 mt-2">
          <div className="flex items-center gap-3">
            <Label className="w-20">Email</Label>
            <Input
              placeholder="contact@artist.com"
              value={editData.contact?.email || ''}
              onChange={(e) => {
                const newContact = { ...(editData.contact || {}), email: e.target.value };
                setEditData(prev => ({ ...prev, contact: newContact }));
              }}
            />
          </div>
          <div className="flex items-center gap-3">
            <Label className="w-20">Phone</Label>
            <Input
              placeholder="+1 (555) 123-4567"
              value={editData.contact?.phone || ''}
              onChange={(e) => {
                const newContact = { ...(editData.contact || {}), phone: e.target.value };
                setEditData(prev => ({ ...prev, contact: newContact }));
              }}
            />
          </div>
          <div className="flex items-center gap-3">
            <Label className="w-20">Website</Label>
            <Input
              placeholder="https://artist.com"
              value={editData.contact?.website || ''}
              onChange={(e) => {
                const newContact = { ...(editData.contact || {}), website: e.target.value };
                setEditData(prev => ({ ...prev, contact: newContact }));
              }}
            />
          </div>
          <div className="flex items-center gap-3">
            <Label className="w-20">Manager</Label>
            <Input
              placeholder="Manager name and contact"
              value={editData.contact?.manager || ''}
              onChange={(e) => {
                const newContact = { ...(editData.contact || {}), manager: e.target.value };
                setEditData(prev => ({ ...prev, contact: newContact }));
              }}
            />
          </div>
        </div>
      </div>
      
      <div>
        <Label>Social Media Links</Label>
        <div className="space-y-2 mt-2">
          {['instagram', 'twitter', 'facebook', 'tiktok', 'linkedin'].map((platform) => (
            <div key={platform} className="flex items-center gap-3">
              <Label className="w-20 capitalize">{platform}</Label>
              <Input
                placeholder={`${platform} profile URL`}
                value={editData.social?.[platform] || ''}
                onChange={(e) => {
                  const newSocial = { ...(editData.social || {}), [platform]: e.target.value };
                  setEditData(prev => ({ ...prev, social: newSocial }));
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DefaultEditForm({ editData, setEditData, epk }: EditFormProps) {
  return (
    <div className="space-y-4 pt-4">
      <div>
        <Label htmlFor="title">Section Title</Label>
        <Input
          id="title"
          value={editData.title || ''}
          onChange={(e) => setEditData(prev => ({ ...prev, title: e.target.value }))}
          placeholder="Enter section title"
        />
      </div>
      
      <div>
        <Label htmlFor="content">Content</Label>
        <Textarea
          id="content"
          value={editData.content || ''}
          onChange={(e) => setEditData(prev => ({ ...prev, content: e.target.value }))}
          placeholder="Enter section content"
          rows={6}
        />
      </div>
      
      <div>
        <Label>Background Image</Label>
        <ImageUpload
          onImageUpload={(url) => setEditData(prev => ({ 
            ...prev, 
            images: [...(prev.images || []), url] 
          }))}
          epkId={epk.id}
        />
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="bg-color">Background Color</Label>
          <input
            id="bg-color"
            type="color"
            value={editData.backgroundColor || '#ffffff'}
            onChange={(e) => setEditData(prev => ({ ...prev, backgroundColor: e.target.value }))}
            className="w-full h-10 rounded-lg border border-border cursor-pointer"
          />
        </div>
        
        <div>
          <Label htmlFor="text-color">Text Color</Label>
          <input
            id="text-color"
            type="color"
            value={editData.textColor || '#000000'}
            onChange={(e) => setEditData(prev => ({ ...prev, textColor: e.target.value }))}
            className="w-full h-10 rounded-lg border border-border cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
