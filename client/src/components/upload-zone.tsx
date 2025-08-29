import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { CloudUpload, FileImage, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { EnhancementOptions } from "@/lib/types";
import { cn } from "@/lib/utils";

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  enhancements: EnhancementOptions;
  onEnhancementsChange: (enhancements: EnhancementOptions) => void;
  onGenerate: () => void;
  isProcessing: boolean;
  selectedFile: File | null;
}

export function UploadZone({
  onFileSelect,
  enhancements,
  onEnhancementsChange,
  onGenerate,
  isProcessing,
  selectedFile,
}: UploadZoneProps) {
  const [error, setError] = useState<string>("");

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: any[]) => {
      setError("");
      
      if (rejectedFiles.length > 0) {
        setError("Please upload a valid image file (JPEG, PNG, or WebP)");
        return;
      }

      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        if (file.size > 10 * 1024 * 1024) {
          setError("File size must be less than 10MB");
          return;
        }
        onFileSelect(file);
      }
    },
    [onFileSelect]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
    maxFiles: 1,
  });

  const handleEnhancementChange = (key: keyof EnhancementOptions, value: boolean) => {
    onEnhancementsChange({
      ...enhancements,
      [key]: value,
    });
  };

  return (
    <div className="sticky top-24">
      <h2 className="text-lg font-semibold mb-4 text-foreground">Upload Image</h2>

      {/* Upload Zone */}
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed border-border rounded-lg p-8 text-center bg-card hover:bg-card/80 transition-all duration-300 cursor-pointer",
          isDragActive && "border-primary bg-primary/10",
          selectedFile && "border-accent bg-accent/10"
        )}
        data-testid="upload-zone"
      >
        <input {...getInputProps()} data-testid="input-file" />
        <div className="mb-4">
          {selectedFile ? (
            <FileImage className="w-12 h-12 text-accent mx-auto mb-4" />
          ) : (
            <CloudUpload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          )}
        </div>

        {selectedFile ? (
          <div>
            <p className="text-sm text-foreground mb-2 font-medium">
              {selectedFile.name}
            </p>
            <p className="text-xs text-muted-foreground mb-4">
              {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
            </p>
            <Button 
              variant="outline" 
              size="sm"
              data-testid="button-change-file"
            >
              Change File
            </Button>
          </div>
        ) : (
          <div>
            <p className="text-sm text-muted-foreground mb-2">
              {isDragActive ? "Drop your image here" : "Drag & drop your image here"}
            </p>
            <p className="text-xs text-muted-foreground mb-4">or click to browse</p>
            <Button 
              variant="default" 
              size="sm"
              data-testid="button-choose-file"
            >
              Choose File
            </Button>
            <p className="text-xs text-muted-foreground mt-3">
              Supports JPEG, PNG, WebP (max 10MB)
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center space-x-2">
          <AlertCircle className="h-4 w-4 text-destructive" />
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      {/* Enhancement Options */}
      <div className="mt-6 space-y-4">
        <h3 className="text-md font-medium text-foreground">Enhancement Options</h3>

        <div className="space-y-3">
          <div className="flex items-center space-x-3">
            <Checkbox
              id="gradientOverlay"
              checked={enhancements.gradientOverlay}
              onCheckedChange={(checked) =>
                handleEnhancementChange("gradientOverlay", checked as boolean)
              }
              data-testid="checkbox-gradient-overlay"
            />
            <Label htmlFor="gradientOverlay" className="text-sm text-foreground cursor-pointer">
              Add gradient overlay
            </Label>
          </div>

          <div className="flex items-center space-x-3">
            <Checkbox
              id="dropShadow"
              checked={enhancements.dropShadow}
              onCheckedChange={(checked) =>
                handleEnhancementChange("dropShadow", checked as boolean)
              }
              data-testid="checkbox-drop-shadow"
            />
            <Label htmlFor="dropShadow" className="text-sm text-foreground cursor-pointer">
              Drop shadow
            </Label>
          </div>

          <div className="flex items-center space-x-3">
            <Checkbox
              id="borderFrame"
              checked={enhancements.borderFrame}
              onCheckedChange={(checked) =>
                handleEnhancementChange("borderFrame", checked as boolean)
              }
              data-testid="checkbox-border-frame"
            />
            <Label htmlFor="borderFrame" className="text-sm text-foreground cursor-pointer">
              Border frame
            </Label>
          </div>

          <div className="flex items-center space-x-3">
            <Checkbox
              id="textSpaceOverlay"
              checked={enhancements.textSpaceOverlay}
              onCheckedChange={(checked) =>
                handleEnhancementChange("textSpaceOverlay", checked as boolean)
              }
              data-testid="checkbox-text-space-overlay"
            />
            <Label htmlFor="textSpaceOverlay" className="text-sm text-foreground cursor-pointer">
              Text space overlay
            </Label>
          </div>
        </div>
      </div>

      {/* Generate Button */}
      <Button
        onClick={onGenerate}
        disabled={!selectedFile || isProcessing}
        className="w-full mt-6 bg-accent text-accent-foreground hover:bg-accent/90"
        data-testid="button-generate-posts"
      >
        {isProcessing ? (
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 border-2 border-accent-foreground/30 border-t-accent-foreground rounded-full animate-spin" />
            <span>Processing...</span>
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <CloudUpload className="h-4 w-4" />
            <span>Generate Posts</span>
          </div>
        )}
      </Button>
    </div>
  );
}
