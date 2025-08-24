import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Calendar, 
  MapPin, 
  Plus, 
  Edit3, 
  Trash2,
  Upload,
  Music,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";

interface GigExperience {
  id: string;
  eventPhoto?: string;
  eventName: string;
  eventDate: string;
  location: string;
  description?: string;
}

interface GigExperienceSectionProps {
  data: {
    experiences?: GigExperience[];
    backgroundColor?: string;
    textColor?: string;
    fontFamily?: string;
    fontSize?: number;
    backgroundImage?: string;
  };
  isEditing?: boolean;
  onUpdate?: (data: any) => void;
}

export function GigExperienceSection({ 
  data = {}, 
  isEditing = false, 
  onUpdate 
}: GigExperienceSectionProps) {
  const [editData, setEditData] = useState(data);
  const [selectedExperience, setSelectedExperience] = useState<GigExperience | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [scrollPosition, setScrollPosition] = useState(0);
  
  const experiences = editData.experiences || [];
  const maxExperiences = 12;
  
  const handleUpdate = (key: string, value: any) => {
    const newData = { ...editData, [key]: value };
    setEditData(newData);
    onUpdate?.(newData);
  };

  const addExperience = (experience: Omit<GigExperience, 'id'>) => {
    const newExperience: GigExperience = {
      ...experience,
      id: `exp_${Date.now()}`
    };
    const currentExperiences = editData.experiences || [];
    if (currentExperiences.length < maxExperiences) {
      handleUpdate('experiences', [...currentExperiences, newExperience]);
    }
    setIsAddDialogOpen(false);
  };

  const updateExperience = (id: string, updates: Partial<GigExperience>) => {
    const currentExperiences = editData.experiences || [];
    const updatedExperiences = currentExperiences.map(exp => 
      exp.id === id ? { ...exp, ...updates } : exp
    );
    handleUpdate('experiences', updatedExperiences);
    setSelectedExperience(null);
  };

  const deleteExperience = (id: string) => {
    const currentExperiences = editData.experiences || [];
    const filteredExperiences = currentExperiences.filter(exp => exp.id !== id);
    handleUpdate('experiences', filteredExperiences);
  };

  const scrollLeft = () => {
    setScrollPosition(Math.max(0, scrollPosition - 300));
  };

  const scrollRight = () => {
    const maxScroll = Math.max(0, (experiences.length * 320) - 900);
    setScrollPosition(Math.min(maxScroll, scrollPosition + 300));
  };

  const containerStyle = {
    backgroundColor: editData.backgroundColor || 'transparent',
    backgroundImage: editData.backgroundImage ? `url(${editData.backgroundImage})` : 'none',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    color: editData.textColor || 'inherit',
    fontFamily: editData.fontFamily || 'inherit',
    fontSize: editData.fontSize ? `${editData.fontSize}px` : 'inherit',
  };

  const ExperienceForm = ({ 
    experience, 
    onSave, 
    onCancel 
  }: { 
    experience?: GigExperience; 
    onSave: (exp: Omit<GigExperience, 'id'>) => void;
    onCancel: () => void;
  }) => {
    const [formData, setFormData] = useState({
      eventPhoto: experience?.eventPhoto || '',
      eventName: experience?.eventName || '',
      eventDate: experience?.eventDate || '',
      location: experience?.location || '',
      description: experience?.description || ''
    });

    const handleSave = () => {
      if (formData.eventName && formData.eventDate && formData.location) {
        onSave(formData);
      }
    };

    return (
      <div className="space-y-4">
        <div>
          <Label>Event Photo URL</Label>
          <Input
            value={formData.eventPhoto}
            onChange={(e) => setFormData(prev => ({ ...prev, eventPhoto: e.target.value }))}
            placeholder="https://example.com/photo.jpg"
          />
        </div>
        
        <div>
          <Label>Event Name *</Label>
          <Input
            value={formData.eventName}
            onChange={(e) => setFormData(prev => ({ ...prev, eventName: e.target.value }))}
            placeholder="Concert at Madison Square Garden"
          />
        </div>
        
        <div>
          <Label>Event Date *</Label>
          <Input
            type="date"
            value={formData.eventDate}
            onChange={(e) => setFormData(prev => ({ ...prev, eventDate: e.target.value }))}
          />
        </div>
        
        <div>
          <Label>Location *</Label>
          <Input
            value={formData.location}
            onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
            placeholder="New York, NY"
          />
        </div>
        
        <div>
          <Label>Description</Label>
          <Textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Brief description of the event..."
            rows={3}
          />
        </div>
        
        <div className="flex gap-2">
          <Button onClick={handleSave} disabled={!formData.eventName || !formData.eventDate || !formData.location}>
            Save
          </Button>
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </div>
    );
  };

  if (isEditing) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Music className="w-5 h-5" />
              <h3 className="text-lg font-semibold">Gig Experience</h3>
              <span className="text-sm text-gray-500">({experiences.length}/{maxExperiences})</span>
            </div>
            
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button disabled={experiences.length >= maxExperiences}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Experience
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Gig Experience</DialogTitle>
                </DialogHeader>
                <ExperienceForm
                  onSave={addExperience}
                  onCancel={() => setIsAddDialogOpen(false)}
                />
              </DialogContent>
            </Dialog>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <Label>Background Color</Label>
              <Input
                type="color"
                value={editData.backgroundColor || '#ffffff'}
                onChange={(e) => handleUpdate('backgroundColor', e.target.value)}
              />
            </div>
            <div>
              <Label>Text Color</Label>
              <Input
                type="color"
                value={editData.textColor || '#000000'}
                onChange={(e) => handleUpdate('textColor', e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-4">
            {experiences.map((experience) => (
              <Card key={experience.id} className="p-4">
                <div className="flex justify-between items-start">
                  <div className="flex gap-4">
                    {experience.eventPhoto ? (
                      <img 
                        src={experience.eventPhoto} 
                        alt={experience.eventName}
                        className="w-16 h-16 object-cover rounded"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center">
                        <Upload className="w-6 h-6 text-gray-400" />
                      </div>
                    )}
                    <div>
                      <h4 className="font-semibold">{experience.eventName}</h4>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(experience.eventDate).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {experience.location}
                        </div>
                      </div>
                      {experience.description && (
                        <p className="text-sm text-gray-600 mt-1">{experience.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => setSelectedExperience(experience)}
                    >
                      <Edit3 className="w-4 h-4" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => deleteExperience(experience.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {selectedExperience && (
            <Dialog open={!!selectedExperience} onOpenChange={() => setSelectedExperience(null)}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Edit Experience</DialogTitle>
                </DialogHeader>
                <ExperienceForm
                  experience={selectedExperience}
                  onSave={(data) => updateExperience(selectedExperience.id, data)}
                  onCancel={() => setSelectedExperience(null)}
                />
              </DialogContent>
            </Dialog>
          )}

          {/* Preview */}
          <div className="mt-8 border-t pt-6">
            <h4 className="text-sm font-medium mb-4 text-gray-600">Preview</h4>
            <div className="p-6 border rounded-lg" style={containerStyle}>
              {experiences.length > 0 ? (
                <div className="relative">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-2xl font-bold">Gig Experience</h3>
                    {experiences.length > 3 && (
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={scrollLeft}>
                          <ChevronLeft className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={scrollRight}>
                          <ChevronRight className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                  
                  <div className="overflow-hidden">
                    <div 
                      className="flex gap-4 transition-transform duration-300"
                      style={{ transform: `translateX(-${scrollPosition}px)` }}
                    >
                      {experiences.slice(0, maxExperiences).map((experience) => (
                        <Card key={experience.id} className="min-w-[300px] p-4">
                          {experience.eventPhoto ? (
                            <img 
                              src={experience.eventPhoto} 
                              alt={experience.eventName}
                              className="w-full h-32 object-cover rounded mb-3"
                            />
                          ) : (
                            <div className="w-full h-32 bg-gray-200 rounded mb-3 flex items-center justify-center">
                              <Music className="w-8 h-8 text-gray-400" />
                            </div>
                          )}
                          <h4 className="font-semibold mb-2">{experience.eventName}</h4>
                          <div className="space-y-1 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {new Date(experience.eventDate).toLocaleDateString()}
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              {experience.location}
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No gig experiences added yet
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full p-6" style={containerStyle}>
      <div className="max-w-6xl mx-auto">
        {experiences.length > 0 ? (
          <div className="relative">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold">Gig Experience</h3>
              {experiences.length > 3 && (
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={scrollLeft}>
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={scrollRight}>
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
            
            <ScrollArea className="w-full">
              <div 
                className="flex gap-4 pb-4"
                style={{ 
                  transform: `translateX(-${scrollPosition}px)`,
                  transition: 'transform 0.3s ease'
                }}
              >
                {experiences.slice(0, maxExperiences).map((experience) => (
                  <Card key={experience.id} className="min-w-[300px] hover:shadow-lg transition-shadow">
                    <CardContent className="p-4">
                      {experience.eventPhoto ? (
                        <img 
                          src={experience.eventPhoto} 
                          alt={experience.eventName}
                          className="w-full h-40 object-cover rounded mb-4"
                        />
                      ) : (
                        <div className="w-full h-40 bg-gray-200 rounded mb-4 flex items-center justify-center">
                          <Music className="w-12 h-12 text-gray-400" />
                        </div>
                      )}
                      
                      <h4 className="font-semibold text-lg mb-3">{experience.eventName}</h4>
                      
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-gray-600">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(experience.eventDate).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}</span>
                        </div>
                        
                        <div className="flex items-center gap-2 text-gray-600">
                          <MapPin className="w-4 h-4" />
                          <span>{experience.location}</span>
                        </div>
                      </div>
                      
                      {experience.description && (
                        <p className="text-sm text-gray-600 mt-3 line-clamp-2">
                          {experience.description}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </div>
        ) : (
          <div className="text-center py-12">
            <Music className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No Gig Experience Yet</h3>
            <p className="text-gray-500">Add your performance history to showcase your experience</p>
          </div>
        )}
      </div>
    </div>
  );
}