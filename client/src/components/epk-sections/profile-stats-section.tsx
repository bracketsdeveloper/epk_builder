import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Heart, 
  Share2, 
  Instagram, 
  Twitter, 
  Youtube, 
  Music, 
  Users,
  Calendar,
  Eye,
  TrendingUp,
  Tag,
  X,
  Plus
} from "lucide-react";
import { cn } from "@/lib/utils";
import { FileLinkInput } from "@/components/file-link-input";

interface ProfileStatsSectionProps {
  data: {
    artStyle?: string;
    likes?: number;
    sends?: number;
    tags?: string[];
    socialMedia?: {
      instagram?: string;
      spotify?: string;
      youtube?: string;
      tiktok?: string;
      soundcloud?: string;
      patreon?: string;
    };
    longBio?: string;
    hireRange?: {
      min?: number;
      max?: number;
      currency?: string;
    };
    experienceYears?: number;
    epkViews?: number;
    artistCrewPax?: number;
    backgroundColor?: string;
    textColor?: string;
    fontFamily?: string;
    fontSize?: number;
    backgroundImage?: string;
  };
  isEditing?: boolean;
  onUpdate?: (data: any) => void;
  onLike?: () => void;
  onShare?: () => void;
}

export function ProfileStatsSection({ 
  data = {}, 
  isEditing = false, 
  onUpdate,
  onLike,
  onShare 
}: ProfileStatsSectionProps) {
  const [editData, setEditData] = useState(data);
  const [newTag, setNewTag] = useState('');
  
  const handleUpdate = (key: string, value: any) => {
    const newData = { ...editData, [key]: value };
    setEditData(newData);
    onUpdate?.(newData);
  };

  const handleNestedUpdate = (parent: string, key: string, value: any) => {
    const parentData = editData[parent as keyof typeof editData] as Record<string, any> || {};
    const newData = {
      ...editData,
      [parent]: {
        ...parentData,
        [key]: value
      }
    };
    setEditData(newData);
    onUpdate?.(newData);
  };

  const addTag = () => {
    if (newTag.trim()) {
      const currentTags = editData.tags || [];
      handleUpdate('tags', [...currentTags, newTag.trim()]);
      setNewTag('');
    }
  };

  const removeTag = (index: number) => {
    const currentTags = editData.tags || [];
    handleUpdate('tags', currentTags.filter((_, i) => i !== index));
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

  const socialIcons = {
    instagram: Instagram,
    spotify: Music,
    youtube: Youtube,
    tiktok: Music,
    soundcloud: Music,
    patreon: Heart,
  };

  if (isEditing) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-5 h-5" />
            <h3 className="text-lg font-semibold">Profile Stats Section</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Column 1 */}
            <div className="space-y-4">
              <div>
                <Label>Art Style</Label>
                <Input
                  value={editData.artStyle || ''}
                  onChange={(e) => handleUpdate('artStyle', e.target.value)}
                  placeholder="e.g., Contemporary, Classical, Hip-Hop"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Experience (Years)</Label>
                  <Input
                    type="number"
                    value={editData.experienceYears || ''}
                    onChange={(e) => handleUpdate('experienceYears', parseInt(e.target.value) || 0)}
                    placeholder="5"
                  />
                </div>
                <div>
                  <Label>Artist Crew Size</Label>
                  <Input
                    type="number"
                    value={editData.artistCrewPax || ''}
                    onChange={(e) => handleUpdate('artistCrewPax', parseInt(e.target.value) || 0)}
                    placeholder="4"
                  />
                </div>
              </div>

              <div>
                <Label>Hire Range</Label>
                <div className="grid grid-cols-3 gap-2">
                  <Input
                    type="number"
                    value={editData.hireRange?.min || ''}
                    onChange={(e) => handleNestedUpdate('hireRange', 'min', parseInt(e.target.value) || 0)}
                    placeholder="Min"
                  />
                  <Input
                    type="number"
                    value={editData.hireRange?.max || ''}
                    onChange={(e) => handleNestedUpdate('hireRange', 'max', parseInt(e.target.value) || 0)}
                    placeholder="Max"
                  />
                  <Input
                    value={editData.hireRange?.currency || 'USD'}
                    onChange={(e) => handleNestedUpdate('hireRange', 'currency', e.target.value)}
                    placeholder="USD"
                  />
                </div>
              </div>

              <div>
                <Label>Tags</Label>
                <div className="flex gap-2 mb-2">
                  <Input
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="Add a tag"
                    onKeyPress={(e) => e.key === 'Enter' && addTag()}
                  />
                  <Button type="button" onClick={addTag} size="sm">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(editData.tags || []).map((tag, index) => (
                    <Badge key={index} variant="secondary" className="flex items-center gap-1">
                      {tag}
                      <X 
                        className="w-3 h-3 cursor-pointer" 
                        onClick={() => removeTag(index)}
                      />
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            {/* Column 2 */}
            <div className="space-y-4">
              <div>
                <Label>Long Bio</Label>
                <Textarea
                  value={editData.longBio || ''}
                  onChange={(e) => handleUpdate('longBio', e.target.value)}
                  placeholder="Detailed description of your artistic journey..."
                  rows={4}
                />
              </div>

              <div>
                <Label>Social Media Links</Label>
                <div className="space-y-3">
                  <Input
                    value={editData.socialMedia?.instagram || ''}
                    onChange={(e) => handleNestedUpdate('socialMedia', 'instagram', e.target.value)}
                    placeholder="Instagram URL"
                  />
                  <Input
                    value={editData.socialMedia?.spotify || ''}
                    onChange={(e) => handleNestedUpdate('socialMedia', 'spotify', e.target.value)}
                    placeholder="Spotify URL"
                  />
                  <Input
                    value={editData.socialMedia?.youtube || ''}
                    onChange={(e) => handleNestedUpdate('socialMedia', 'youtube', e.target.value)}
                    placeholder="YouTube URL"
                  />
                  <Input
                    value={editData.socialMedia?.tiktok || ''}
                    onChange={(e) => handleNestedUpdate('socialMedia', 'tiktok', e.target.value)}
                    placeholder="TikTok URL"
                  />
                  <Input
                    value={editData.socialMedia?.soundcloud || ''}
                    onChange={(e) => handleNestedUpdate('socialMedia', 'soundcloud', e.target.value)}
                    placeholder="SoundCloud URL"
                  />
                  <Input
                    value={editData.socialMedia?.patreon || ''}
                    onChange={(e) => handleNestedUpdate('socialMedia', 'patreon', e.target.value)}
                    placeholder="Patreon URL"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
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
            </div>
          </div>

          {/* Preview */}
          <div className="mt-8 border-t pt-6">
            <h4 className="text-sm font-medium mb-4 text-gray-600">Preview</h4>
            <div className="p-6 border rounded-lg" style={containerStyle}>
              {/* Preview content rendering */}
              <div className="space-y-6">
                {/* Row 1 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-2">Art Style</h4>
                    <Badge>{editData.artStyle || 'Not specified'}</Badge>
                  </div>
                  <div className="flex gap-4">
                    <div className="text-center">
                      <div className="flex items-center gap-1 text-red-500">
                        <Heart className="w-4 h-4" />
                        <span className="font-semibold">{editData.likes || 0}</span>
                      </div>
                      <p className="text-xs text-gray-500">Likes</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center gap-1 text-blue-500">
                        <Share2 className="w-4 h-4" />
                        <span className="font-semibold">{editData.sends || 0}</span>
                      </div>
                      <p className="text-xs text-gray-500">Shares</p>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Tags */}
                {(editData.tags || []).length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2">Tags</h4>
                    <div className="flex flex-wrap gap-2">
                      {(editData.tags || []).map((tag, index) => (
                        <Badge key={index} variant="outline">{tag}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full p-6" style={containerStyle}>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Row 1: Art Style and Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold mb-2 text-sm text-gray-600">Art Style</h4>
            <Badge className="text-base px-3 py-1">
              {editData.artStyle || 'Not specified'}
            </Badge>
          </div>
          <div className="flex justify-end gap-6">
            <button 
              onClick={onLike}
              className="flex items-center gap-2 text-red-500 hover:text-red-600 transition-colors"
            >
              <Heart className="w-5 h-5" />
              <span className="font-semibold">{editData.likes || 0}</span>
              <span className="text-sm text-gray-500">Likes</span>
            </button>
            <button 
              onClick={onShare}
              className="flex items-center gap-2 text-blue-500 hover:text-blue-600 transition-colors"
            >
              <Share2 className="w-5 h-5" />
              <span className="font-semibold">{editData.sends || 0}</span>
              <span className="text-sm text-gray-500">Shares</span>
            </button>
          </div>
        </div>

        <Separator />

        {/* Row 2: Tags */}
        {(editData.tags || []).length > 0 && (
          <div>
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <Tag className="w-4 h-4" />
              Tags
            </h4>
            <div className="flex flex-wrap gap-2">
              {(editData.tags || []).map((tag, index) => (
                <Badge key={index} variant="outline" className="text-sm">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <Separator />

        {/* Row 3: Social Media */}
        {editData.socialMedia && Object.values(editData.socialMedia).some(Boolean) && (
          <div>
            <h4 className="font-semibold mb-3">Connect</h4>
            <div className="flex flex-wrap gap-4">
              {Object.entries(editData.socialMedia).map(([platform, url]) => {
                if (!url) return null;
                const IconComponent = socialIcons[platform as keyof typeof socialIcons];
                return (
                  <a
                    key={platform}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
                  >
                    <IconComponent className="w-5 h-5" />
                    <span className="capitalize">{platform}</span>
                  </a>
                );
              })}
            </div>
          </div>
        )}

        <Separator />

        {/* Row 4: Long Bio */}
        {editData.longBio && (
          <div>
            <h4 className="font-semibold mb-3">About</h4>
            <p className="text-gray-700 leading-relaxed">
              {editData.longBio}
            </p>
          </div>
        )}

        <Separator />

        {/* Row 5: Professional Info */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {editData.hireRange && (editData.hireRange.min || editData.hireRange.max) && (
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {editData.hireRange.min && editData.hireRange.max 
                  ? `$${editData.hireRange.min}-$${editData.hireRange.max}`
                  : editData.hireRange.min 
                    ? `$${editData.hireRange.min}+`
                    : `$${editData.hireRange.max}`
                }
              </div>
              <p className="text-sm text-gray-500">Hire Range</p>
            </div>
          )}
          
          {editData.experienceYears && (
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600 flex items-center justify-center gap-1">
                <Calendar className="w-5 h-5" />
                {editData.experienceYears}
              </div>
              <p className="text-sm text-gray-500">Years Experience</p>
            </div>
          )}
          
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600 flex items-center justify-center gap-1">
              <Eye className="w-5 h-5" />
              {editData.epkViews || 0}
            </div>
            <p className="text-sm text-gray-500">EPK Views (30 days)</p>
          </div>
          
          {editData.artistCrewPax && (
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600 flex items-center justify-center gap-1">
                <Users className="w-5 h-5" />
                {editData.artistCrewPax}
              </div>
              <p className="text-sm text-gray-500">Crew Members</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}