import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Edit3, 
  Trash2,
  Users,
  ExternalLink,
  User
} from "lucide-react";

interface CrewMember {
  id: string;
  image?: string;
  name: string;
  role: string;
  epkLink?: string;
  description?: string;
}

interface ArtistCrewSectionProps {
  data: {
    crewMembers?: CrewMember[];
    backgroundColor?: string;
    textColor?: string;
    fontFamily?: string;
    fontSize?: number;
    backgroundImage?: string;
  };
  isEditing?: boolean;
  onUpdate?: (data: any) => void;
}

export function ArtistCrewSection({ 
  data = {}, 
  isEditing = false, 
  onUpdate 
}: ArtistCrewSectionProps) {
  const [editData, setEditData] = useState(data);
  const [selectedMember, setSelectedMember] = useState<CrewMember | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  
  const crewMembers = editData.crewMembers || [];
  
  const handleUpdate = (key: string, value: any) => {
    const newData = { ...editData, [key]: value };
    setEditData(newData);
    onUpdate?.(newData);
  };

  const addMember = (member: Omit<CrewMember, 'id'>) => {
    const newMember: CrewMember = {
      ...member,
      id: `crew_${Date.now()}`
    };
    const currentMembers = editData.crewMembers || [];
    handleUpdate('crewMembers', [...currentMembers, newMember]);
    setIsAddDialogOpen(false);
  };

  const updateMember = (id: string, updates: Partial<CrewMember>) => {
    const currentMembers = editData.crewMembers || [];
    const updatedMembers = currentMembers.map(member => 
      member.id === id ? { ...member, ...updates } : member
    );
    handleUpdate('crewMembers', updatedMembers);
    setSelectedMember(null);
  };

  const deleteMember = (id: string) => {
    const currentMembers = editData.crewMembers || [];
    const filteredMembers = currentMembers.filter(member => member.id !== id);
    handleUpdate('crewMembers', filteredMembers);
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

  const MemberForm = ({ 
    member, 
    onSave, 
    onCancel 
  }: { 
    member?: CrewMember; 
    onSave: (member: Omit<CrewMember, 'id'>) => void;
    onCancel: () => void;
  }) => {
    const [formData, setFormData] = useState({
      image: member?.image || '',
      name: member?.name || '',
      role: member?.role || '',
      epkLink: member?.epkLink || '',
      description: member?.description || ''
    });

    const handleSave = () => {
      if (formData.name && formData.role) {
        onSave(formData);
      }
    };

    return (
      <div className="space-y-4">
        <div>
          <Label>Profile Image URL</Label>
          <Input
            value={formData.image}
            onChange={(e) => setFormData(prev => ({ ...prev, image: e.target.value }))}
            placeholder="https://example.com/profile.jpg"
          />
        </div>
        
        <div>
          <Label>Name *</Label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="Crew member name"
          />
        </div>
        
        <div>
          <Label>Role *</Label>
          <Input
            value={formData.role}
            onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
            placeholder="e.g., Producer, Manager, Sound Engineer"
          />
        </div>
        
        <div>
          <Label>EPK Link</Label>
          <Input
            value={formData.epkLink}
            onChange={(e) => setFormData(prev => ({ ...prev, epkLink: e.target.value }))}
            placeholder="Link to their EPK or portfolio"
          />
        </div>
        
        <div>
          <Label>Description</Label>
          <Input
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Brief description of their contribution"
          />
        </div>
        
        <div className="flex gap-2">
          <Button onClick={handleSave} disabled={!formData.name || !formData.role}>
            Save
          </Button>
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </div>
    );
  };

  const CrewCard = ({ member }: { member: CrewMember }) => (
    <Card className="group hover:shadow-lg transition-all duration-200">
      <CardContent className="p-6 text-center">
        <div className="mb-4">
          {member.image ? (
            <img 
              src={member.image} 
              alt={member.name}
              className="w-20 h-20 rounded-full object-cover mx-auto"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center mx-auto">
              <User className="w-8 h-8 text-gray-400" />
            </div>
          )}
        </div>
        
        <h4 className="font-semibold text-lg mb-2">{member.name}</h4>
        <Badge variant="secondary" className="mb-3">{member.role}</Badge>
        
        {member.description && (
          <p className="text-sm text-gray-600 mb-4 line-clamp-2">
            {member.description}
          </p>
        )}
        
        {member.epkLink && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.open(member.epkLink, '_blank')}
            className="w-full"
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            View EPK
          </Button>
        )}
      </CardContent>
    </Card>
  );

  if (isEditing) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              <h3 className="text-lg font-semibold">Artist Crew</h3>
              <span className="text-sm text-gray-500">({crewMembers.length} members)</span>
            </div>
            
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Member
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Crew Member</DialogTitle>
                </DialogHeader>
                <MemberForm
                  onSave={addMember}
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
            {crewMembers.map((member) => (
              <Card key={member.id} className="p-4">
                <div className="flex justify-between items-start">
                  <div className="flex gap-4">
                    {member.image ? (
                      <img 
                        src={member.image} 
                        alt={member.name}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">
                        <User className="w-6 h-6 text-gray-400" />
                      </div>
                    )}
                    <div>
                      <h4 className="font-semibold">{member.name}</h4>
                      <Badge variant="secondary" className="mb-2">{member.role}</Badge>
                      {member.description && (
                        <p className="text-sm text-gray-600">{member.description}</p>
                      )}
                      {member.epkLink && (
                        <p className="text-xs text-blue-600 mt-1">Has EPK link</p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => setSelectedMember(member)}
                    >
                      <Edit3 className="w-4 h-4" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => deleteMember(member.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {selectedMember && (
            <Dialog open={!!selectedMember} onOpenChange={() => setSelectedMember(null)}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Edit Crew Member</DialogTitle>
                </DialogHeader>
                <MemberForm
                  member={selectedMember}
                  onSave={(data) => updateMember(selectedMember.id, data)}
                  onCancel={() => setSelectedMember(null)}
                />
              </DialogContent>
            </Dialog>
          )}

          {/* Preview */}
          <div className="mt-8 border-t pt-6">
            <h4 className="text-sm font-medium mb-4 text-gray-600">Preview</h4>
            <div className="p-6 border rounded-lg" style={containerStyle}>
              {crewMembers.length > 0 ? (
                <div>
                  <h3 className="text-2xl font-bold mb-6">Artist Crew</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {crewMembers.map((member) => (
                      <CrewCard key={member.id} member={member} />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No crew members added yet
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
        {crewMembers.length > 0 ? (
          <div>
            <h3 className="text-3xl font-bold mb-6">Artist Crew</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {crewMembers.map((member) => (
                <CrewCard key={member.id} member={member} />
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-16">
            <Users className="w-20 h-20 text-gray-300 mx-auto mb-6" />
            <h3 className="text-2xl font-semibold text-gray-600 mb-3">No Crew Members Yet</h3>
            <p className="text-gray-500 text-lg">Add your team members to showcase your collaborative network</p>
          </div>
        )}
      </div>
    </div>
  );
}