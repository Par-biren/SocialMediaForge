import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { CloudUpload, FileImage, AlertCircle, Sparkles, Wand2, Frame, Type, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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

  const handleEnhancementChange = (key: keyof EnhancementOptions, value: boolean | string) => {
    onEnhancementsChange({
      ...enhancements,
      [key]: value,
    });
  };

  return (
    <div className="lg:sticky lg:top-28 space-y-4 sm:space-y-6">
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-gradient bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          Upload Image
        </h2>
        <p className="text-xs sm:text-sm text-muted-foreground">
          Transform your image into optimized social media posts
        </p>
      </div>

      {/* Upload Zone */}
      <Card className="overflow-hidden">
        <div
          {...getRootProps()}
          className={cn(
            "relative border-2 border-dashed border-border/50 rounded-xl p-4 sm:p-6 lg:p-8 text-center bg-gradient-to-br from-card to-card/50 hover:from-card/80 hover:to-card/60 transition-all duration-500 cursor-pointer group",
            "before:absolute before:inset-0 before:bg-gradient-to-br before:from-primary/5 before:to-accent/5 before:opacity-0 before:transition-opacity before:duration-300 hover:before:opacity-100",
            isDragActive && "border-primary/70 bg-gradient-to-br from-primary/10 to-accent/10 scale-[1.01] sm:scale-[1.02] shadow-2xl shadow-primary/20",
            selectedFile && "border-accent/70 bg-gradient-to-br from-accent/10 to-primary/10"
          )}
          data-testid="upload-zone"
        >
        <input {...getInputProps()} data-testid="input-file" />
        <div className="mb-3 sm:mb-4">
          {selectedFile ? (
            <FileImage className="w-8 h-8 sm:w-12 sm:h-12 text-accent mx-auto mb-2 sm:mb-4" />
          ) : (
            <CloudUpload className="w-8 h-8 sm:w-12 sm:h-12 text-muted-foreground mx-auto mb-2 sm:mb-4" />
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
      </Card>

      {error && (
        <div className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center space-x-2">
          <AlertCircle className="h-4 w-4 text-destructive" />
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      {/* Enhancement Options */}
      <Card className="gradient-border">
        <div className="p-6 space-y-4">
          <div className="flex items-center space-x-3">
            <Sparkles className="h-5 w-5 text-accent" />
            <h3 className="text-lg font-semibold text-gradient bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Enhancement Options
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:gap-4">
            <div className="flex items-center space-x-3 p-3 rounded-lg bg-card/50 hover:bg-card/70 transition-colors">
              <Checkbox
                id="gradientOverlay"
                checked={enhancements.gradientOverlay}
                onCheckedChange={(checked) =>
                  handleEnhancementChange("gradientOverlay", checked as boolean)
                }
                data-testid="checkbox-gradient-overlay"
              />
              <div className="flex items-center space-x-2">
                <Wand2 className="h-4 w-4 text-primary" />
                <Label htmlFor="gradientOverlay" className="text-sm text-foreground cursor-pointer font-medium">
                  Gradient overlay
                </Label>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 rounded-lg bg-card/50 hover:bg-card/70 transition-colors">
              <Checkbox
                id="dropShadow"
                checked={enhancements.dropShadow}
                onCheckedChange={(checked) =>
                  handleEnhancementChange("dropShadow", checked as boolean)
                }
                data-testid="checkbox-drop-shadow"
              />
              <div className="flex items-center space-x-2">
                <Sparkles className="h-4 w-4 text-accent" />
                <Label htmlFor="dropShadow" className="text-sm text-foreground cursor-pointer font-medium">
                  Drop shadow
                </Label>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 rounded-lg bg-card/50 hover:bg-card/70 transition-colors">
              <Checkbox
                id="borderFrame"
                checked={enhancements.borderFrame}
                onCheckedChange={(checked) =>
                  handleEnhancementChange("borderFrame", checked as boolean)
                }
                data-testid="checkbox-border-frame"
              />
              <div className="flex items-center space-x-2">
                <Frame className="h-4 w-4 text-primary" />
                <Label htmlFor="borderFrame" className="text-sm text-foreground cursor-pointer font-medium">
                  Border frame
                </Label>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 rounded-lg bg-card/50 hover:bg-card/70 transition-colors">
              <Checkbox
                id="textSpaceOverlay"
                checked={enhancements.textSpaceOverlay}
                onCheckedChange={(checked) =>
                  handleEnhancementChange("textSpaceOverlay", checked as boolean)
                }
                data-testid="checkbox-text-space-overlay"
              />
              <div className="flex items-center space-x-2">
                <Type className="h-4 w-4 text-accent" />
                <Label htmlFor="textSpaceOverlay" className="text-sm text-foreground cursor-pointer font-medium">
                  Text space overlay
                </Label>
              </div>
            </div>
          </div>
          
          {/* Fit Mode Selection */}
          <div className="space-y-3 pt-4 border-t border-border/50">
            <div className="flex items-center space-x-3">
              <Maximize2 className="h-4 w-4 text-primary" />
              <Label className="text-sm font-medium text-foreground">Image Fitting</Label>
            </div>
            <Select 
              value={enhancements.fitMode} 
              onValueChange={(value: "auto" | "contain" | "cover") => 
                handleEnhancementChange("fitMode", value)
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select fit mode" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="auto">Smart Auto (Recommended)</SelectItem>
                <SelectItem value="contain">Show Full Image</SelectItem>
                <SelectItem value="cover">Fill Frame</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {enhancements.fitMode === "auto" && "Automatically chooses the best fitting method"}
              {enhancements.fitMode === "contain" && "Shows entire image with smart background"}
              {enhancements.fitMode === "cover" && "Fills frame completely, may crop edges"}
            </p>
          </div>
        </div>
      </Card>

      {/* Generate Button */}
      <Button
        onClick={onGenerate}
        disabled={!selectedFile || isProcessing}
        className="w-full mt-4 sm:mt-6 bg-gradient-to-r from-accent to-primary text-accent-foreground hover:from-accent/90 hover:to-primary/90 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.01] sm:hover:scale-[1.02]"
        size="lg"
        data-testid="button-generate-posts"
      >
        {isProcessing ? (
          <div className="flex items-center space-x-3">
            <div className="w-5 h-5 border-2 border-accent-foreground/30 border-t-accent-foreground rounded-full animate-spin" />
            <span className="font-medium">Processing Magic...</span>
          </div>
        ) : (
          <div className="flex items-center space-x-3">
            <Sparkles className="h-5 w-5" />
            <span className="font-medium">Generate Social Posts</span>
            <Sparkles className="h-5 w-5" />
          </div>
        )}
      </Button>
    </div>
  );
}
