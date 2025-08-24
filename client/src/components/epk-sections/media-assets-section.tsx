import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Plus, 
  Trash2,
  Image as ImageIcon,
  Video,
  Play,
  Download,
  Eye,
  Upload
} from "lucide-react";
import { cn } from "@/lib/utils";
import { FileLinkInput } from "@/components/file-link-input";

interface MediaAsset {
  id: string;
  type: 'image' | 'video';
  url: string;
  title?: string;
  description?: string;
  thumbnail?: string;
}

interface MediaAssetsSectionProps {
  data: {
    assets?: MediaAsset[];
    backgroundColor?: string;
    textColor?: string;
    fontFamily?: string;
    fontSize?: number;
    backgroundImage?: string;
  };
  isEditing?: boolean;
  onUpdate?: (data: any) => void;
}

export function MediaAssetsSection({ 
  data = {}, 
  isEditing = false, 
  onUpdate 
}: MediaAssetsSectionProps) {
  const [editData, setEditData] = useState(data);
  const [selectedAsset, setSelectedAsset] = useState<MediaAsset | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  
  const assets = editData.assets || [];
  const itemsPerRow = 5;
  const rowsToShow = 3;
  const maxVisible = itemsPerRow * rowsToShow;
  
  const handleUpdate = (key: string, value: any) => {
    const newData = { ...editData, [key]: value };
    setEditData(newData);
    onUpdate?.(newData);
  };

  const addAsset = (asset: Omit<MediaAsset, 'id'>) => {
    const newAsset: MediaAsset = {
      ...asset,
      id: `asset_${Date.now()}`
    };
    const currentAssets = editData.assets || [];
    handleUpdate('assets', [...currentAssets, newAsset]);
    setIsAddDialogOpen(false);
  };

  const deleteAsset = (id: string) => {
    const currentAssets = editData.assets || [];
    const filteredAssets = currentAssets.filter(asset => asset.id !== id);
    handleUpdate('assets', filteredAssets);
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

  const AssetForm = ({ 
    onSave, 
    onCancel 
  }: { 
    onSave: (asset: Omit<MediaAsset, 'id'>) => void;
    onCancel: () => void;
  }) => {
    const [formData, setFormData] = useState({
      type: 'image' as const,
      url: '',
      title: '',
      description: '',
      thumbnail: ''
    });

    const handleSave = () => {
      if (formData.url) {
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
            <option value="image">Image</option>
            <option value="video">Video</option>
          </select>
        </div>
        
        <div>
          <FileLinkInput
            label="Media File URL *"
            value={formData.url || ''}
            onChange={(value) => setFormData(prev => ({ ...prev, url: value }))}
            accept={formData.type === 'image' ? 'image/*' : 'video/*,audio/*'}
            placeholder={`Upload ${formData.type} file or enter URL`}
            description={`Upload your ${formData.type} file from device or provide a direct URL`}
            fileType={formData.type === 'image' ? 'image' : 'video'}
          />
        </div>
        
        <div>
          <Label>Title</Label>
          <Input
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            placeholder="Optional title"
          />
        </div>
        
        <div>
          <Label>Description</Label>
          <Input
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Optional description"
          />
        </div>

        {(formData.type as string) === 'video' && (
          <div>
            <FileLinkInput
              label="Video Thumbnail"
              value={formData.thumbnail || ''}
              onChange={(value) => setFormData(prev => ({ ...prev, thumbnail: value }))}
              accept="image/*"
              placeholder="Upload thumbnail image or enter URL"
              description="Optional: Upload a custom thumbnail for your video"
              fileType="image"
            />
          </div>
        )}
        
        <div className="flex gap-2">
          <Button onClick={handleSave} disabled={!formData.url}>
            Save
          </Button>
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </div>
    );
  };

  const AssetCard = ({ asset, size = "normal" }: { asset: MediaAsset; size?: "normal" | "small" }) => (
    <div className={cn(
      "group relative aspect-square bg-gray-200 rounded-lg overflow-hidden cursor-pointer",
      size === "small" ? "h-20" : "h-full"
    )}>
      {asset.type === 'image' ? (
        <img 
          src={asset.url} 
          alt={asset.title || 'Media asset'}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="relative w-full h-full">
          {asset.thumbnail ? (
            <img 
              src={asset.thumbnail} 
              alt={asset.title || 'Video thumbnail'}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <Video className="w-8 h-8 text-white" />
            </div>
          )}
          <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
            <Play className="w-6 h-6 text-white" />
          </div>
        </div>
      )}
      
      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedAsset(asset);
              setIsViewDialogOpen(true);
            }}
          >
            <Eye className="w-4 h-4" />
          </Button>
          {isEditing && (
            <Button
              size="sm"
              variant="destructive"
              onClick={(e) => {
                e.stopPropagation();
                deleteAsset(asset.id);
              }}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );

  if (isEditing) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-5 h-5" />
              <h3 className="text-lg font-semibold">Media Assets</h3>
              <span className="text-sm text-gray-500">({assets.length} assets)</span>
            </div>
            
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Media
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Media Asset</DialogTitle>
                </DialogHeader>
                <AssetForm
                  onSave={addAsset}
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

          {/* Asset Grid */}
          {assets.length > 0 && (
            <div className="grid grid-cols-5 gap-4 mb-6">
              {assets.map((asset) => (
                <AssetCard key={asset.id} asset={asset} />
              ))}
            </div>
          )}

          {/* Preview */}
          <div className="mt-8 border-t pt-6">
            <h4 className="text-sm font-medium mb-4 text-gray-600">Preview</h4>
            <div className="p-6 border rounded-lg" style={containerStyle}>
              {assets.length > 0 ? (
                <div>
                  <h3 className="text-2xl font-bold mb-6">Media Gallery</h3>
                  <div className="grid grid-cols-5 gap-3 h-64">
                    {assets.slice(0, maxVisible).map((asset) => (
                      <AssetCard key={asset.id} asset={asset} />
                    ))}
                  </div>
                  {assets.length > maxVisible && (
                    <div className="mt-4 text-center">
                      <Button variant="outline">
                        View All ({assets.length}) Assets
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No media assets added yet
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
        {assets.length > 0 ? (
          <div>
            <h3 className="text-3xl font-bold mb-6">Media Gallery</h3>
            
            <ScrollArea className="h-80">
              <div className="grid grid-cols-5 gap-3 pr-4">
                {assets.map((asset) => (
                  <AssetCard key={asset.id} asset={asset} />
                ))}
              </div>
            </ScrollArea>
            
            {assets.length > maxVisible && (
              <div className="mt-6 text-center">
                <Button variant="outline" size="lg">
                  <Download className="w-4 h-4 mr-2" />
                  View All ({assets.length}) Assets
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-16">
            <ImageIcon className="w-20 h-20 text-gray-300 mx-auto mb-6" />
            <h3 className="text-2xl font-semibold text-gray-600 mb-3">No Media Assets Yet</h3>
            <p className="text-gray-500 text-lg">Upload images and videos to showcase your visual content</p>
          </div>
        )}
      </div>

      {/* View Asset Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>{selectedAsset?.title || 'Media Asset'}</DialogTitle>
          </DialogHeader>
          {selectedAsset && (
            <div className="space-y-4">
              {selectedAsset.type === 'image' ? (
                <img 
                  src={selectedAsset.url} 
                  alt={selectedAsset.title || 'Asset'}
                  className="w-full max-h-96 object-contain rounded"
                />
              ) : (
                <video 
                  src={selectedAsset.url} 
                  controls
                  className="w-full max-h-96 rounded"
                  poster={selectedAsset.thumbnail}
                />
              )}
              {selectedAsset.description && (
                <p className="text-gray-600">{selectedAsset.description}</p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}