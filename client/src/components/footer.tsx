import { Bot, Twitter, Github } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/30 mt-16">
      <div className="container mx-auto px-6 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <span>© 2024 SocialGen AI</span>
            <span>•</span>
            <a href="#" className="hover:text-foreground transition-colors">
              Privacy Policy
            </a>
            <span>•</span>
            <a href="#" className="hover:text-foreground transition-colors">
              Terms of Service
            </a>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <Bot className="h-4 w-4" />
              <span>Powered by Google Gemini AI</span>
            </div>
            <div className="flex space-x-3">
              <Button 
                variant="secondary" 
                size="sm"
                data-testid="link-twitter"
              >
                <Twitter className="h-4 w-4" />
              </Button>
              <Button 
                variant="secondary" 
                size="sm"
                data-testid="link-github"
              >
                <Github className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
