import { Building2, Earth, Atom, Folder, FolderOpen, Vault, Plus, Search, ChevronRight, ChevronDown, MoreHorizontal, ChevronsUpDown, Sparkles, RotateCcw, FlaskConical, Mail, DollarSign, ShoppingCart, Building, Users, TrendingUp, FileText, Activity, Lock, Share2 } from "lucide-react";
import { useLocation } from "wouter";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { CreateDealDialog } from "@/components/dialogs/create-deal-dialog";
import { 
  Sidebar, 
  SidebarHeader, 
  SidebarContent, 
  SidebarFooter, 
  SidebarTrigger,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarMenuAction,
  useSidebar,
  SidebarRail
} from "@/components/ui/sidebar";
import { 
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/contexts/DemoContext";
import { TourIntroModal } from "@/components/vault/tour-intro-modal";
import levLogoPath from "@assets/Lev Icon_1754925966221.png";
import brokerLogoPath from "@assets/broker-logo_1754250219302.png";
import { Deal, User } from "@shared/schema";
import leadIcon from "@assets/Step=Pre-Launch_1754581946749.png";
import preparingIcon from "@assets/Step=Preparing Materials_1754581946749.png";
import reachingOutIcon from "@assets/Step=Out To Market_1754581946749.png";
import negotiatingIcon from "@assets/Step=Negotiating & Selecting_1754581946749.png";
import closingIcon from "@assets/Step=Closing_1754581946749.png";
import closedIcon from "@assets/Step=Closed_1754581946748.png";
import archivedIcon from "@assets/Step=Archived_1754581946748.png";

// Helper function to get the correct status icon
function getStatusIcon(status: string) {
  const normalizedStatus = status?.toLowerCase() || 'lead';
  
  switch (normalizedStatus) {
    case 'lead':
      return leadIcon;
    case 'preparing materials':
    case 'preparing_materials':
      return preparingIcon;
    case 'reaching out to lenders':
    case 'reaching_out_to_lenders':
      return reachingOutIcon;
    case 'negotiating & selecting':
    case 'negotiating_&_selecting':
      return negotiatingIcon;
    case 'closing':
      return closingIcon;
    case 'closed':
      return closedIcon;
    case 'archived':
      return archivedIcon;
    default:
      return leadIcon; // Default to lead icon
  }
}

export function AppSidebar() {
  const [location, setLocation] = useLocation();
  const [createDealOpen, setCreateDealOpen] = useState(false);
  const [dealsOpen, setDealsOpen] = useState(false);
  const [networkOpen, setNetworkOpen] = useState(false);
  const [vaultOpen, setVaultOpen] = useState(false);
  const [marketOpen, setMarketOpen] = useState(false);
  const [filesOpen, setFilesOpen] = useState(false);
  const [showFeaturesModal, setShowFeaturesModal] = useState(false);
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";
  const { isDemoMode, setIsDemoMode } = useDemo();
  
  // Automatically open menus based on current location
  useEffect(() => {
    if (location.startsWith("/deals")) {
      setDealsOpen(true);
    }
    if (location.startsWith("/address-book")) {
      setNetworkOpen(true);
    }
    if (location.startsWith("/files")) {
      setVaultOpen(true);
    }
    if (location.startsWith("/market")) {
      setMarketOpen(true);
    }
  }, [location]);
  
  // Fetch recent deals
  const { data: deals = [] } = useQuery<Deal[]>({
    queryKey: ["/api/deals"],
  });
  
  // Fetch users and get current user (admin)
  const { data: users = [] } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });
  
  // Get the current user (Dave - Admin for now)
  const currentUser = users.find(u => u.role === "Admin") || users[0];
  
  // Get the 5 most recent deals
  const recentDeals = deals.slice(0, 5);

  return (
    <>
      <Sidebar collapsible="icon" className="bg-muted border-gray-200">
        <SidebarHeader>
          <div className={`relative flex items-center py-2 justify-between ${isCollapsed ? 'px-0 justify-center' : 'px-2'}`}>
            <a href="/" className="inline-flex">
              <img 
                src={levLogoPath} 
                alt="Lev" 
                className="h-8 w-8"
              />
            </a>
            {isCollapsed ? (
              <SidebarTrigger className="absolute h-8 w-8 opacity-0 hover:opacity-100 transition-opacity" style={{ top: '8px', left: '50%', transform: 'translateX(-50%)' }} />
            ) : (
              <SidebarTrigger />
            )}
          </div>
        </SidebarHeader>

        <SidebarContent>
          {/* Platform Group */}
          <SidebarGroup>
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarMenu>
              {/* Deals - Collapsible */}
              <Collapsible 
                open={dealsOpen} 
                onOpenChange={setDealsOpen}
                className="group/collapsible"
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton 
                      tooltip={{ children: "Deals" }}
                      isActive={location.startsWith("/deals")}
                      onClick={() => {
                        setDealsOpen(!dealsOpen);
                        setLocation("/deals");
                      }}
                    >
                      <Building2 className="h-4 w-4" />
                      <span>Deals</span>
                      <ChevronRight className="ml-auto h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {/* Finance */}
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton 
                          asChild
                          data-state={location === "/deals" ? "active" : undefined}
                        >
                          <a href="/deals">
                            <span>Finance</span>
                          </a>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                      {/* Acquire */}
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton 
                          asChild
                          data-state={location === "/deals" ? "active" : undefined}
                        >
                          <a href="/deals">
                            <span>Acquire</span>
                          </a>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>

              {/* Network - Collapsible */}
              <Collapsible 
                open={networkOpen} 
                onOpenChange={setNetworkOpen}
                className="group/collapsible"
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton 
                      tooltip={{ children: "Network" }}
                      isActive={location.startsWith("/address-book")}
                      onClick={() => {
                        setNetworkOpen(!networkOpen);
                        setLocation("/address-book/companies");
                      }}
                    >
                      <Atom className="h-4 w-4" />
                      <span>Network</span>
                      <ChevronRight className="ml-auto h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {/* Companies */}
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton 
                          asChild
                          data-state={location === "/address-book/companies" ? "active" : undefined}
                        >
                          <a href="/address-book/companies">
                            <span>Companies</span>
                          </a>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                      {/* Contacts */}
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton 
                          asChild
                          data-state={location === "/address-book/contacts" ? "active" : undefined}
                        >
                          <a href="/address-book/contacts">
                            <span>Contacts</span>
                          </a>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>

              {/* Vault - Collapsible */}
              <Collapsible 
                open={vaultOpen} 
                onOpenChange={setVaultOpen}
                className="group/collapsible"
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton 
                      tooltip={{ children: "Vault" }}
                      isActive={location.startsWith("/vault")}
                      onClick={() => {
                        setVaultOpen(!vaultOpen);
                        setLocation("/files/shared");
                      }}
                      data-demo-target="all-files"
                    >
                      <Vault className="h-4 w-4" />
                      <span>Files</span>
                      <ChevronRight className="ml-auto h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {/* Shared */}
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton 
                          asChild
                          data-state={location === "/files/shared" ? "active" : undefined}
                        >
                          <a href="/files/shared">
                            <span>Shared</span>
                          </a>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                      {/* Private */}
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton 
                          asChild
                          data-state={location === "/files/private" ? "active" : undefined}
                        >
                          <a href="/files/private">
                            <span>Private</span>
                          </a>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                      {/* Vaults */}
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton 
                          asChild
                          data-state={location === "/vaults" ? "active" : undefined}
                        >
                          <a href="/vaults">
                            <span>Vaults</span>
                          </a>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>

              {/* Market - Collapsible */}
              <Collapsible 
                open={marketOpen} 
                onOpenChange={setMarketOpen}
                className="group/collapsible"
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton 
                      tooltip={{ children: "Market" }}
                      isActive={location.startsWith("/market")}
                      onClick={() => {
                        setMarketOpen(!marketOpen);
                        setLocation("/market");
                      }}
                    >
                      <Earth className="h-4 w-4" />
                      <span>Market</span>
                      <ChevronRight className="ml-auto h-4 w-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {/* Directory */}
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton 
                          asChild
                          data-state={location === "/market" ? "active" : undefined}
                        >
                          <a href="/market">
                            <span>Directory</span>
                          </a>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                      {/* Recent Terms */}
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton 
                          asChild
                          data-state={location === "/market/recent-terms" ? "active" : undefined}
                        >
                          <a href="/market/recent-terms">
                            <span>Recent Terms</span>
                          </a>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                      {/* Pulse */}
                      <SidebarMenuSubItem>
                        <SidebarMenuSubButton 
                          asChild
                          data-state={location === "/market/pulse" ? "active" : undefined}
                        >
                          <a href="/market/pulse">
                            <span>Pulse</span>
                          </a>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            </SidebarMenu>
          </SidebarGroup>

          

          {/* Actions Group */}
          <SidebarGroup>
            <SidebarGroupLabel>Actions</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  onClick={() => setCreateDealOpen(true)}
                  tooltip={{ children: "Create Deal" }}
                  data-demo-target="create-deal"
                >
                  <Plus className="h-4 w-4" />
                  <span>Create Deal</span>
                  <span className="ml-auto text-xs text-muted-foreground">⌘ K</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip={{ children: "Search" }}>
                  <Search className="h-4 w-4" />
                  <span>Search</span>
                  <span className="ml-auto text-xs text-muted-foreground">⌘ K</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>

        

        {/* Vault Features Section */}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {/* Demo Mode Toggle with Reset */}
              <SidebarMenuItem>
                <div className="flex items-center justify-between px-2 py-2 rounded-md hover:bg-sidebar-accent transition-colors">
                  <div className="flex items-center gap-2 cursor-pointer flex-1">
                    <Switch
                      id="demo-mode"
                      checked={isDemoMode}
                      onCheckedChange={setIsDemoMode}
                      data-testid="switch-demo-mode"
                    />
                    {!isCollapsed && <span className="text-xs">Tour the Vault</span>}
                  </div>
                  {!isCollapsed && isDemoMode && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => {
                        setIsDemoMode(false);
                        setLocation('/');
                        setTimeout(() => setIsDemoMode(true), 100);
                      }}
                      title="Reset Tour"
                    >
                      <RotateCcw className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </SidebarMenuItem>
              {/* What is Vault? */}
              <SidebarMenuItem>
                <SidebarMenuButton 
                  onClick={() => setShowFeaturesModal(true)}
                  tooltip={{ children: "What is Vault?" }}
                  data-demo-target="what-is-vault"
                  className="text-xs py-1"
                >
                  What is Vault 🧠 
                </SidebarMenuButton>
              </SidebarMenuItem>

              {/* Testing */}
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  className="text-xs py-1 [&_svg]:size-4"
                  tooltip={{ children: "Testing" }}
                  data-state={location === "/vault-testing" ? "active" : undefined}
                >
                  <a href="/vault-testing">
                    <span>Testing Tools</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarFooter className="border-t border-gray-200">
          <SidebarMenu>
            {/* User Dropdown */}
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton
                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground p-2"
                  >
                    <Avatar className="h-8 w-8 rounded-lg">
                      <AvatarImage src={currentUser?.profileImage || brokerLogoPath} alt={currentUser?.name || "User"} />
                      <AvatarFallback className="rounded-lg">
                        {currentUser?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-semibold">{currentUser?.name || "Loading..."}</span>
                      <span className="truncate text-xs">{currentUser?.email || "..."}</span>
                    </div>
                    <ChevronsUpDown className="ml-auto h-4 w-4" />
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
                  side="bottom"
                  align="end"
                  sideOffset={4}
                >
                  <DropdownMenuLabel className="p-0 font-normal">
                    <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                      <Avatar className="h-8 w-8 rounded-lg">
                        <AvatarImage src={currentUser?.profileImage || brokerLogoPath} alt={currentUser?.name || "User"} />
                        <AvatarFallback className="rounded-lg">
                          {currentUser?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-semibold">{currentUser?.name || "Loading..."}</span>
                        <span className="truncate text-xs">{currentUser?.email || "..."}</span>
                      </div>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>Profile</DropdownMenuItem>
                  <DropdownMenuItem>Settings</DropdownMenuItem>
                  <DropdownMenuItem>Support</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>Sign Out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      
      {/* Create Deal Dialog */}
      <CreateDealDialog 
        open={createDealOpen} 
        onOpenChange={setCreateDealOpen} 
      />
      
      {/* Tour Intro Modal */}
      <TourIntroModal
        isOpen={showFeaturesModal}
        onContinue={() => setShowFeaturesModal(false)}
        onClose={() => setShowFeaturesModal(false)}
      />
    </>
  );
}
