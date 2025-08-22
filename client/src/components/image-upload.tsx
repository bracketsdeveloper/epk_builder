import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Upload, X, Image as ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ImageUploadProps {
  onImageUpload: (url: string) => void;
  epkId: string;
  accept?: string;
  maxSize?: number;
  className?: string;
}

export function ImageUpload({ 
  onImageUpload, 
  epkId, 
  accept = 'image/*',
  maxSize = 10 * 1024 * 1024, // 10MB
  className 
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [preview, setPreview] = useState<string | null>(null);
  const { toast } = useToast();

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: 'Invalid File Type',
        description: 'Please upload an image file.',
        variant: 'destructive',
      });
      return;
    }

    // Validate file size
    if (file.size > maxSize) {
      toast({
        title: 'File Too Large',
        description: `File size must be less than ${Math.round(maxSize / 1024 / 1024)}MB.`,
        variant: 'destructive',
      });
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      // Create preview
      const previewUrl = URL.createObjectURL(file);
      setPreview(previewUrl);

      // Create form data
      const formData = new FormData();
      formData.append('file', file);
      formData.append('epkId', epkId);

      // Upload with progress tracking
      const xhr = new XMLHttpRequest();
      
      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) {
          const progress = Math.round((event.loaded / event.total) * 100);
          setUploadProgress(progress);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 201) {
          const response = JSON.parse(xhr.responseText);
          onImageUpload(response.url);
          toast({
            title: 'Upload Successful',
            description: 'Image uploaded successfully!',
          });
        } else {
          throw new Error(`Upload failed with status: ${xhr.status}`);
        }
        setUploading(false);
        setUploadProgress(0);
      });

      xhr.addEventListener('error', () => {
        throw new Error('Upload failed');
      });

      xhr.open('POST', '/api/media/upload');
      xhr.send(formData);

    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: 'Upload Failed',
        description: 'Failed to upload image. Please try again.',
        variant: 'destructive',
      });
      setUploading(false);
      setUploadProgress(0);
      setPreview(null);
    }
  }, [epkId, maxSize, onImageUpload, toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { [accept]: [] },
    maxFiles: 1,
    disabled: uploading,
  });

  const clearPreview = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
      setPreview(null);
    }
  };

  return (
    <Card className={cn('w-full', className)}>
      <CardContent className="p-6">
        {preview ? (
          <div className="relative">
            <img
              src={preview}
              alt="Preview"
              className="w-full h-48 object-cover rounded-lg"
            />
            <Button
              variant="destructive"
              size="sm"
              className="absolute top-2 right-2"
              onClick={clearPreview}
              disabled={uploading}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div
            {...getRootProps()}
            className={cn(
              'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors',
              isDragActive
                ? 'border-primary bg-primary/5'
                : 'border-muted-foreground/25 hover:border-muted-foreground/50',
              uploading && 'cursor-not-allowed opacity-50'
            )}
          >
            <input {...getInputProps()} />
            <div className="mx-auto w-12 h-12 text-muted-foreground mb-4">
              {uploading ? (
                <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              ) : (
                <Upload className="w-12 h-12" />
              )}
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium">
                {uploading
                  ? 'Uploading...'
                  : isDragActive
                  ? 'Drop the image here'
                  : 'Drag and drop an image, or click to browse'}
              </p>
              <p className="text-xs text-muted-foreground">
                Supports JPG, PNG, GIF, WebP up to {Math.round(maxSize / 1024 / 1024)}MB
              </p>
            </div>
          </div>
        )}

        {uploading && (
          <div className="mt-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span>Uploading...</span>
              <span>{uploadProgress}%</span>
            </div>
            <Progress value={uploadProgress} className="w-full" />
          </div>
        )}

        {!preview && !uploading && (
          <div className="mt-4">
            <Button
              onClick={() => (document.querySelector('input[type="file"]') as HTMLInputElement)?.click()}
              variant="outline"
              className="w-full"
            >
              <ImageIcon className="w-4 h-4 mr-2" />
              Choose Image
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
