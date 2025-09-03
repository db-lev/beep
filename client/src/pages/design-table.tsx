import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ArrowLeft, ArrowUpDown, MoreHorizontal, Share, Download } from 'lucide-react';
import { ComponentPreview } from '@/components/ComponentPreview';
import { useLocation } from "wouter";

export function DesignTablePage() {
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
            
            <h1 className="text-4xl font-bold text-foreground mb-8">Table</h1>

            {/* Full Table Example */}
            <section className="mb-12">
              <h2 id="complete-table-example" className="text-xl font-semibold text-foreground mb-4">Complete Table Example</h2>
              <p className="text-muted-foreground mb-6">
                A complete file table demonstrating all table patterns: sortable headers, action buttons, and full-bleed responsive design.
              </p>
              
              <ComponentPreview
                code={`import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { ArrowUpDown, MoreHorizontal, Share, Download } from "lucide-react"

export function FilesTable() {
  return (
    <div className="px-0 pb-6 overflow-hidden">
      <div className="w-full overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Button variant="tableheader" size="xs">
                  Name
                  <ArrowUpDown />
                </Button>
              </TableHead>
              <TableHead>
                <span className="text-xs text-muted-foreground font-medium">Source</span>
              </TableHead>
              <TableHead>
                <Button variant="tableheader" size="xs">
                  Upload Date
                  <ArrowUpDown />
                </Button>
              </TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow className="group hover:bg-muted/50 transition-colors">
              <TableCell className="font-medium">Financial_Statements.pdf</TableCell>
              <TableCell className="text-muted-foreground">Email</TableCell>
              <TableCell className="text-muted-foreground">Aug 15, 2025</TableCell>
              <TableCell>
                <div className="flex items-center justify-end gap-1">
                  <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                    <Share className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  )
}`}
              >
                <div className="px-0 pb-6 overflow-hidden">
                  <div className="w-full overflow-auto">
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
                        <TableRow className="group hover:bg-muted/50 transition-colors">
                          <TableCell className="font-medium">Financial_Statements.pdf</TableCell>
                          <TableCell className="text-muted-foreground">Email</TableCell>
                          <TableCell className="text-muted-foreground">Aug 15, 2025</TableCell>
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
                        <TableRow className="group hover:bg-muted/50 transition-colors">
                          <TableCell className="font-medium">Property_Survey.pdf</TableCell>
                          <TableCell className="text-muted-foreground">Upload</TableCell>
                          <TableCell className="text-muted-foreground">Aug 14, 2025</TableCell>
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
                                data-testid="table-action-download"
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </ComponentPreview>
            </section>

            {/* Table Headers */}
            <section className="mb-12">
              <h2 id="table-headers" className="text-xl font-semibold text-foreground mb-4">Table Headers</h2>
              
              <div className="space-y-8">
                <div>
                  <h3 className="font-medium text-foreground mb-3">Sortable Headers</h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    Use <code className="bg-muted px-1 rounded text-xs">variant="tableheader"</code> with <code className="bg-muted px-1 rounded text-xs">size="xs"</code> for interactive sorting.
                  </p>
                  
                  <ComponentPreview
                    code={`import { Button } from "@/components/ui/button"
import { ArrowUpDown } from "lucide-react"

export function SortableHeader() {
  return (
    <Button variant="tableheader" size="xs">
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
                        data-testid="sortable-header-example"
                      >
                        Name
                        <ArrowUpDown className="ml-2 h-3 w-3 opacity-0 group-hover:opacity-100" />
                      </Button>
                    </div>
                  </ComponentPreview>
                </div>

                <div>
                  <h3 className="font-medium text-foreground mb-3">Non-Sortable Headers</h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    Use consistent text styling for headers that don't support sorting.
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
              </div>
            </section>

            {/* Row Actions */}
            <section className="mb-12">
              <h2 id="row-actions" className="text-xl font-semibold text-foreground mb-4">Row Actions</h2>
              <p className="text-muted-foreground mb-6">
                Action buttons for table rows. Use <code className="bg-muted px-1 rounded text-xs">size="sm"</code> ghost buttons with <code className="bg-muted px-1 rounded text-xs">h-8 w-8 p-0</code> classes.
              </p>
              
              <ComponentPreview
                code={`import { Button } from "@/components/ui/button"
import { MoreHorizontal, Share, Download } from "lucide-react"

export function TableRowActions() {
  return (
    <div className="flex items-center justify-end gap-1">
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
                <div className="flex items-center justify-end gap-1">
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="h-8 w-8 p-0" 
                    data-testid="row-action-menu"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="h-8 w-8 p-0" 
                    data-testid="row-action-share"
                  >
                    <Share className="h-4 w-4" />
                  </Button>
                </div>
              </ComponentPreview>
            </section>

            {/* Design Guidelines */}
            <section className="mb-12">
              <h2 id="design-guidelines" className="text-xl font-semibold text-foreground mb-4">Design Guidelines</h2>
              <div className="space-y-6">
                <div className="bg-muted p-6 rounded-lg">
                  <h3 className="font-medium text-foreground mb-2">Full Bleed Layout</h3>
                  <p className="text-muted-foreground text-sm">
                    Always use <code className="bg-muted px-1 rounded text-xs">px-0</code> on table containers to ensure tables extend to the full width of their container.
                  </p>
                </div>
                
                <div className="bg-muted p-6 rounded-lg">
                  <h3 className="font-medium text-foreground mb-2">Responsive Scrolling</h3>
                  <p className="text-muted-foreground text-sm">
                    Wrap tables in <code className="bg-muted px-1 rounded text-xs">overflow-x-auto</code> containers to enable horizontal scrolling on smaller screens.
                  </p>
                </div>
                
                <div className="bg-muted p-6 rounded-lg">
                  <h3 className="font-medium text-foreground mb-2">No Top Borders</h3>
                  <p className="text-muted-foreground text-sm">
                    Tables should never have top borders. Only use bottom borders on headers and optional row separators.
                  </p>
                </div>
                
                <div className="bg-muted p-6 rounded-lg">
                  <h3 className="font-medium text-foreground mb-2">Row Hover States</h3>
                  <p className="text-muted-foreground text-sm">
                    Use <code className="bg-muted px-1 rounded text-xs">hover:bg-muted/50</code> for consistent row hover styling across all tables.
                  </p>
                </div>
                
                <div className="bg-muted p-6 rounded-lg">
                  <h3 className="font-medium text-foreground mb-2">Action Column</h3>
                  <p className="text-muted-foreground text-sm">
                    Action columns should never have header text. Use empty <code className="bg-muted px-1 rounded text-xs">TableHead</code> elements for the actions column.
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
                href="#complete-table-example" 
                className="block text-sm text-foreground/60 hover:text-foreground transition-colors"
              >
                Complete Table Example
              </a>
              <a 
                href="#table-headers" 
                className="block text-sm text-foreground/60 hover:text-foreground transition-colors"
              >
                Table Headers
              </a>
              <a 
                href="#row-actions" 
                className="block text-sm text-foreground/60 hover:text-foreground transition-colors"
              >
                Row Actions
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