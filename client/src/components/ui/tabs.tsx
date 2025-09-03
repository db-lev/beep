import * as React from "react"
import * as TabsPrimitive from "@radix-ui/react-tabs"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const Tabs = TabsPrimitive.Root

const tabsListVariants = cva(
  "inline-flex items-center justify-center w-fit",
  {
    variants: {
      variant: {
        default: "bg-transparent text-muted-foreground p-0 space-x-1",
        underline: "h-auto p-0 bg-transparent rounded-none space-x-4",
        classic: "bg-muted text-muted-foreground h-9 rounded-lg p-[3px]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const TabsList = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List> & VariantProps<typeof tabsListVariants>
>(({ className, variant, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(tabsListVariants({ variant }), className)}
    {...props}
  />
))
TabsList.displayName = TabsPrimitive.List.displayName

const tabsTriggerVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm text-muted-foreground data-[state=active]:text-foreground dark:data-[state=active]:text-foreground dark:text-muted-foreground whitespace-nowrap font-medium flex-1 gap-1.5 opacity-75 hover:opacity-100 data-[state=active]:opacity-100 transition-all disabled:pointer-events-none disabled:opacity-50 transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring focus-visible:outline-1 focus-visible:ring-[3px] [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none",
  {
    variants: {
      variant: {
        default: "data-[state=active]:bg-secondary  dark:data-[state=active]:border-input dark:data-[state=active]:bg-input/30 h-[calc(100%-1px)] border border-transparent px-2 py-1",
        underline: "rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:text-black px-0 py-1",
        classic: "data-[state=active]:bg-background dark:data-[state=active]:border-input dark:data-[state=active]:bg-input/30 h-[calc(100%-1px)] border border-transparent px-2 py-1 data-[state=active]:shadow-sm",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger> & VariantProps<typeof tabsTriggerVariants>
>(({ className, variant, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(tabsTriggerVariants({ variant }), className)}
    {...props}
  />
))
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      "mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
      className
    )}
    {...props}
  />
))
TabsContent.displayName = TabsPrimitive.Content.displayName

// Create a context to pass variant down to children if needed
type TabsContextValue = {
  variant?: "default" | "minimal"
}

const TabsContext = React.createContext<TabsContextValue>({})

// Enhanced Tabs component that can pass variant to children
const TabsWithVariant = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root> & {
    variant?: "default" | "minimal"
  }
>(({ variant = "default", children, ...props }, ref) => (
  <TabsContext.Provider value={{ variant }}>
    <TabsPrimitive.Root ref={ref} {...props}>
      {children}
    </TabsPrimitive.Root>
  </TabsContext.Provider>
))
TabsWithVariant.displayName = "Tabs"

// Hook to use tabs context
const useTabsVariant = () => {
  const context = React.useContext(TabsContext)
  return context.variant || "default"
}

export { TabsWithVariant as Tabs, TabsList, TabsTrigger, TabsContent, useTabsVariant, type TabsContextValue }
