import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Upload, 
  Link as LinkIcon, 
  FileText, 
  Image as ImageIcon,
  Video,
  Music,
  Check,
  X,
  Loader2
} from "lucide-react";

interface FileLinkInputProps {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  accept?: string;
  placeholder?: string;
  description?: string;
  fileType?: 'image' | 'video' | 'audio' | 'document' | 'any';
}

export function FileLinkInput({
  label,
  value = '',
  onChange,
  accept = 'image/*',
  placeholder = 'Enter URL or upload file',
  description,
  fileType = 'any'
}: FileLinkInputProps) {
  const [activeTab, setActiveTab] = useState<'link' | 'upload'>('link');
  const [linkValue, setLinkValue] = useState(value);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string>('');
  const { toast } = useToast();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData,
        // Don't set Content-Type for FormData, let browser set it with boundary
      });
      
      if (!response.ok) {
        throw new Error('Upload failed');
      }
      return response.json();
    },
    onSuccess: (data) => {
      const fileUrl = `${window.location.origin}${data.url}`;
      setUploadedUrl(fileUrl);
      onChange(fileUrl);
      toast({
        title: "File uploaded successfully",
        description: "Your file has been uploaded and is ready to use.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload file. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleFileUpload = () => {
    if (selectedFile) {
      uploadMutation.mutate(selectedFile);
    }
  };

  const handleLinkSubmit = () => {
    if (linkValue.trim()) {
      onChange(linkValue.trim());
      toast({
        title: "Link added",
        description: "Your link has been saved successfully.",
      });
    }
  };

  const handleClear = () => {
    setLinkValue('');
    setSelectedFile(null);
    setUploadedUrl('');
    onChange('');
  };

  const getFileIcon = () => {
    switch (fileType) {
      case 'image': return <ImageIcon className="w-4 h-4" />;
      case 'video': return <Video className="w-4 h-4" />;
      case 'audio': return <Music className="w-4 h-4" />;
      case 'document': return <FileText className="w-4 h-4" />;
      default: return <Upload className="w-4 h-4" />;
    }
  };

  const isValidUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium">{label}</Label>
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
      
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'link' | 'upload')}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="link" className="flex items-center gap-2">
            <LinkIcon className="w-4 h-4" />
            Link
          </TabsTrigger>
          <TabsTrigger value="upload" className="flex items-center gap-2">
            {getFileIcon()}
            Upload
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="link" className="space-y-3">
          <div className="flex gap-2">
            <Input
              value={linkValue}
              onChange={(e) => setLinkValue(e.target.value)}
              placeholder={placeholder}
              className="flex-1"
            />
            <Button 
              size="sm" 
              onClick={handleLinkSubmit}
              disabled={!linkValue.trim() || !isValidUrl(linkValue.trim())}
            >
              <Check className="w-4 h-4" />
            </Button>
            {value && (
              <Button size="sm" variant="outline" onClick={handleClear}>
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
          {linkValue && !isValidUrl(linkValue) && (
            <p className="text-xs text-destructive">Please enter a valid URL</p>
          )}
        </TabsContent>
        
        <TabsContent value="upload" className="space-y-3">
          <div className="space-y-3">
            <Input
              type="file"
              accept={accept}
              onChange={handleFileSelect}
              className="file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
            />
            
            {selectedFile && (
              <div className="flex items-center gap-2 p-3 bg-muted rounded-md">
                {getFileIcon()}
                <span className="text-sm font-medium">{selectedFile.name}</span>
                <span className="text-xs text-muted-foreground">
                  ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                </span>
                <Button 
                  size="sm" 
                  onClick={handleFileUpload}
                  disabled={uploadMutation.isPending}
                  className="ml-auto"
                >
                  {uploadMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload
                    </>
                  )}
                </Button>
              </div>
            )}
            
            {uploadedUrl && (
              <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-md">
                <Check className="w-4 h-4 text-green-600" />
                <span className="text-sm text-green-700">File uploaded successfully</span>
                <Button size="sm" variant="outline" onClick={handleClear} className="ml-auto">
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
      
      {/* Preview current value */}
      {value && (
        <div className="p-3 bg-muted rounded-md">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">Current:</span>
            <a 
              href={value} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-xs text-primary hover:underline truncate flex-1"
            >
              {value}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}