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
    <Card className="format-card group bg-gradient-to-br from-card to-card/80 border border-border/50 p-3 sm:p-4 lg:p-6 hover:border-primary/50 transition-all duration-500 hover:shadow-2xl hover:shadow-primary/10 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <div className="flex items-center space-x-2 sm:space-x-3">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center group-hover:from-primary/30 group-hover:to-accent/30 transition-colors">
            <i className={cn(config.icon, "text-sm sm:text-lg", config.color)} />
          </div>
          <div>
            <span className="font-semibold text-foreground text-sm sm:text-base">{config.name}</span>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {format.width} × {format.height}
            </p>
          </div>
        </div>
        <Badge variant="secondary" className="text-xs px-2 sm:px-3 py-0.5 sm:py-1 bg-primary/10 text-primary border-primary/20">
          {config.aspectRatio[0]}:{config.aspectRatio[1]}
        </Badge>
      </div>

      <div
        className={cn(
          "preview-image bg-gradient-to-br from-muted to-muted/50 rounded-xl mb-3 sm:mb-4 flex items-center justify-center overflow-hidden relative group-hover:shadow-lg transition-shadow",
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
                "w-full h-full object-cover rounded-xl transition-all duration-500 group-hover:scale-105",
                imageLoaded ? "opacity-100" : "opacity-0"
              )}
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
            />
            {!imageLoaded && (
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/5 to-accent/5">
                <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center text-muted-foreground p-6 bg-gradient-to-br from-primary/5 to-accent/5">
            <Eye className="h-12 w-12 mb-3 text-primary/50" />
            <p className="text-sm text-center font-medium">
              {imageError ? "Preview unavailable" : "Processing..."}
            </p>
          </div>
        )}
      </div>

      {/* Captions Section */}
      {captions && (
        <div className="space-y-2 sm:space-y-3 mb-3 sm:mb-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Caption</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => copyToClipboard(captions.caption, "Caption")}
                className="h-5 w-5 sm:h-6 sm:w-6 p-0 flex-shrink-0"
              >
                <Copy className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
              </Button>
            </div>
            <p className="text-xs text-foreground bg-muted p-2 rounded text-left leading-relaxed break-words">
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
                className="h-5 w-5 sm:h-6 sm:w-6 p-0 flex-shrink-0"
              >
                <Copy className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
              </Button>
            </div>
            <p className="text-xs text-primary bg-muted p-2 rounded text-left leading-relaxed break-words">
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
                className="h-5 w-5 sm:h-6 sm:w-6 p-0 flex-shrink-0"
              >
                <Copy className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
              </Button>
            </div>
            <p className="text-xs text-accent bg-muted p-2 rounded text-left leading-relaxed break-words">
              {captions.songSuggestion}
            </p>
          </div>
        </div>
      )}

      <Button
        onClick={() => onDownload(format.platform)}
        disabled={isDownloading || !preview}
        className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/80 text-xs sm:text-sm"
        size="sm"
        data-testid={`button-download-${format.platform}`}
      >
        {isDownloading ? (
          <div className="flex items-center space-x-1 sm:space-x-2">
            <div className="w-3 h-3 sm:w-4 sm:h-4 border-2 border-secondary-foreground/30 border-t-secondary-foreground rounded-full animate-spin" />
            <span className="hidden sm:inline">Downloading...</span>
            <span className="sm:hidden">...</span>
          </div>
        ) : (
          <div className="flex items-center space-x-1 sm:space-x-2">
            <Download className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Download JPG</span>
            <span className="sm:hidden">Download</span>
          </div>
        )}
      </Button>
    </Card>
  );
}
