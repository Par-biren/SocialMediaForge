import { useState } from "react";
import { Download, Eye, Copy, Music } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SocialMediaFormat, PLATFORM_CONFIGS } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface FormatPreviewProps {
  format: SocialMediaFormat;
  postId: string;
  preview?: string;
  onDownload: (platform: string) => void;
  isDownloading?: boolean;
  captions?: {
    caption: string; 
    hashtags: string; 
    songSuggestion: string;
  } | null;
}

export function FormatPreview({
  format,
  postId,
  preview,
  onDownload,
  isDownloading = false,
  captions,
}: FormatPreviewProps) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const { toast } = useToast();

  const config = PLATFORM_CONFIGS[format.platform];
  if (!config) return null;

  const aspectRatio = config.aspectRatio[0] / config.aspectRatio[1];
  const isVertical = aspectRatio < 1;
  const isSquare = aspectRatio === 1;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: `${label} copied to clipboard`,
    });
  };

  return (
    <Card className="format-card bg-card border border-border p-4 hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <i className={cn(config.icon, "text-lg", config.color)} />
          <span className="font-medium text-sm text-foreground">{config.name}</span>
        </div>
        <Badge variant="secondary" className="text-xs">
          {config.dimensions}
        </Badge>
      </div>

      <div
        className={cn(
          "preview-image bg-muted rounded-lg mb-3 flex items-center justify-center overflow-hidden relative",
          isSquare && "aspect-square",
          isVertical && "aspect-[9/16]",
          !isSquare && !isVertical && "aspect-[1200/628]"
        )}
        data-testid={`preview-${format.platform}`}
      >
        {preview && !imageError ? (
          <>
            <img
              src={preview}
              alt={`${config.name} preview`}
              className={cn(
                "w-full h-full object-cover rounded-lg transition-opacity duration-300",
                imageLoaded ? "opacity-100" : "opacity-0"
              )}
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
            />
            {!imageLoaded && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center text-muted-foreground p-4">
            <Eye className="h-8 w-8 mb-2" />
            <p className="text-xs text-center">
              {imageError ? "Preview unavailable" : "Processing..."}
            </p>
          </div>
        )}
      </div>

      {/* Captions Section */}
      {captions && (
        <div className="space-y-3 mb-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Caption</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(captions.caption, "Caption")}
                className="h-6 w-6 p-0"
              >
                <Copy className="h-3 w-3" />
              </Button>
            </div>
            <p className="text-xs text-foreground bg-muted p-2 rounded text-left">
              {captions.caption}
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Hashtags</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(captions.hashtags, "Hashtags")}
                className="h-6 w-6 p-0"
              >
                <Copy className="h-3 w-3" />
              </Button>
            </div>
            <p className="text-xs text-primary bg-muted p-2 rounded text-left">
              {captions.hashtags}
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                <Music className="h-3 w-3" />
                Song
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(captions.songSuggestion, "Song suggestion")}
                className="h-6 w-6 p-0"
              >
                <Copy className="h-3 w-3" />
              </Button>
            </div>
            <p className="text-xs text-accent bg-muted p-2 rounded text-left">
              {captions.songSuggestion}
            </p>
          </div>
        </div>
      )}

      <Button
        onClick={() => onDownload(format.platform)}
        disabled={isDownloading || !preview}
        className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/80"
        size="sm"
        data-testid={`button-download-${format.platform}`}
      >
        {isDownloading ? (
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 border-2 border-secondary-foreground/30 border-t-secondary-foreground rounded-full animate-spin" />
            <span>Downloading...</span>
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <Download className="h-4 w-4" />
            <span>Download JPG</span>
          </div>
        )}
      </Button>
    </Card>
  );
}
