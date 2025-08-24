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
  Building,
  ExternalLink,
  Award
} from "lucide-react";

interface Affiliation {
  id: string;
  image?: string;
  name: string;
  role: string;
  link?: string;
  description?: string;
  type?: 'company' | 'organization' | 'label' | 'venue' | 'other';
}

interface AffiliationsSectionProps {
  data: {
    affiliations?: Affiliation[];
    backgroundColor?: string;
    textColor?: string;
    fontFamily?: string;
    fontSize?: number;
    backgroundImage?: string;
  };
  isEditing?: boolean;
  onUpdate?: (data: any) => void;
}

export function AffiliationsSection({ 
  data = {}, 
  isEditing = false, 
  onUpdate 
}: AffiliationsSectionProps) {
  const [editData, setEditData] = useState(data);
  const [selectedAffiliation, setSelectedAffiliation] = useState<Affiliation | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  
  const affiliations = editData.affiliations || [];
  
  const handleUpdate = (key: string, value: any) => {
    const newData = { ...editData, [key]: value };
    setEditData(newData);
    onUpdate?.(newData);
  };

  const addAffiliation = (affiliation: Omit<Affiliation, 'id'>) => {
    const newAffiliation: Affiliation = {
      ...affiliation,
      id: `affiliation_${Date.now()}`
    };
    const currentAffiliations = editData.affiliations || [];
    handleUpdate('affiliations', [...currentAffiliations, newAffiliation]);
    setIsAddDialogOpen(false);
  };

  const updateAffiliation = (id: string, updates: Partial<Affiliation>) => {
    const currentAffiliations = editData.affiliations || [];
    const updatedAffiliations = currentAffiliations.map(affiliation => 
      affiliation.id === id ? { ...affiliation, ...updates } : affiliation
    );
    handleUpdate('affiliations', updatedAffiliations);
    setSelectedAffiliation(null);
  };

  const deleteAffiliation = (id: string) => {
    const currentAffiliations = editData.affiliations || [];
    const filteredAffiliations = currentAffiliations.filter(affiliation => affiliation.id !== id);
    handleUpdate('affiliations', filteredAffiliations);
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

  const getTypeColor = (type?: string) => {
    switch (type) {
      case 'company': return 'bg-blue-100 text-blue-800';
      case 'organization': return 'bg-green-100 text-green-800';
      case 'label': return 'bg-purple-100 text-purple-800';
      case 'venue': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const AffiliationForm = ({ 
    affiliation, 
    onSave, 
    onCancel 
  }: { 
    affiliation?: Affiliation; 
    onSave: (affiliation: Omit<Affiliation, 'id'>) => void;
    onCancel: () => void;
  }) => {
    const [formData, setFormData] = useState({
      image: affiliation?.image || '',
      name: affiliation?.name || '',
      role: affiliation?.role || '',
      link: affiliation?.link || '',
      description: affiliation?.description || '',
      type: affiliation?.type || 'other' as const
    });

    const handleSave = () => {
      if (formData.name && formData.role) {
        onSave(formData);
      }
    };

    return (
      <div className="space-y-4">
        <div>
          <Label>Type</Label>
          <select
            value={formData.type}
            onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
            className="w-full p-2 border rounded"
          >
            <option value="company">Company</option>
            <option value="organization">Organization</option>
            <option value="label">Record Label</option>
            <option value="venue">Venue</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <Label>Logo/Image URL</Label>
          <Input
            value={formData.image}
            onChange={(e) => setFormData(prev => ({ ...prev, image: e.target.value }))}
            placeholder="https://example.com/logo.jpg"
          />
        </div>
        
        <div>
          <Label>Name *</Label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="Organization name"
          />
        </div>
        
        <div>
          <Label>Your Role *</Label>
          <Input
            value={formData.role}
            onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
            placeholder="e.g., Member, Artist, Partner, Collaborator"
          />
        </div>
        
        <div>
          <Label>Website/Link</Label>
          <Input
            value={formData.link}
            onChange={(e) => setFormData(prev => ({ ...prev, link: e.target.value }))}
            placeholder="https://website.com"
          />
        </div>
        
        <div>
          <Label>Description</Label>
          <Input
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Brief description of the affiliation"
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

  const AffiliationCard = ({ affiliation }: { affiliation: Affiliation }) => (
    <Card className="group hover:shadow-lg transition-all duration-200">
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            {affiliation.image ? (
              <img 
                src={affiliation.image} 
                alt={affiliation.name}
                className="w-16 h-16 rounded-lg object-cover"
              />
            ) : (
              <div className="w-16 h-16 rounded-lg bg-gray-200 flex items-center justify-center">
                <Building className="w-8 h-8 text-gray-400" />
              </div>
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h4 className="font-semibold text-lg truncate">{affiliation.name}</h4>
                <Badge variant="secondary" className="mt-1">{affiliation.role}</Badge>
              </div>
              {affiliation.type && (
                <Badge className={`text-xs ${getTypeColor(affiliation.type)}`}>
                  {affiliation.type.charAt(0).toUpperCase() + affiliation.type.slice(1)}
                </Badge>
              )}
            </div>
            
            {affiliation.description && (
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {affiliation.description}
              </p>
            )}
            
            {affiliation.link && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(affiliation.link, '_blank')}
                className="w-full"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Visit Website
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (isEditing) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5" />
              <h3 className="text-lg font-semibold">Affiliations</h3>
              <span className="text-sm text-gray-500">({affiliations.length} affiliations)</span>
            </div>
            
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Affiliation
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Affiliation</DialogTitle>
                </DialogHeader>
                <AffiliationForm
                  onSave={addAffiliation}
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
            {affiliations.map((affiliation) => (
              <Card key={affiliation.id} className="p-4">
                <div className="flex justify-between items-start">
                  <div className="flex gap-4">
                    {affiliation.image ? (
                      <img 
                        src={affiliation.image} 
                        alt={affiliation.name}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-gray-200 flex items-center justify-center">
                        <Building className="w-6 h-6 text-gray-400" />
                      </div>
                    )}
                    <div>
                      <h4 className="font-semibold">{affiliation.name}</h4>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary">{affiliation.role}</Badge>
                        {affiliation.type && (
                          <Badge className={`text-xs ${getTypeColor(affiliation.type)}`}>
                            {affiliation.type}
                          </Badge>
                        )}
                      </div>
                      {affiliation.description && (
                        <p className="text-sm text-gray-600">{affiliation.description}</p>
                      )}
                      {affiliation.link && (
                        <p className="text-xs text-blue-600 mt-1">Has website link</p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => setSelectedAffiliation(affiliation)}
                    >
                      <Edit3 className="w-4 h-4" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => deleteAffiliation(affiliation.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {selectedAffiliation && (
            <Dialog open={!!selectedAffiliation} onOpenChange={() => setSelectedAffiliation(null)}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Edit Affiliation</DialogTitle>
                </DialogHeader>
                <AffiliationForm
                  affiliation={selectedAffiliation}
                  onSave={(data) => updateAffiliation(selectedAffiliation.id, data)}
                  onCancel={() => setSelectedAffiliation(null)}
                />
              </DialogContent>
            </Dialog>
          )}

          {/* Preview */}
          <div className="mt-8 border-t pt-6">
            <h4 className="text-sm font-medium mb-4 text-gray-600">Preview</h4>
            <div className="p-6 border rounded-lg" style={containerStyle}>
              {affiliations.length > 0 ? (
                <div>
                  <h3 className="text-2xl font-bold mb-6">Affiliations</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {affiliations.map((affiliation) => (
                      <AffiliationCard key={affiliation.id} affiliation={affiliation} />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No affiliations added yet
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
        {affiliations.length > 0 ? (
          <div>
            <h3 className="text-3xl font-bold mb-6">Affiliations</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {affiliations.map((affiliation) => (
                <AffiliationCard key={affiliation.id} affiliation={affiliation} />
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-16">
            <Award className="w-20 h-20 text-gray-300 mx-auto mb-6" />
            <h3 className="text-2xl font-semibold text-gray-600 mb-3">No Affiliations Yet</h3>
            <p className="text-gray-500 text-lg">Add organizations, labels, and companies you're associated with</p>
          </div>
        )}
      </div>
    </div>
  );
}