import { useState, useRef, useCallback } from 'react';
import ReactCrop, { type Crop, type PixelCrop, centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Upload, Loader2, Trash2, Image as ImageIcon, Crop as CropIcon, RotateCcw, Sun, Contrast, Palette } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface ImageUploaderProps {
  value?: string;
  onChange: (url: string) => void;
  folder: string;
  maxSizeKB?: number;
  aspectRatio?: 'square' | 'landscape' | 'auto';
  placeholder?: string;
  previewHeight?: string;
  accept?: string;
  enableCrop?: boolean;
  cropAspect?: number;
}

interface ImageAdjustments {
  brightness: number;
  contrast: number;
  saturation: number;
}

const DEFAULT_ADJUSTMENTS: ImageAdjustments = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
};

function centerAspectCrop(
  mediaWidth: number,
  mediaHeight: number,
  aspect: number
): Crop {
  return centerCrop(
    makeAspectCrop(
      {
        unit: '%',
        width: 90,
      },
      aspect,
      mediaWidth,
      mediaHeight
    ),
    mediaWidth,
    mediaHeight
  );
}

function getFilterStyle(adjustments: ImageAdjustments): string {
  return `brightness(${adjustments.brightness}%) contrast(${adjustments.contrast}%) saturate(${adjustments.saturation}%)`;
}

async function getCroppedImg(
  image: HTMLImageElement,
  crop: PixelCrop,
  adjustments: ImageAdjustments
): Promise<Blob> {
  const canvas = document.createElement('canvas');
  const scaleX = image.naturalWidth / image.width;
  const scaleY = image.naturalHeight / image.height;
  
  canvas.width = crop.width * scaleX;
  canvas.height = crop.height * scaleY;
  
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('No 2d context');
  }

  // Apply filters
  ctx.filter = getFilterStyle(adjustments);

  ctx.drawImage(
    image,
    crop.x * scaleX,
    crop.y * scaleY,
    crop.width * scaleX,
    crop.height * scaleY,
    0,
    0,
    canvas.width,
    canvas.height
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Canvas is empty'));
        }
      },
      'image/jpeg',
      0.9
    );
  });
}

