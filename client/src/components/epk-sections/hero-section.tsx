import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Settings, Upload, Link, LayoutTemplate } from "lucide-react";
import { cn } from "@/lib/utils";
import { FileLinkInput } from "@/components/file-link-input";

interface HeroSectionProps {
  data: {
    mode?: 'left-image' | 'right-image' | 'row-wise';
    image?: string;
    imageShape?: 'circle' | 'square';
    stageName?: string;
    artForm?: string;
    shortBio?: string;
    buttonText?: string;
    buttonLink?: string;
    buttonTarget?: string;
    backgroundColor?: string;
    textColor?: string;
    fontFamily?: string;
    fontSize?: number;
    backgroundImage?: string;
  };
  isEditing?: boolean;
  onUpdate?: (data: any) => void;
}

export function HeroSection({ data = {}, isEditing = false, onUpdate }: HeroSectionProps) {
  const [editData, setEditData] = useState(data);
  
  const handleUpdate = (key: string, value: any) => {
    const newData = { ...editData, [key]: value };
    setEditData(newData);
    onUpdate?.(newData);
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

  const ImageComponent = () => (
    <div className="flex justify-center mb-6 md:mb-0">
      {editData.image ? (
        <img
          src={editData.image}
          alt={editData.stageName || 'Profile'}
          className={cn(
            "w-48 h-48 md:w-64 md:h-64 object-cover",
            editData.imageShape === 'circle' ? 'rounded-full' : 'rounded-lg'
          )}
        />
      ) : (
        <div className={cn(
          "w-48 h-48 md:w-64 md:h-64 bg-gray-200 flex items-center justify-center text-gray-500",
          editData.imageShape === 'circle' ? 'rounded-full' : 'rounded-lg'
        )}>
          <Upload className="w-12 h-12" />
        </div>
      )}
    </div>
  );

  const ContentComponent = () => (
    <div className="flex-1 text-center md:text-left">
      <h1 className="text-4xl md:text-6xl font-bold mb-4">
        {editData.stageName || 'Your Stage Name'}
      </h1>
      <Badge className="mb-4 text-lg px-4 py-2">
        {editData.artForm || 'Your Art Form'}
      </Badge>
      <p className="text-lg md:text-xl text-gray-600 mb-6 leading-relaxed">
        {editData.shortBio || 'Tell your story in a few compelling sentences that capture who you are as an artist...'}
      </p>
      {(editData.buttonText || editData.buttonLink) && (
        <Button
          size="lg"
          className="px-8 py-3 text-lg"
          onClick={() => {
            if (editData.buttonLink) {
              if (editData.buttonTarget === 'external') {
                window.open(editData.buttonLink, '_blank');
              } else {
                // Handle internal navigation or component targeting
                console.log('Navigate to:', editData.buttonLink);
              }
            }
          }}
        >
          {editData.buttonText || 'Learn More'}
        </Button>
      )}
    </div>
  );

  const renderLayout = () => {
    switch (editData.mode) {
      case 'right-image':
        return (
          <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12">
            <ContentComponent />
            <ImageComponent />
          </div>
        );
      case 'row-wise':
        return (
          <div className="flex flex-col items-center text-center space-y-8">
            <ImageComponent />
            <ContentComponent />
          </div>
        );
      default: // 'left-image'
        return (
          <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12">
            <ImageComponent />
            <ContentComponent />
          </div>
        );
    }
  };

  if (isEditing) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <LayoutTemplate className="w-5 h-5" />
            <h3 className="text-lg font-semibold">Hero Section</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Layout Mode Selection */}
            <div className="space-y-4">
              <div>
                <Label>Layout Mode</Label>
                <Select
                  value={editData.mode || 'left-image'}
                  onValueChange={(value) => handleUpdate('mode', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="left-image">Left Image, Right Content</SelectItem>
                    <SelectItem value="right-image">Right Image, Left Content</SelectItem>
                    <SelectItem value="row-wise">Row-wise Layout</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Image Shape</Label>
                <Select
                  value={editData.imageShape || 'square'}
                  onValueChange={(value) => handleUpdate('imageShape', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="square">Square</SelectItem>
                    <SelectItem value="circle">Circle</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Stage Name</Label>
                <Input
                  value={editData.stageName || ''}
                  onChange={(e) => handleUpdate('stageName', e.target.value)}
                  placeholder="Your stage name"
                />
              </div>

              <div>
                <Label>Art Form</Label>
                <Input
                  value={editData.artForm || ''}
                  onChange={(e) => handleUpdate('artForm', e.target.value)}
                  placeholder="e.g., Musician, Artist, Performer"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label>Short Bio</Label>
                <Textarea
                  value={editData.shortBio || ''}
                  onChange={(e) => handleUpdate('shortBio', e.target.value)}
                  placeholder="Brief description about yourself"
                  rows={3}
                />
              </div>

              <div>
                <Label>Button Text</Label>
                <Input
                  value={editData.buttonText || ''}
                  onChange={(e) => handleUpdate('buttonText', e.target.value)}
                  placeholder="e.g., View Portfolio, Contact Me"
                />
              </div>

              <div>
                <Label>Button Link</Label>
                <Input
                  value={editData.buttonLink || ''}
                  onChange={(e) => handleUpdate('buttonLink', e.target.value)}
                  placeholder="URL or component target"
                />
              </div>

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

            {/* Image Upload Section */}
            <div className="col-span-full">
              <FileLinkInput
                label="Profile Image"
                value={editData.image || ''}
                onChange={(value) => handleUpdate('image', value)}
                accept="image/*"
                placeholder="Upload your profile image or enter image URL"
                description="Upload a high-quality profile image for your hero section"
                fileType="image"
              />
            </div>

            {/* Background Image Upload Section */}
            <div className="col-span-full">
              <FileLinkInput
                label="Background Image"
                value={editData.backgroundImage || ''}
                onChange={(value) => handleUpdate('backgroundImage', value)}
                accept="image/*"
                placeholder="Upload background image or enter image URL"
                description="Optional background image for your hero section"
                fileType="image"
              />
            </div>
          </div>

          {/* Preview */}
          <div className="mt-8 border-t pt-6">
            <h4 className="text-sm font-medium mb-4 text-gray-600">Preview</h4>
            <div className="p-6 border rounded-lg" style={containerStyle}>
              {renderLayout()}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full p-6 md:p-12" style={containerStyle}>
      {renderLayout()}
    </div>
  );
}