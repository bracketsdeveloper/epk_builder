import { ARTIST_TYPES } from "@/lib/artist-types";
import { Card, CardContent } from "@/components/ui/card";

interface ArtistTypeSelectionProps {
  selectedType: string | null;
  onTypeSelect: (type: string) => void;
}

export function ArtistTypeSelection({ selectedType, onTypeSelect }: ArtistTypeSelectionProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Object.entries(ARTIST_TYPES).map(([key, config]) => (
        <Card 
          key={key}
          className={`group cursor-pointer transition-all duration-300 hover:shadow-lg hover:border-primary ${
            selectedType === key ? 'ring-2 ring-primary border-primary' : ''
          }`}
          onClick={() => onTypeSelect(key)}
        >
          <CardContent className="p-6 text-center">
            <div className={`w-16 h-16 bg-gradient-to-br ${config.color} rounded-lg flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300`}>
              <i className={`fas ${config.icon} text-white text-xl`}></i>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">{config.name}</h3>
            <p className="text-sm text-muted-foreground mb-4">
              {getArtistDescription(key)}
            </p>
            <div className="text-xs text-primary font-medium">
              {config.sections.length} specialized sections
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function getArtistDescription(type: string): string {
  const descriptions: Record<string, string> = {
    'musical-arts': 'Musicians, composers, bands, DJs, and music producers',
    'performance-arts': 'Actors, dancers, comedians, and performers',
    'fine-arts': 'Painters, sculptors, illustrators, and visual artists',
    'lensography': 'Photographers, cinematographers, and videographers',
    'culinary-arts': 'Chefs, food stylists, and culinary professionals',
    'fashion-arts': 'Designers, stylists, and fashion professionals',
    'linguistics': 'Writers, translators, and language professionals',
    'athletics': 'Athletes, trainers, and sports professionals',
    'health-fitness': 'Fitness trainers, wellness coaches, and health professionals',
    'education': 'Teachers, professors, and educational professionals',
    'home-improvement': 'Contractors, designers, and home improvement specialists',
    'care': 'Caregivers, therapists, and care professionals',
    'medicine': 'Doctors, nurses, and medical professionals',
    'gaming': 'Game developers, streamers, and esports professionals',
    'planning-management': 'Event planners, project managers, and consultants',
  };
  
  return descriptions[type] || 'Professional in this field';
}
