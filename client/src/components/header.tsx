import { Sparkles, Zap, Star, Award, Settings, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function Header() {
  return (
    <header className="glass-morphism border-b border-border/50 sticky top-0 z-50 backdrop-blur-xl">
      <div className="container mx-auto px-3 sm:px-4 lg:px-6 py-4 sm:py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 sm:space-x-4">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-primary to-accent rounded-xl blur opacity-75 group-hover:opacity-100 transition duration-300"></div>
              <div className="relative bg-gradient-to-br from-primary to-accent p-2 sm:p-3 rounded-xl shadow-2xl">
                <Sparkles className="h-5 w-5 sm:h-7 sm:w-7 text-primary-foreground animate-pulse" />
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center space-x-2 sm:space-x-3">
                <h1 className="text-lg sm:text-2xl font-bold text-gradient bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  SocialGen AI
                </h1>
                <Badge variant="secondary" className="text-xs px-1.5 sm:px-2 py-0.5 sm:py-1 bg-accent/20 text-accent border-accent/30">
                  <Star className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-0.5 sm:mr-1" />
                  Pro
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground font-medium hidden sm:block">
                AI-powered social media content generator
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2 sm:space-x-4">
            <div className="hidden lg:flex items-center space-x-4 text-sm mr-4">
              <div className="flex items-center space-x-2 text-muted-foreground">
                <Zap className="h-4 w-4 text-accent" />
                <span>6 Platforms</span>
              </div>
              <div className="flex items-center space-x-2 text-muted-foreground">
                <Award className="h-4 w-4 text-primary" />
                <span>AI Captions</span>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="sm"
              className="hover:bg-primary/10 p-1.5 sm:p-2"
              data-testid="button-settings"
            >
              <Settings className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm"
              className="hover:bg-accent/10 p-1.5 sm:p-2"
              data-testid="button-help"
            >
              <HelpCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Button>
          </div>
        </div>
      </div>
      
      {/* Animated background gradient */}
      <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-accent/5 pointer-events-none"></div>
    </header>
  );
}
