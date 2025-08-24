import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Edit3, 
  Trash2,
  Play,
  Pause,
  Volume2,
  Image as ImageIcon,
  FileText,
  Music,
  Video,
  Calendar,
  Building,
  Star,
  ArrowUp,
  ArrowDown
} from "lucide-react";
import { cn } from "@/lib/utils";
import { FileLinkInput } from "@/components/file-link-input";

interface WorkSample {
  id: string;
  type: 'audio' | 'video' | 'image' | 'text';
  sampleName: string;
  dateOfRelease: string;
  label?: string;
  url?: string;
  content?: string;
  thumbnail?: string;
  isTopWork?: boolean;
}

interface MyWorksSectionProps {
  data: {
    works?: WorkSample[];
    backgroundColor?: string;
    textColor?: string;
    fontFamily?: string;
    fontSize?: number;
    backgroundImage?: string;
  };
  isEditing?: boolean;
  onUpdate?: (data: any) => void;
}

export function MyWorksSection({ 
  data = {}, 
  isEditing = false, 
  onUpdate 
}: MyWorksSectionProps) {
  const [editData, setEditData] = useState(data);
  const [selectedWork, setSelectedWork] = useState<WorkSample | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  
  const works = editData.works || [];
  
  const handleUpdate = (key: string, value: any) => {
    const newData = { ...editData, [key]: value };
    setEditData(newData);
    onUpdate?.(newData);
  };

  const addWork = (work: Omit<WorkSample, 'id'>) => {
    const newWork: WorkSample = {
      ...work,
      id: `work_${Date.now()}`
    };
    const currentWorks = editData.works || [];
    handleUpdate('works', [...currentWorks, newWork]);
    setIsAddDialogOpen(false);
  };

  const updateWork = (id: string, updates: Partial<WorkSample>) => {
    const currentWorks = editData.works || [];
    const updatedWorks = currentWorks.map(work => 
      work.id === id ? { ...work, ...updates } : work
    );
    handleUpdate('works', updatedWorks);
    setSelectedWork(null);
  };

  const deleteWork = (id: string) => {
    const currentWorks = editData.works || [];
    const filteredWorks = currentWorks.filter(work => work.id !== id);
    handleUpdate('works', filteredWorks);
  };

  const toggleTopWork = (id: string) => {
    const currentWorks = editData.works || [];
    const updatedWorks = currentWorks.map(work => 
      work.id === id ? { ...work, isTopWork: !work.isTopWork } : work
    );
    handleUpdate('works', updatedWorks);
  };

  const moveWork = (id: string, direction: 'up' | 'down') => {
    const currentWorks = editData.works || [];
    const currentIndex = currentWorks.findIndex(work => work.id === id);
    if (currentIndex === -1) return;

    const newWorks = [...currentWorks];
    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    
    if (targetIndex >= 0 && targetIndex < newWorks.length) {
      [newWorks[currentIndex], newWorks[targetIndex]] = [newWorks[targetIndex], newWorks[currentIndex]];
      handleUpdate('works', newWorks);
    }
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

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'audio': return Music;
      case 'video': return Video;
      case 'image': return ImageIcon;
      case 'text': return FileText;
      default: return FileText;
    }
  };

  const WorkForm = ({ 
    work, 
    onSave, 
    onCancel 
  }: { 
    work?: WorkSample; 
    onSave: (work: Omit<WorkSample, 'id'>) => void;
    onCancel: () => void;
  }) => {
    const [formData, setFormData] = useState({
      type: work?.type || 'audio' as const,
      sampleName: work?.sampleName || '',
      dateOfRelease: work?.dateOfRelease || '',
      label: work?.label || '',
      url: work?.url || '',
      content: work?.content || '',
      thumbnail: work?.thumbnail || '',
      isTopWork: work?.isTopWork || false
    });

    const handleSave = () => {
      if (formData.sampleName && formData.dateOfRelease) {
        onSave(formData);
      }
    };

    return (
      <div className="space-y-4">
        <div>
          <Label>Type *</Label>
          <Select
            value={formData.type}
            onValueChange={(value) => setFormData(prev => ({ ...prev, type: value as any }))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="audio">Audio Track</SelectItem>
              <SelectItem value="video">Video</SelectItem>
              <SelectItem value="image">Image</SelectItem>
              <SelectItem value="text">Text/Document</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div>
          <Label>Sample Name *</Label>
          <Input
            value={formData.sampleName}
            onChange={(e) => setFormData(prev => ({ ...prev, sampleName: e.target.value }))}
            placeholder="Name of the work"
          />
        </div>
        
        <div>
          <Label>Date of Release *</Label>
          <Input
            type="date"
            value={formData.dateOfRelease}
            onChange={(e) => setFormData(prev => ({ ...prev, dateOfRelease: e.target.value }))}
          />
        </div>
        
        <div>
          <Label>Label/Publisher</Label>
          <Input
            value={formData.label}
            onChange={(e) => setFormData(prev => ({ ...prev, label: e.target.value }))}
            placeholder="Record label, publisher, etc."
          />
        </div>

        {(formData.type === 'audio' || formData.type === 'video') && (
          <div>
            <Label>Media URL</Label>
            <Input
              value={formData.url}
              onChange={(e) => setFormData(prev => ({ ...prev, url: e.target.value }))}
              placeholder="https://example.com/media.mp3"
            />
          </div>
        )}

        {formData.type === 'image' && (
          <div>
            <Label>Image URL</Label>
            <Input
              value={formData.url}
              onChange={(e) => setFormData(prev => ({ ...prev, url: e.target.value }))}
              placeholder="https://example.com/image.jpg"
            />
          </div>
        )}

        {formData.type === 'text' && (
          <div>
            <Label>Text Content</Label>
            <Textarea
              value={formData.content}
              onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
              placeholder="Text content or description"
              rows={4}
            />
          </div>
        )}

        <div>
          <Label>Thumbnail URL (Optional)</Label>
          <Input
            value={formData.thumbnail}
            onChange={(e) => setFormData(prev => ({ ...prev, thumbnail: e.target.value }))}
            placeholder="https://example.com/thumbnail.jpg"
          />
        </div>

        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="topWork"
            checked={formData.isTopWork}
            onChange={(e) => setFormData(prev => ({ ...prev, isTopWork: e.target.checked }))}
            className="rounded"
          />
          <Label htmlFor="topWork">Set as Top Work (featured prominently)</Label>
        </div>
        
        <div className="flex gap-2">
          <Button onClick={handleSave} disabled={!formData.sampleName || !formData.dateOfRelease}>
            Save
          </Button>
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </div>
    );
  };

  const WorkCard = ({ work, isTop = false }: { work: WorkSample; isTop?: boolean }) => {
    const IconComponent = getTypeIcon(work.type);
    
    return (
      <Card className={cn(
        "group hover:shadow-lg transition-all duration-200",
        isTop ? "h-80" : "h-52"
      )}>
        <CardContent className="p-0 h-full">
          <div className="relative h-full">
            {/* Media Display */}
            <div className={cn("relative overflow-hidden rounded-t-lg", isTop ? "h-48" : "h-28")}>
              {work.type === 'image' && work.url ? (
                <img 
                  src={work.url} 
                  alt={work.sampleName}
                  className="w-full h-full object-cover"
                />
              ) : work.thumbnail ? (
                <img 
                  src={work.thumbnail} 
                  alt={work.sampleName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                  <IconComponent className={cn("text-white", isTop ? "w-16 h-16" : "w-8 h-8")} />
                </div>
              )}
              
              {/* Play button for audio/video */}
              {(work.type === 'audio' || work.type === 'video') && work.url && (
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 flex items-center justify-center transition-all">
                  <Button
                    size="lg"
                    className="opacity-0 group-hover:opacity-100 transition-opacity bg-white text-black hover:bg-gray-100"
                    onClick={() => setPlayingId(playingId === work.id ? null : work.id)}
                  >
                    {playingId === work.id ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                  </Button>
                </div>
              )}

              {/* Top work badge */}
              {work.isTopWork && (
                <Badge className="absolute top-2 right-2 bg-yellow-500 text-black">
                  <Star className="w-3 h-3 mr-1" />
                  Top Work
                </Badge>
              )}
            </div>

            {/* Content */}
            <div className="p-4">
              <h4 className={cn("font-semibold line-clamp-2 mb-2", isTop ? "text-lg" : "text-base")}>
                {work.sampleName}
              </h4>
              
              <div className="space-y-1 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <span>{new Date(work.dateOfRelease).toLocaleDateString()}</span>
                </div>
                {work.label && (
                  <div className="flex items-center gap-1">
                    <Building className="w-3 h-3" />
                    <span className="line-clamp-1">{work.label}</span>
                  </div>
                )}
              </div>

              {work.type === 'text' && work.content && !isTop && (
                <p className="text-xs text-gray-500 mt-2 line-clamp-2">
                  {work.content}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (isEditing) {
    return (
      <Card className="w-full">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Music className="w-5 h-5" />
              <h3 className="text-lg font-semibold">My Works</h3>
              <span className="text-sm text-gray-500">({works.length} works)</span>
            </div>
            
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Work
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Add Work Sample</DialogTitle>
                </DialogHeader>
                <WorkForm
                  onSave={addWork}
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
            {works.map((work, index) => (
              <Card key={work.id} className="p-4">
                <div className="flex justify-between items-start">
                  <div className="flex gap-4 flex-1">
                    <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center">
                      {(() => {
                        const IconComponent = getTypeIcon(work.type);
                        return <IconComponent className="w-6 h-6 text-gray-400" />;
                      })()}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold">{work.sampleName}</h4>
                        {work.isTopWork && (
                          <Badge variant="secondary" className="text-xs">
                            <Star className="w-3 h-3 mr-1" />
                            Top Work
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600 mb-1">
                        <span>{new Date(work.dateOfRelease).toLocaleDateString()}</span>
                        {work.label && <span>{work.label}</span>}
                        <Badge variant="outline" className="text-xs">{work.type}</Badge>
                      </div>
                      {work.content && (
                        <p className="text-sm text-gray-600 line-clamp-2">{work.content}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => moveWork(work.id, 'up')}
                      disabled={index === 0}
                    >
                      <ArrowUp className="w-4 h-4" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => moveWork(work.id, 'down')}
                      disabled={index === works.length - 1}
                    >
                      <ArrowDown className="w-4 h-4" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => toggleTopWork(work.id)}
                    >
                      <Star className={cn("w-4 h-4", work.isTopWork && "fill-yellow-400 text-yellow-400")} />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => setSelectedWork(work)}
                    >
                      <Edit3 className="w-4 h-4" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => deleteWork(work.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {selectedWork && (
            <Dialog open={!!selectedWork} onOpenChange={() => setSelectedWork(null)}>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Edit Work</DialogTitle>
                </DialogHeader>
                <WorkForm
                  work={selectedWork}
                  onSave={(data) => updateWork(selectedWork.id, data)}
                  onCancel={() => setSelectedWork(null)}
                />
              </DialogContent>
            </Dialog>
          )}

          {/* Preview */}
          <div className="mt-8 border-t pt-6">
            <h4 className="text-sm font-medium mb-4 text-gray-600">Preview</h4>
            <div className="p-6 border rounded-lg" style={containerStyle}>
              {works.length > 0 ? (
                <div>
                  <h3 className="text-2xl font-bold mb-6">My Works</h3>
                  <div className="space-y-6">
                    {/* Top Works */}
                    {works.filter(w => w.isTopWork).length > 0 && (
                      <div>
                        <h4 className="text-lg font-semibold mb-4">Featured Works</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {works.filter(w => w.isTopWork).map(work => (
                            <WorkCard key={work.id} work={work} isTop={true} />
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {/* Regular Works */}
                    {works.filter(w => !w.isTopWork).length > 0 && (
                      <div>
                        <h4 className="text-lg font-semibold mb-4">All Works</h4>
                        <ScrollArea className="h-80">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {works.filter(w => !w.isTopWork).map(work => (
                              <WorkCard key={work.id} work={work} />
                            ))}
                          </div>
                        </ScrollArea>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No works added yet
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
        {works.length > 0 ? (
          <div className="space-y-8">
            <h3 className="text-3xl font-bold">My Works</h3>
            
            {/* Top Works Section */}
            {works.filter(w => w.isTopWork).length > 0 && (
              <div>
                <h4 className="text-xl font-semibold mb-6 flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500" />
                  Featured Works
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {works.filter(w => w.isTopWork).map(work => (
                    <WorkCard key={work.id} work={work} isTop={true} />
                  ))}
                </div>
              </div>
            )}
            
            {/* All Works Section */}
            {works.filter(w => !w.isTopWork).length > 0 && (
              <div>
                <h4 className="text-xl font-semibold mb-6">All Works</h4>
                <ScrollArea className="h-96">
                  <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 pr-4">
                    {works.filter(w => !w.isTopWork).map(work => (
                      <WorkCard key={work.id} work={work} />
                    ))}
                  </div>
                </ScrollArea>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-16">
            <Music className="w-20 h-20 text-gray-300 mx-auto mb-6" />
            <h3 className="text-2xl font-semibold text-gray-600 mb-3">No Works Yet</h3>
            <p className="text-gray-500 text-lg">Showcase your creative portfolio by adding your work samples</p>
          </div>
        )}
      </div>
    </div>
  );
}