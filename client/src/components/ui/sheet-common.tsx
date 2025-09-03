"use client"

import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { X, Expand, ChevronDown, ChevronUp } from "lucide-react"
import { cn } from "@/lib/utils"
import { useState } from "react"

interface SheetNavProps {
  title: string
  subtitle?: string
  icon?: React.ReactNode
  onClose: () => void
  onExpand?: () => void
  actions?: React.ReactNode
  className?: string
}

export function SheetNav({ 
  title, 
  subtitle, 
  icon,
  onClose, 
  onExpand,
  actions,
  className 
}: SheetNavProps) {
  return (
    <div className={cn("flex items-center justify-between p-2 border-b", className)}>
      <div className="flex items-center gap-2">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onClose}
          className="px-2 py-1 h-8"
        >
          <X className="w-4 h-4" />
        </Button>
        {icon && <div className="flex items-center">{icon}</div>}
        <div>
          <div className="text-sm font-medium">{title}</div>
          {subtitle && <div className="text-xs text-muted-foreground">{subtitle}</div>}
        </div>
      </div>
      <div className="flex items-center gap-1">
        {actions}
        {onExpand && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onExpand}
            className="px-2 py-1 h-8"
          >
            <Expand className="w-4 h-4" />
          </Button>
        )}
      </div>
    </div>
  )
}

interface SheetTabsProps {
  tabs: Array<{
    value: string
    label: string
    content: React.ReactNode
    badge?: React.ReactNode
  }>
  defaultTab?: string
  className?: string
  tabsListClassName?: string
  contentClassName?: string
}

export function SheetTabs({ 
  tabs, 
  defaultTab,
  className,
  tabsListClassName,
  contentClassName 
}: SheetTabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab || tabs[0]?.value)

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className={cn("flex-1 flex flex-col", className)}>
      <TabsList variant="underline">
        {tabs.map(tab => (
          <TabsTrigger key={tab.value} variant="underline" value={tab.value}>
            {tab.label}
            {tab.badge}
          </TabsTrigger>
        ))}
      </TabsList>
      
      <div className={cn("flex-1 overflow-y-auto", contentClassName)}>
        {tabs.map(tab => (
          <TabsContent 
            key={tab.value} 
            value={tab.value} 
            className="h-full"
          >
            {tab.content}
          </TabsContent>
        ))}
      </div>
    </Tabs>
  )
}

interface SheetSectionProps {
  title?: string
  description?: string
  actions?: React.ReactNode
  children: React.ReactNode
  className?: string
  fullWidth?: boolean
}

export function SheetSection({ 
  title, 
  description, 
  actions,
  children, 
  className,
  fullWidth = false
}: SheetSectionProps) {
  return (
    <div className={cn(
      "border-b",
      fullWidth ? "" : "p-6",
      className
    )}>
      {(title || actions) && (
        <div className="flex items-center justify-between mb-4">
          <div>
            {title && <h3 className="text-sm font-medium">{title}</h3>}
            {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </div>
  )
}

interface EmailRowProps {
  subject: string
  sender: string
  senderName?: string
  timestamp: Date
  body: string
  isUnread?: boolean
  direction?: 'inbound' | 'outbound'
  className?: string
}

export function EmailRow({ 
  subject, 
  sender, 
  senderName,
  timestamp, 
  body,
  isUnread = false,
  direction = 'inbound',
  className 
}: EmailRowProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  
  const initials = senderName ? 
    senderName.split(' ').map(n => n[0]).join('').toUpperCase() : 
    sender.substring(0, 2).toUpperCase()

  return (
    <div className={cn("border-b", className)}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full text-left hover:bg-muted/50 transition-colors"
      >
        <div className="flex items-start gap-3 p-4">
          <Avatar className="h-8 w-8">
            <AvatarFallback className={cn(
              "text-xs",
              direction === 'outbound' ? "bg-primary text-primary-foreground" : ""
            )}>
              {initials}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span className={cn(
                  "text-sm",
                  isUnread ? "font-semibold" : ""
                )}>
                  {senderName || sender}
                </span>
                {direction === 'outbound' && (
                  <span className="text-xs text-muted-foreground">(You)</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  {new Date(timestamp).toLocaleDateString()}
                </span>
                {isExpanded ? (
                  <ChevronUp className="w-4 h-4 text-muted-foreground" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-muted-foreground" />
                )}
              </div>
            </div>
            
            <div className={cn(
              "text-sm",
              isUnread ? "font-medium" : "text-muted-foreground"
            )}>
              {subject || "(No subject)"}
            </div>
            
            {!isExpanded && (
              <div className="text-xs text-muted-foreground mt-1 truncate">
                {body}
              </div>
            )}
          </div>
        </div>
        
        {isExpanded && (
          <div className="px-4 pb-4 pl-14">
            <div className="text-sm whitespace-pre-wrap">
              {body}
            </div>
          </div>
        )}
      </button>
    </div>
  )
}

interface DetailRowProps {
  label: string
  value: any
  className?: string
}

export function DetailRow({ label, value, className }: DetailRowProps) {
  const displayValue = value === null || value === undefined ? 
    "—" : 
    typeof value === 'boolean' ? 
      (value ? 'Yes' : 'No') :
      String(value)

  return (
    <div className={cn("flex justify-between py-2 border-b last:border-0", className)}>
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium">{displayValue}</span>
    </div>
  )
}