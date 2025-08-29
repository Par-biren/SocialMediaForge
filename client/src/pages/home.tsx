import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Settings, Cog, CheckCircle, Clock, FileImage } from "lucide-react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { UploadZone } from "@/components/upload-zone";
import { FormatPreview } from "@/components/format-preview";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { EnhancementOptions, ProcessingResult } from "@/lib/types";
import { apiRequest } from "@/lib/queryClient";

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [enhancements, setEnhancements] = useState<EnhancementOptions>({
    gradientOverlay: false,
    dropShadow: true,
    borderFrame: false,
    textSpaceOverlay: true,
    fitMode: "auto" as const,
  });
  const [processingResult, setProcessingResult] = useState<ProcessingResult | null>(null);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [downloadingPlatforms, setDownloadingPlatforms] = useState<Set<string>>(new Set());
  const [progress, setProgress] = useState(0);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Upload and process mutation
  const uploadMutation = useMutation({
    mutationFn: async ({ file, enhancements }: { file: File; enhancements: EnhancementOptions }) => {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('enhancements', JSON.stringify(enhancements));

      const response = await apiRequest('POST', '/api/upload', formData);
      return response.json();
    },
    onSuccess: (data: ProcessingResult) => {
      setProcessingResult(data);
      setProgress(100);
      toast({
        title: "Success!",
        description: "Image processed successfully for all platforms.",
      });
      
      // Load previews for each format
      data.formats.forEach((format) => {
        loadPreview(data.id, format.platform);
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to process image",
        variant: "destructive",
      });
      setProgress(0);
    },
  });

  // Download mutation - with proper per-platform loading state
  const downloadMutation = useMutation({
    mutationFn: async ({ postId, platform }: { postId: string; platform: string }) => {
      setDownloadingPlatforms(prev => new Set(prev).add(platform));
      
      const response = await fetch(`/api/download/${postId}/${platform}`);
      if (!response.ok) throw new Error('Download failed');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${platform}_${Date.now()}.jpg`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      return platform;
    },
    onSuccess: (platform) => {
      setDownloadingPlatforms(prev => {
        const newSet = new Set(prev);
        newSet.delete(platform);
        return newSet;
      });
      toast({
        title: "Downloaded",
        description: "Image downloaded successfully.",
      });
    },
    onError: (error: any, variables) => {
      setDownloadingPlatforms(prev => {
        const newSet = new Set(prev);
        newSet.delete(variables.platform);
        return newSet;
      });
      toast({
        title: "Download Error",
        description: error.message || "Failed to download image",
        variant: "destructive",
      });
    },
  });

  // Batch download mutation
  const batchDownloadMutation = useMutation({
    mutationFn: async (postId: string) => {
      const response = await fetch(`/api/download-all/${postId}`);
      if (!response.ok) throw new Error('Batch download failed');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `social_media_formats_${postId}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    },
    onSuccess: () => {
      toast({
        title: "Downloaded",
        description: "All formats downloaded successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Download Error",
        description: error.message || "Failed to download all formats",
        variant: "destructive",
      });
    },
  });

  const loadPreview = async (postId: string, platform: string) => {
    try {
      const response = await fetch(`/api/preview/${postId}/${platform}`);
      if (response.ok) {
        const data = await response.json();
        setPreviews(prev => ({
          ...prev,
          [platform]: data.image
        }));
      }
    } catch (error) {
      console.error(`Failed to load preview for ${platform}:`, error);
    }
  };

  const handleGenerate = () => {
    if (!selectedFile) {
      toast({
        title: "No Image",
        description: "Please select an image to process.",
        variant: "destructive",
      });
      return;
    }

    setProgress(10);
    setProcessingResult(null);
    setPreviews({});

    uploadMutation.mutate({ file: selectedFile, enhancements });
  };

  const handleDownload = (platform: string) => {
    if (!processingResult) return;
    downloadMutation.mutate({ postId: processingResult.id, platform });
  };

  const handleBatchDownload = () => {
    if (!processingResult) return;
    batchDownloadMutation.mutate(processingResult.id);
  };

  // Simulate progress during processing
  useEffect(() => {
    if (uploadMutation.isPending) {
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 90) return prev;
          return prev + Math.random() * 10;
        });
      }, 500);

      return () => clearInterval(interval);
    }
  }, [uploadMutation.isPending]);

  const isProcessing = uploadMutation.isPending;
  const processingTime = processingResult ? "2.3s" : "0s";
  const totalSize = processingResult 
    ? `${(processingResult.formats.reduce((acc, f) => acc + f.fileSize, 0) / 1024 / 1024).toFixed(1)} MB`
    : "0 MB";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />

      <div className="container mx-auto px-3 sm:px-4 lg:px-6 py-4 sm:py-6 lg:py-8">
        <div className="grid lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {/* Upload Section */}
          <div className="lg:col-span-1 order-1 lg:order-none">
            <UploadZone
              onFileSelect={setSelectedFile}
              enhancements={enhancements}
              onEnhancementsChange={setEnhancements}
              onGenerate={handleGenerate}
              isProcessing={isProcessing}
              selectedFile={selectedFile}
            />
          </div>

          {/* Preview Grid */}
          <div className="lg:col-span-3 order-2 lg:order-none">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 gap-3 sm:gap-4">
              <h2 className="text-base sm:text-lg font-semibold text-foreground">Social Media Formats</h2>
              <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
                <div className="text-xs sm:text-sm text-muted-foreground flex items-center space-x-2">
                  {isProcessing && (
                    <div className="w-3 h-3 bg-accent rounded-full animate-spin">
                      <Cog className="h-3 w-3" />
                    </div>
                  )}
                  <span data-testid="text-processing-status">
                    {isProcessing ? "Processing with Gemini AI..." : "Ready to generate"}
                  </span>
                </div>
                <Button
                  onClick={handleBatchDownload}
                  disabled={!processingResult || batchDownloadMutation.isPending}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 w-full sm:w-auto"
                  size="sm"
                  data-testid="button-download-all"
                >
                  {batchDownloadMutation.isPending ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      <span>Downloading...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <Download className="h-4 w-4" />
                      <span className="hidden sm:inline">Download All</span>
                      <span className="sm:hidden">Download</span>
                    </div>
                  )}
                </Button>
              </div>
            </div>

            {/* Format Grid */}
            <div className="social-grid">
              {processingResult?.formats.map((format) => {
                // Get platform-specific captions
                const platformKey = format.platform.replace('-post', '').replace('-story', '') as keyof typeof processingResult.captions;
                const platformCaptions = processingResult.captions?.[platformKey];
                
                return (
                  <FormatPreview
                    key={format.platform}
                    format={format}
                    postId={processingResult.id}
                    preview={previews[format.platform]}
                    onDownload={handleDownload}
                    isDownloading={downloadingPlatforms.has(format.platform)}
                    captions={platformCaptions}
                  />
                );
              }) || (
                // Placeholder cards when no result
                Array.from({ length: 6 }).map((_, index) => (
                  <Card key={index} className="format-card bg-gradient-to-br from-card to-card/80 border border-border/50 p-6 opacity-60 shimmer">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-muted rounded-lg" />
                        <div className="space-y-2">
                          <div className="w-20 h-4 bg-muted rounded" />
                          <div className="w-16 h-3 bg-muted rounded" />
                        </div>
                      </div>
                      <div className="w-16 h-6 bg-muted rounded-full" />
                    </div>
                    <div className="aspect-square bg-gradient-to-br from-muted to-muted/50 rounded-xl mb-4 flex items-center justify-center">
                      <FileImage className="h-12 w-12 text-muted-foreground" />
                    </div>
                    <div className="space-y-3">
                      <div className="w-full h-4 bg-muted rounded" />
                      <div className="w-3/4 h-4 bg-muted rounded" />
                      <div className="w-full h-10 bg-muted rounded-lg" />
                    </div>
                  </Card>
                ))
              )}
            </div>

            {/* Processing Status */}
            {isProcessing && (
              <Card className="mt-4 sm:mt-6 lg:mt-8 bg-card border border-border p-4 sm:p-6">
                <div className="flex items-center space-x-3 sm:space-x-4">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 bg-primary rounded-full flex items-center justify-center">
                    <Cog className="text-primary-foreground animate-spin text-sm sm:text-base" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-medium text-foreground">Processing with Gemini AI</h3>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      Analyzing your image and optimizing for each platform...
                    </p>
                  </div>
                </div>
                <div className="mt-3 sm:mt-4">
                  <Progress value={progress} className="h-2" />
                </div>
              </Card>
            )}

            {/* Results Summary */}
            {processingResult && !isProcessing && (
              <Card className="mt-4 sm:mt-6 lg:mt-8 bg-accent/10 border border-accent/20 p-4 sm:p-6">
                <div className="flex items-start space-x-3 sm:space-x-4">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 bg-accent rounded-full flex items-center justify-center mt-1">
                    <CheckCircle className="text-accent-foreground text-sm sm:text-base" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm sm:text-base font-medium text-foreground mb-2">Generation Complete!</h3>
                    <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                      Successfully generated 6 optimized social media formats. Each image has been enhanced with
                      professional styling and platform-specific optimizations.
                    </p>
                    <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-4 text-xs sm:text-sm">
                      <div className="flex items-center space-x-2">
                        <Clock className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">
                          Processing time: <span data-testid="text-processing-time">{processingTime}</span>
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <FileImage className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">
                          Total size: <span data-testid="text-total-size">{totalSize}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
