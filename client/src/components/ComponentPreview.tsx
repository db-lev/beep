import React from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

// Component Preview with Preview/Code toggle
export function ComponentPreview({ children, code, fullWidth = false, bgMuted = false }: { children: React.ReactNode; code: string; fullWidth?: boolean; bgMuted?: boolean }) {
  return (
    <div>
      <Tabs defaultValue="preview" className="w-full">
        <TabsList variant="classic">
          <TabsTrigger variant="classic" value="preview">Preview</TabsTrigger>
          <TabsTrigger variant="classic" value="code">Code</TabsTrigger>
        </TabsList>
        
        <div className={`border border-border p-4 ${bgMuted ? 'bg-muted' : 'bg-card'} rounded-md overflow-hidden mt-2`}>
          <TabsContent value="preview" className="m-0">
            <div className={fullWidth ? "p-0" : "p-6 flex items-center justify-center min-h-[120px]"}>
              {children}
            </div>
          </TabsContent>
          <TabsContent value="code" className="m-0">
            <div className="bg-muted p-4">
              <pre 
                className="text-sm overflow-x-auto" 
                style={{ fontFamily: '"Google Sans Code", "Fira Code", "SF Mono", Consolas, monospace' }}
              >
                <code>{code}</code>
              </pre>
            </div>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}