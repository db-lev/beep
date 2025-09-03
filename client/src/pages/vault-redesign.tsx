import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Search, 
  Plus, 
  Settings, 
  Activity,
  FileText,
  Users,
  Lock,
  Globe,
  Building2,
  Eye,
  Download,
  Upload,
  Shield,
  Clock,
  ChevronRight,
  Folder,
  Share2,
  MoreVertical
} from "lucide-react";

// Static mock data for the redesign
const mockVaults = [
  {
    id: "1",
    name: "Q4 2024 Acquisition Vault",
    dealName: "Oakwood Plaza Acquisition",
    status: "active",
    lenderCount: 8,
    fileCount: 142,
    lastUpdated: "2 hours ago",
    accessType: "invite-only",
    description: "Due diligence materials for Oakwood Plaza acquisition"
  },
  {
    id: "2", 
    name: "Private Lender Vault",
    dealName: "Marina Bay Development",
    status: "draft",
    lenderCount: 0,
    fileCount: 89,
    lastUpdated: "1 day ago",
    accessType: "my-contacts",
    description: "Confidential lender materials for Marina Bay project"
  },
  {
    id: "3",
    name: "Public Deal Room",
    dealName: "Tech Hub Campus",
    status: "active",
    lenderCount: 15,
    fileCount: 234,
    lastUpdated: "3 days ago",
    accessType: "public",
    description: "Open access deal room for Tech Hub refinancing"
  }
];

const mockStats = {
  totalVaults: 12,
  activeVaults: 8,
  totalLenders: 45,
  totalFiles: 1234
};

export default function VaultRedesign() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTab, setSelectedTab] = useState("all");

  return (
    <div className="min-h-screen bg-background">
      {/* Header Section */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Vault Redesign</h1>
              <p className="text-muted-foreground mt-1">
                Secure document sharing for commercial real estate deals
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon">
                <Settings className="h-4 w-4" />
              </Button>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Vault
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="container mx-auto px-6 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Vaults</CardDescription>
              <CardTitle className="text-2xl">{mockStats.totalVaults}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Active Vaults</CardDescription>
              <CardTitle className="text-2xl">{mockStats.activeVaults}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Lenders</CardDescription>
              <CardTitle className="text-2xl">{mockStats.totalLenders}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Files</CardDescription>
              <CardTitle className="text-2xl">{mockStats.totalFiles}</CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search vaults, deals, or lenders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full md:w-auto">
            <TabsList>
              <TabsTrigger value="all">All Vaults</TabsTrigger>
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="draft">Draft</TabsTrigger>
              <TabsTrigger value="archived">Archived</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Vaults Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockVaults.map((vault) => (
            <Card key={vault.id} className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">{vault.name}</CardTitle>
                    <CardDescription>{vault.dealName}</CardDescription>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  {vault.description}
                </p>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{vault.lenderCount} lenders</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{vault.fileCount} files</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <Badge variant={vault.status === "active" ? "default" : "secondary"}>
                    {vault.status}
                  </Badge>
                  <div className="flex items-center gap-1">
                    {vault.accessType === "public" && <Globe className="h-4 w-4 text-muted-foreground" />}
                    {vault.accessType === "invite-only" && <Lock className="h-4 w-4 text-muted-foreground" />}
                    {vault.accessType === "my-contacts" && <Users className="h-4 w-4 text-muted-foreground" />}
                    <span className="text-xs text-muted-foreground ml-1">
                      {vault.lastUpdated}
                    </span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-0">
                <Button variant="ghost" className="w-full justify-between" size="sm">
                  Open Vault
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          ))}

          {/* Add New Vault Card */}
          <Card className="border-dashed hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="flex flex-col items-center justify-center h-full min-h-[300px] text-center">
              <div className="rounded-full bg-muted p-3 mb-4">
                <Plus className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="font-semibold mb-2">Create New Vault</h3>
              <p className="text-sm text-muted-foreground">
                Set up a secure document vault for your deal
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Alternative List View (commented out, can be toggled) */}
        {/* <div className="space-y-4">
          {mockVaults.map((vault) => (
            <Card key={vault.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
                      <Shield className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{vault.name}</h3>
                      <p className="text-sm text-muted-foreground">{vault.dealName}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-sm font-medium">{vault.lenderCount} lenders</p>
                      <p className="text-xs text-muted-foreground">{vault.fileCount} files</p>
                    </div>
                    <Badge variant={vault.status === "active" ? "default" : "secondary"}>
                      {vault.status}
                    </Badge>
                    <Button variant="outline" size="sm">
                      View
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div> */}

        {/* Empty State (for reference) */}
        {mockVaults.length === 0 && (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
              <Shield className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No vaults yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first vault to start sharing documents securely
            </p>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Vault
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}