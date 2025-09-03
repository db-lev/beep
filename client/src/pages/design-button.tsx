import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useLocation } from "wouter";
import { ArrowLeft, Settings, Heart, ArrowUpDown, Edit, Eye, Trash2, MoreHorizontal, Share } from "lucide-react";
import { ComponentPreview } from "@/components/ComponentPreview";

export default function DesignButtonPage() {
  const [, navigate] = useLocation();
  const [buttonVariant, setButtonVariant] = useState("default");
  const [buttonSize, setButtonSize] = useState("default");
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
            
            <h1 className="text-4xl font-bold text-foreground mb-8">Button</h1>
            
            {/* Interactive Demo */}
            <section className="mb-12">
              <h2 id="interactive-demo" className="text-xl font-semibold text-foreground mb-4">Interactive Demo</h2>
              <p className="text-muted-foreground text-sm mb-6 max-w-2xl">
                Our button system is based on ShadCN components with custom additions. Most variants follow standard patterns, 
                but we've added <code className="bg-muted px-1 rounded text-xs">xs</code> sizing for dense interfaces like tables, 
                <code className="bg-muted px-1 rounded text-xs">iconsm</code> for navigation, and 
                <code className="bg-muted px-1 rounded text-xs">tableheader</code> for interactive table headers with specific hover behaviors.
              </p>
              
              {/* Carbon-style Component Demo */}
              <div className="border border-border bg-card">
                {/* Controls - Clean Carbon Style */}
                <div className="grid grid-cols-2">
                  {/* Variant Selector */}
                  <div className="border-r border-border">
                    <Select value={buttonVariant} onValueChange={setButtonVariant}>
                      <SelectTrigger className="w-full border-border rounded-none h-12 border-0 border-b">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="default">Default</SelectItem>
                        <SelectItem value="secondary">Secondary</SelectItem>
                        <SelectItem value="outline">Outline</SelectItem>
                        <SelectItem value="ghost">Ghost</SelectItem>
                        <SelectItem value="link">Link</SelectItem>
                        <SelectItem value="destructive">Destructive</SelectItem>
                        <SelectItem value="tableheader">Table Header</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Size Selector */}
                  <div>
                    <Select value={buttonSize} onValueChange={setButtonSize}>
                      <SelectTrigger className="w-full border-border rounded-none h-12 border-0 border-b">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="xs">Extra Small (xs)</SelectItem>
                        <SelectItem value="sm">Small (sm)</SelectItem>
                        <SelectItem value="default">Default</SelectItem>
                        <SelectItem value="lg">Large (lg)</SelectItem>
                        <SelectItem value="icon">Icon</SelectItem>
                        <SelectItem value="iconsm">Icon Small (iconsm)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Live Button Demo - Fixed Height */}
                <div className="flex items-center justify-center bg-background" style={{ height: '200px' }}>
                  <Button 
                    variant={buttonVariant as any} 
                    size={buttonSize as any}
                    data-testid="live-button-demo"
                  >
                    {(buttonSize === "icon" || buttonSize === "iconsm") ? (
                      <Heart className="h-4 w-4" />
                    ) : (
                      <>
                        <Settings className="h-4 w-4" />
                        {buttonVariant === "tableheader" ? "Sort Column" : "Button Text"}
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </section>

            {/* Sizes */}
            <section className="mb-12">
              <h2 id="sizes" className="text-xl font-semibold text-foreground mb-4">Sizes</h2>
              <p className="text-muted-foreground text-sm mb-6">
                Standard button sizes for general UI components.
              </p>
              
              <div className="border border-border bg-card">
                <div className="flex items-center justify-center gap-4 bg-background" style={{ height: '160px' }}>
                  <Button size="lg" data-testid="button-size-lg">Button</Button>
                  <Button size="default" data-testid="button-size-default">Button</Button>
                  <Button size="icon" data-testid="button-size-icon"><Heart className="h-4 w-4" /></Button>
                  <Button size="sm" data-testid="button-size-sm">Button</Button>
                  <Button size="iconsm" data-testid="button-size-iconsm"><Heart className="h-4 w-4" /></Button>
                </div>
              </div>
            </section>

            {/* Variants */}
            <section className="mb-12">
              <h2 id="variants" className="text-xl font-semibold text-foreground mb-4">Variants</h2>
              <p className="text-muted-foreground text-sm mb-6">
                Standard button variants for general UI components.
              </p>
              
              <div className="border border-border bg-card">
                <div className="flex items-center justify-center gap-3 bg-background flex-wrap" style={{ height: '160px' }}>
                  <Button variant="default" data-testid="button-variant-default">Default</Button>
                  <Button variant="secondary" data-testid="button-variant-secondary">Secondary</Button>
                  <Button variant="outline" data-testid="button-variant-outline">Outline</Button>
                  <Button variant="ghost" data-testid="button-variant-ghost">Ghost</Button>
                  <Button variant="link" data-testid="button-variant-link">Link</Button>
                  <Button variant="destructive" data-testid="button-variant-destructive">Destructive</Button>
                </div>
              </div>
            </section>

            {/* Table-Specific Components */}
            <section className="mb-12">
              <h2 id="table-variants" className="text-xl font-semibold text-foreground mb-4">Table-Specific Components</h2>
              <p className="text-muted-foreground text-sm mb-4">
                Tables require specific button implementations for headers and row actions. Each component type follows strict patterns for consistency.
              </p>
              
              {/* Banner Note */}
              <div className="bg-muted/20 border border-border rounded-md p-3 mb-6">
                <p className="text-sm text-muted-foreground">
                  <strong>Note:</strong> Component blocks below contain only the component preview/code - no additional text or instructions.
                </p>
              </div>

              {/* Complete Table Example */}
              <div className="mb-8">
                <h3 className="font-medium text-foreground mb-3">Complete Table Example</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  Full implementation showing sortable headers, non-sortable headers, and row actions working together.
                </p>
                
                <div className="border border-border bg-card rounded-md overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>
                          <div className="group">
                            <Button
                              variant="tableheader"
                              size="xs"
                              data-testid="table-header-name"
                            >
                              Name
                              <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
                            </Button>
                          </div>
                        </TableHead>
                        <TableHead>
                          <span className="text-xs text-muted-foreground font-medium">Source</span>
                        </TableHead>
                        <TableHead>
                          <div className="group">
                            <Button
                              variant="tableheader"
                              size="xs"
                              data-testid="table-header-date"
                            >
                              Upload Date
                              <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
                            </Button>
                          </div>
                        </TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow className="group hover:bg-tan-25 transition-colors">
                        <TableCell className="font-medium">Phase_1_Environmental.pdf</TableCell>
                        <TableCell className="text-muted-foreground">Email</TableCell>
                        <TableCell className="text-muted-foreground">Aug 14, 2025</TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="h-8 w-8 p-0" 
                              data-testid="table-action-menu"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity" 
                              data-testid="table-action-share"
                            >
                              <Share className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                      <TableRow className="group hover:bg-tan-25 transition-colors">
                        <TableCell className="font-medium">Property_Photos.zip</TableCell>
                        <TableCell className="text-muted-foreground">Upload</TableCell>
                        <TableCell className="text-muted-foreground">Aug 13, 2025</TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="h-8 w-8 p-0" 
                              data-testid="table-action-menu-2"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity" 
                              data-testid="table-action-share-2"
                            >
                              <Share className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                      <TableRow className="group hover:bg-tan-25 transition-colors">
                        <TableCell className="font-medium">Lease_Agreement.pdf</TableCell>
                        <TableCell className="text-muted-foreground">Email</TableCell>
                        <TableCell className="text-muted-foreground">Aug 12, 2025</TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1">
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="h-8 w-8 p-0" 
                              data-testid="table-action-menu-3"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity" 
                              data-testid="table-action-share-3"
                            >
                              <Share className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </div>

              {/* Individual Component Sections */}
              <div className="space-y-8">
                <div>
                  <h3 className="font-medium text-foreground mb-3">Sortable Table Headers</h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    Use <code className="bg-muted px-1 rounded text-xs">variant="tableheader"</code> with <code className="bg-muted px-1 rounded text-xs">size="xs"</code>. 
                    The sort icon appears on hover with <code className="bg-muted px-1 rounded text-xs">opacity-0 group-hover:opacity-100</code>.
                  </p>
                  
                  <ComponentPreview
                    code={`import { Button } from "@/components/ui/button"
import { ArrowUpDown } from "lucide-react"

export function SortableHeader() {
  return (
    <Button
      variant="tableheader"
      size="xs"
      onClick={() => column.toggleSorting()}
    >
      Name
      <ArrowUpDown />
    </Button>
  )
}`}
                  >
                    <div className="group">
                      <Button
                        variant="tableheader"
                        size="xs"
                        data-testid="table-header-example"
                      >
                        Name
                        <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
                      </Button>
                    </div>
                  </ComponentPreview>
                </div>
                
                <div>
                  <h3 className="font-medium text-foreground mb-3">Non-Sortable Table Headers</h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    Use matching text styling to maintain visual consistency with sortable headers.
                  </p>
                  
                  <ComponentPreview
                    code={`export function NonSortableHeader() {
  return (
    <span className="text-xs text-muted-foreground font-medium">
      Source
    </span>
  )
}`}
                  >
                    <span className="text-xs text-muted-foreground font-medium">Source</span>
                  </ComponentPreview>
                </div>
                
                <div>
                  <h3 className="font-medium text-foreground mb-3">Table Row Actions</h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    Action buttons for table rows. Tables almost always include the 3-dot ghost icon for primary actions. 
                    We mostly use ghost icon buttons either always visible or shown on row hover. For special cases, you can use text buttons.
                  </p>
                  
                  <ComponentPreview
                    code={`import { Button } from "@/components/ui/button"
import { MoreHorizontal, Share } from "lucide-react"

export function TableRowActions() {
  return (
    <div className="flex items-center gap-1">
      <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
        <MoreHorizontal className="h-4 w-4" />
      </Button>
      <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
        <Share className="h-4 w-4" />
      </Button>
    </div>
  )
}`}
                  >
                    <div className="flex items-center gap-2">
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-8 w-8 p-0" 
                        data-testid="table-action-menu-example"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="h-8 w-8 p-0" 
                        data-testid="table-action-share-example"
                      >
                        <Share className="h-4 w-4" />
                      </Button>
                      <Button size="xs" variant="outline" data-testid="table-action-text-example">
                        Edit
                      </Button>
                    </div>
                  </ComponentPreview>
                </div>
              </div>
            </section>

            {/* Usage Guidelines */}
            <section className="mb-12">
              <h2 id="usage" className="text-xl font-semibold text-foreground mb-4">Usage Guidelines</h2>
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-muted p-6 rounded-lg cursor-pointer hover:bg-muted/80 transition-colors">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg font-semibold">Table</span>
                    <span className="bg-primary text-primary-foreground px-2 py-1 rounded text-xs font-medium">Component</span>
                  </div>
                  <p className="text-sm text-muted-foreground">Sortable headers and action buttons for data tables</p>
                </div>
                <div className="bg-muted p-6 rounded-lg cursor-pointer hover:bg-muted/80 transition-colors">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg font-semibold">Header</span>
                    <span className="bg-secondary text-secondary-foreground px-2 py-1 rounded text-xs font-medium">Block</span>
                  </div>
                  <p className="text-sm text-muted-foreground">Navigation headers and page title components</p>
                </div>
                <div className="bg-muted p-6 rounded-lg opacity-50">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg font-semibold">Form</span>
                    <span className="bg-muted-foreground text-muted px-2 py-1 rounded text-xs font-medium">Coming Soon</span>
                  </div>
                  <p className="text-sm text-muted-foreground">Form inputs and validation patterns</p>
                </div>
              </div>
            </section>

          </div>
        </div>

        {/* Table of Contents */}
        <div className="w-60 border-l bg-card/30 px-6 py-8">
          <div className="sticky top-8">
            <h3 className="text-sm font-semibold text-foreground mb-4">On this page</h3>
            <nav className="space-y-2">
              <a 
                href="#interactive-demo" 
                className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Interactive Demo
              </a>
              <a 
                href="#sizes" 
                className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Sizes
              </a>
              <a 
                href="#variants" 
                className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Variants
              </a>
              <a 
                href="#table-variants" 
                className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Table Variants
              </a>
              <a 
                href="#usage" 
                className="block text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Usage Guidelines
              </a>
            </nav>
          </div>
        </div>
      </div>
    </div>
  );
}