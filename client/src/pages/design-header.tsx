import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, MoreHorizontal, Settings, Copy, Archive } from "lucide-react";
import { ComponentPreview } from "@/components/ComponentPreview";
import { useLocation } from "wouter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function DesignHeaderPage() {
  const [, navigate] = useLocation();
  const [headings, setHeadings] = useState<{id: string, text: string}[]>([]);

  // Extract H2 headings for table of contents
  useEffect(() => {
    const h2Elements = document.querySelectorAll('h2[id]');
    const headingList = Array.from(h2Elements).map(el => ({
      id: el.id,
      text: el.textContent || ''
    }));
    setHeadings(headingList);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="px-4 py-2">
          <Button 
            variant="ghost" 
            size="iconsm" 
            onClick={() => navigate('/design')}
            data-testid="back-to-design"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="flex">
        {/* Main Content */}
        <div className="flex-1 px-6 py-8" style={{ maxWidth: 'calc(100% - 240px)' }}>
          <div className="mx-auto" style={{ maxWidth: '672px' }}>
            
            <h1 className="text-4xl font-bold text-foreground mb-8">Header</h1>

            {/* Navigation Components */}
            <section className="mb-12">
              <h2 id="navigation-components" className="text-xl font-semibold text-foreground mb-4">Navigation Components</h2>
              <p className="text-muted-foreground mb-6">
                Standardized navigation components with consistent spacing: px-4 py-2 (px-2 on mobile) and small/icon-sm buttons.
              </p>
              
              <div className="space-y-8">
                <div>
                  <h3 className="font-medium text-foreground mb-3">Deal Navigation</h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    Sticky navigation header for deal pages with deal context and tab navigation. Mobile responsive design hides deal info on mobile.
                  </p>
                </div>
              </div>
            </section>
          </div>
          
          {/* Deal Navigation - Wider Component */}
          <div className="mb-12">
            <ComponentPreview
              fullWidth={true}
              bgMuted={true}
              code={`import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { MoreHorizontal, Settings, Copy, Archive } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function DealNavigation() {
  return (
    <div className="bg-white border-b border-gray-200">
      <div className="flex items-center justify-between px-2 md:px-4 py-2">
        <div className="hidden md:flex items-center gap-3">
          <h1 className="text-base font-medium text-gray-900">123 Main Street</h1>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-6 w-6">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Copy className="h-4 w-4 mr-2" />
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Archive className="h-4 w-4 mr-2" />
                Archive
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        <div className="flex items-center space-x-1 w-full md:w-auto overflow-x-auto">
          <Button variant="secondary" size="sm" className="whitespace-nowrap">
            Overview
          </Button>
          <Button variant="ghost" size="sm" className="whitespace-nowrap">
            Outreach
          </Button>
          <Button variant="ghost" size="sm" className="whitespace-nowrap">
            Resources
          </Button>
          <Button variant="ghost" size="sm" className="whitespace-nowrap">
            Checklist
          </Button>
        </div>
      </div>
    </div>
  )
}`}
            >
              <div className="bg-white border-b border-gray-200 w-full">
                <div className="flex items-center justify-between px-2 md:px-4 py-2">
                  <div className="hidden md:flex items-center gap-3">
                    <h1 className="text-base font-medium text-gray-900">123 Main Street</h1>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-6 w-6">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>
                          <Settings className="h-4 w-4 mr-2" />
                          Settings
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Copy className="h-4 w-4 mr-2" />
                          Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Archive className="h-4 w-4 mr-2" />
                          Archive
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  
                  <div className="flex items-center space-x-1 w-full md:w-auto overflow-x-auto">
                    <Button variant="secondary" size="sm" className="whitespace-nowrap">
                      Overview
                    </Button>
                    <Button variant="ghost" size="sm" className="whitespace-nowrap">
                      Outreach
                    </Button>
                    <Button variant="ghost" size="sm" className="whitespace-nowrap">
                      Resources
                    </Button>
                    <Button variant="ghost" size="sm" className="whitespace-nowrap">
                      Checklist
                    </Button>
                  </div>
                </div>
              </div>
            </ComponentPreview>
          </div>

          <div className="mx-auto" style={{ maxWidth: '672px' }}>
            {/* Testing Navigation */}
            <section className="mb-12">
              <h2 id="testing-navigation" className="text-xl font-semibold text-foreground mb-4">Testing Navigation</h2>
              <p className="text-muted-foreground mb-6">
                Simple navigation pattern used for testing and utility pages.
              </p>
              
              <div className="space-y-8">
                <div>
                  <h3 className="font-medium text-foreground mb-3">Testing Nav Bar</h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    Navigation with back button, centered tabs, and spacer for balanced layout.
                  </p>
                  
                  <ComponentPreview
                    code={`import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"

export function TestingNav() {
  return (
    <div className="flex items-center justify-between px-6 py-2 border-b bg-background">
      <Button variant="ghost" size="sm">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>
      
      <div className="flex space-x-1">
        <Button variant="ghost" size="sm" data-state="active">
          Vault Preview
        </Button>
        <Button variant="ghost" size="sm">
          Vault Email
        </Button>
        <Button variant="ghost" size="sm">
          Email Conversations
        </Button>
      </div>
      
      <div className="w-20" />
    </div>
  )
}`}
                  >
                    <div className="flex items-center justify-between px-6 py-2 border-b bg-background">
                      <Button variant="ghost" size="sm">
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back
                      </Button>
                      
                      <div className="flex space-x-1">
                        <Button variant="ghost" size="sm" data-state="active">
                          Vault Preview
                        </Button>
                        <Button variant="ghost" size="sm">
                          Vault Email
                        </Button>
                        <Button variant="ghost" size="sm">
                          Email Conversations
                        </Button>
                      </div>
                      
                      <div className="w-20" />
                    </div>
                  </ComponentPreview>
                </div>
              </div>
            </section>

            {/* Design Guidelines */}
            <section className="mb-12">
              <h2 id="design-guidelines" className="text-xl font-semibold text-foreground mb-4">Design Guidelines</h2>
              <div className="space-y-6">
                <div className="bg-muted p-6 rounded-lg">
                  <h3 className="font-medium text-foreground mb-2">Full Width Layout</h3>
                  <p className="text-muted-foreground text-sm">
                    Page headers should span the full viewport width and use consistent padding (px-6) for content alignment with the rest of the page.
                  </p>
                </div>
                
                <div className="bg-muted p-6 rounded-lg">
                  <h3 className="font-medium text-foreground mb-2">Consistent Spacing</h3>
                  <p className="text-muted-foreground text-sm">
                    Use py-4 for header content, gap-2 for action groups, and gap-4 to gap-6 for major sections within headers.
                  </p>
                </div>
                
                <div className="bg-muted p-6 rounded-lg">
                  <h3 className="font-medium text-foreground mb-2">Border Patterns</h3>
                  <p className="text-muted-foreground text-sm">
                    Page headers should have a bottom border (border-b) to separate them from page content. Never add top borders to headers.
                  </p>
                </div>
              </div>
            </section>

          </div>
        </div>

        {/* Table of Contents */}
        <div className="w-60 bg-card/30 px-6 py-8">
          <div className="sticky top-8">
            <h3 className="text-sm font-semibold text-foreground mb-4">On this page</h3>
            <nav className="space-y-2">
              <a 
                href="#navigation-components" 
                className="block text-sm text-foreground/60 hover:text-foreground transition-colors"
              >
                Navigation Components
              </a>
              <a 
                href="#testing-navigation" 
                className="block text-sm text-foreground/60 hover:text-foreground transition-colors"
              >
                Testing Navigation
              </a>
              <a 
                href="#design-guidelines" 
                className="block text-sm text-foreground/60 hover:text-foreground transition-colors"
              >
                Design Guidelines
              </a>
            </nav>
          </div>
        </div>
      </div>
    </div>
  );
}