export function ImageUploader({
  value,
  onChange,
  folder,
  maxSizeKB = 2048,
  aspectRatio = 'auto',
  placeholder = 'Upload Image',
  previewHeight = 'h-20',
  accept = 'image/*',
  enableCrop = true,
  cropAspect,
}: ImageUploaderProps) {
  const { user } = useAuth();
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [showCropDialog, setShowCropDialog] = useState(false);
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [adjustments, setAdjustments] = useState<ImageAdjustments>(DEFAULT_ADJUSTMENTS);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const pendingFileRef = useRef<File | null>(null);

  const defaultAspect = cropAspect || (aspectRatio === 'square' ? 1 : aspectRatio === 'landscape' ? 16 / 9 : undefined);

  const onImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const { width, height } = e.currentTarget;
    if (defaultAspect) {
      setCrop(centerAspectCrop(width, height, defaultAspect));
    } else {
      setCrop({
        unit: '%',
        x: 5,
        y: 5,
        width: 90,
        height: 90,
      });
    }
  }, [defaultAspect]);

  const resetAdjustments = () => {
    setAdjustments(DEFAULT_ADJUSTMENTS);
  };

  const uploadFile = useCallback(async (file: File | Blob, originalFileName?: string) => {
    if (!user) {
      toast.error('Please sign in to upload');
      return;
    }

    setIsUploading(true);

    try {
      const fileExt = originalFileName?.split('.').pop() || 'jpg';
      const fileName = `${user.id}/${folder}-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('funnel-assets')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('funnel-assets')
        .getPublicUrl(fileName);

      onChange(publicUrl);
      toast.success('Image uploaded successfully');
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error('Failed to upload image');
    } finally {
      setIsUploading(false);
    }
  }, [user, folder, onChange]);

  const handleFileSelect = useCallback(async (file: File) => {
    if (!user) {
      toast.error('Please sign in to upload');
      return;
    }

    if (!file.type.startsWith('image/') && !file.name.endsWith('.ico')) {
      toast.error('Please upload an image file');
      return;
    }

    if (file.size > maxSizeKB * 1024) {
      toast.error(`File size must be less than ${maxSizeKB >= 1024 ? `${maxSizeKB / 1024}MB` : `${maxSizeKB}KB`}`);
      return;
    }

    // For .ico files or if cropping is disabled, upload directly
    if (file.name.endsWith('.ico') || !enableCrop) {
      await uploadFile(file, file.name);
      return;
    }

    // Show crop dialog
    pendingFileRef.current = file;
    setAdjustments(DEFAULT_ADJUSTMENTS);
    const reader = new FileReader();
    reader.onload = () => {
      setImageToCrop(reader.result as string);
      setShowCropDialog(true);
    };
    reader.readAsDataURL(file);
  }, [user, maxSizeKB, enableCrop, uploadFile]);

  const handleCropComplete = useCallback(async () => {
    if (!imgRef.current || !completedCrop || !pendingFileRef.current) {
      toast.error('Please select a crop area');
      return;
    }

    try {
      const croppedBlob = await getCroppedImg(imgRef.current, completedCrop, adjustments);
      await uploadFile(croppedBlob, pendingFileRef.current.name);
      setShowCropDialog(false);
      setImageToCrop(null);
      pendingFileRef.current = null;
    } catch (error) {
      console.error('Crop error:', error);
      toast.error('Failed to crop image');
    }
  }, [completedCrop, adjustments, uploadFile]);

  const handleSkipCrop = useCallback(async () => {
    if (!pendingFileRef.current) return;
    await uploadFile(pendingFileRef.current, pendingFileRef.current.name);
    setShowCropDialog(false);
    setImageToCrop(null);
    pendingFileRef.current = null;
  }, [uploadFile]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  }, [handleFileSelect]);

  const handleRemove = () => {
    onChange('');
  };

  const hasAdjustments = 
    adjustments.brightness !== 100 || 
    adjustments.contrast !== 100 || 
    adjustments.saturation !== 100;

  if (value) {
    return (
      <div 
        className={cn(
          "rounded-lg overflow-hidden border bg-muted/30",
          aspectRatio === 'landscape' && "aspect-video"
        )}
      >
        <div className={cn(
          "relative",
          aspectRatio !== 'landscape' && previewHeight
        )}>
          <img 
            src={value} 
            alt="Preview" 
            className={cn(
              "object-contain",
              aspectRatio === 'landscape' ? "w-full h-full object-cover" : `${previewHeight} mx-auto p-2`
            )}
            onError={(e) => (e.currentTarget.style.display = 'none')}
          />
        </div>
        <div className="flex items-center justify-end gap-2 p-2 border-t bg-background/50">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
          >
            {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Replace'}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRemove}
            className="text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept={accept}
          className="hidden"
        />
      </div>
    );
  }

  return (
    <>
      <div
        className={cn(
          "border-2 border-dashed rounded-lg transition-colors cursor-pointer",
          isDragging 
            ? "border-primary bg-primary/5" 
            : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/30",
          previewHeight
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="flex flex-col items-center justify-center h-full gap-2 p-4">
          {isUploading ? (
            <>
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Uploading...</span>
            </>
          ) : (
            <>
              {isDragging ? (
                <ImageIcon className="h-6 w-6 text-primary" />
              ) : (
                <Upload className="h-6 w-6 text-muted-foreground" />
              )}
              <span className="text-sm text-muted-foreground text-center">
                {isDragging ? 'Drop image here' : placeholder}
              </span>
              <span className="text-xs text-muted-foreground/70">
                or click to browse
              </span>
            </>
          )}
        </div>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept={accept}
          className="hidden"
        />
      </div>

      {/* Crop Dialog */}
      <Dialog open={showCropDialog} onOpenChange={setShowCropDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CropIcon className="h-5 w-5" />
              Edit Image
            </DialogTitle>
          </DialogHeader>
          
          <div className="flex flex-col lg:flex-row gap-4 flex-1 min-h-0 overflow-hidden">
            {/* Image Preview */}
            <div className="flex-1 flex justify-center items-center overflow-auto min-h-[200px]">
              {imageToCrop && (
                <ReactCrop
                  crop={crop}
                  onChange={(_, percentCrop) => setCrop(percentCrop)}
                  onComplete={(c) => setCompletedCrop(c)}
                  aspect={defaultAspect}
                  className="max-w-full"
                >
                  <img
                    ref={imgRef}
                    src={imageToCrop}
                    alt="Crop preview"
                    onLoad={onImageLoad}
                    className="max-w-full max-h-[40vh] object-contain"
                    style={{ filter: getFilterStyle(adjustments) }}
                  />
                </ReactCrop>
              )}
            </div>

            {/* Adjustments Panel */}
            <div className="w-full lg:w-56 space-y-4 p-4 bg-muted/30 rounded-lg shrink-0">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium">Adjustments</h4>
                {hasAdjustments && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={resetAdjustments}
                    className="h-7 px-2 text-xs"
                  >
                    <RotateCcw className="h-3 w-3 mr-1" />
                    Reset
                  </Button>
                )}
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs flex items-center gap-1.5">
                      <Sun className="h-3.5 w-3.5" />
                      Brightness
                    </Label>
                    <span className="text-xs text-muted-foreground w-8 text-right">
                      {adjustments.brightness}%
                    </span>
                  </div>
                  <Slider
                    value={[adjustments.brightness]}
                    onValueChange={([value]) => setAdjustments(prev => ({ ...prev, brightness: value }))}
                    min={0}
                    max={200}
                    step={1}
                    className="w-full"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs flex items-center gap-1.5">
                      <Contrast className="h-3.5 w-3.5" />
                      Contrast
                    </Label>
                    <span className="text-xs text-muted-foreground w-8 text-right">
                      {adjustments.contrast}%
                    </span>
                  </div>
                  <Slider
                    value={[adjustments.contrast]}
                    onValueChange={([value]) => setAdjustments(prev => ({ ...prev, contrast: value }))}
                    min={0}
                    max={200}
                    step={1}
                    className="w-full"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs flex items-center gap-1.5">
                      <Palette className="h-3.5 w-3.5" />
                      Saturation
                    </Label>
                    <span className="text-xs text-muted-foreground w-8 text-right">
                      {adjustments.saturation}%
                    </span>
                  </div>
                  <Slider
                    value={[adjustments.saturation]}
                    onValueChange={([value]) => setAdjustments(prev => ({ ...prev, saturation: value }))}
                    min={0}
                    max={200}
                    step={1}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="flex gap-2 sm:gap-0 mt-4">
            <Button variant="outline" onClick={handleSkipCrop} disabled={isUploading}>
              Skip Editing
            </Button>
            <Button onClick={handleCropComplete} disabled={isUploading || !completedCrop}>
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Uploading...
                </>
              ) : (
                'Apply & Upload'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
