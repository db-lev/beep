import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/sidebar";
import { DemoProvider } from "@/contexts/DemoContext";
import { VaultTour } from "@/components/vault/vault-tour";
import { AllFilesTour } from "@/components/vault/all-files-tour";
import { DealTour } from "@/components/vault/deal-tour";
import { IntroTooltip } from "@/components/vault/intro-tooltip";
import { HomePage } from "@/pages/homepage";
import Vault from "@/pages/vault";
import Deal from "@/pages/deal";
import DealVault from "@/pages/deal-vault";
import DealResources from "@/pages/deal-resources";
import DealRequests from "@/pages/deal-requests";
import { OutreachPage } from "@/pages/outreach";
import LenderSetupPage from "@/pages/lender-setup";
import LaunchEmailPage from "@/pages/launch-email";
import Deals from "@/pages/deals";
import DealsStatic from "@/pages/deals-static";
import { FilePage } from "@/pages/FilePage";
import ChatPage from "@/pages/chat";
import MarketDirectory from "@/pages/market-directory";
import MarketRecentTerms from "@/pages/market-recent-terms";
import MarketPulse from "@/pages/market-pulse";
import DesignIndex from "@/pages/design-index";
import DesignButton from "@/pages/design-button";
import { DesignHeaderPage } from "@/pages/design-header";
import { DesignTablePage } from "@/pages/design-table";
import AddressBookCompaniesPage from "@/pages/address-book-companies";
import AddressBookContactsPage from "@/pages/address-book-contacts";
import { VaultAccess } from "@/pages/VaultAccess";
import PublicVault from "@/pages/PublicVault";
import EmailTester from "@/pages/EmailTester";
import VaultTesting from "@/pages/vault-testing";
import EmailTestingEnhancedPage from "@/pages/email-testing-enhanced";
import VaultRedesign from "@/pages/vault-redesign";
import VaultStandalone from "@/pages/VaultStandalone";
import DealChecklist from "@/pages/DealChecklist";
import NotFound from "@/pages/not-found";


function Router() {
  const [location] = useLocation();
  
  // Check for special layouts
  const isChat = location === "/chat";
  const isVaultAccess = location.startsWith("/vault/access/");
  const isVaultStandalone = location.startsWith("/vault/") && !location.startsWith("/vault/access/");
  const isPublicVault = location.startsWith("/v/");
  const isEmailTester = location === "/email-tester";
  const isVaultTesting = location === "/vault-testing";
  const isEmailTestingEnhanced = location === "/email-testing-enhanced";
  
  // Chat page - Custom layout without sidebar
  if (isChat) {
    return <ChatPage />;
  }
  
  // Vault standalone page - No sidebar
  if (isVaultStandalone) {
    return (
      <Switch>
        <Route path="/vault/:vaultId" component={VaultStandalone} />
      </Switch>
    );
  }
  
  // Public vault viewer - No authentication required
  if (isPublicVault) {
    return (
      <Switch>
        <Route path="/v/:token" component={PublicVault} />
      </Switch>
    );
  }
  
  // Email tester page - For testing vault emails
  if (isEmailTester) {
    return <EmailTester />;
  }

  // Vault testing page - Internal testing page for vault sharing
  if (isVaultTesting) {
    return <VaultTesting />;
  }
  
  // Email testing page - Enhanced version with email conversations
  if (isEmailTestingEnhanced) {
    return <EmailTestingEnhancedPage />;
  }
  
  // Vault access page - Public page without sidebar (legacy)
  if (isVaultAccess) {
    return (
      <Switch>
        <Route path="/vault/access/:token" component={VaultAccess} />
      </Switch>
    );
  }
  
  // Normal app with sidebar for everything else
  return (
    <>
      <DemoProvider>
        <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          {/* Mobile hamburger menu - visible only on mobile */}
          <div className="sticky top-0 z-30 lg:hidden bg-white border-b p-1">
            <SidebarTrigger />
          </div>
          <Switch>
            <Route path="/" component={HomePage} />
            <Route path="/files" component={Vault} />
            <Route path="/files/shared" component={Vault} />
            <Route path="/files/private" component={Vault} />
            <Route path="/vaults" component={Vault} />
            <Route path="/vault-redesign" component={VaultRedesign} />
            <Route path="/deals/:id" component={Deal} />
            <Route path="/deals/:id/outreach" component={OutreachPage} />
            <Route path="/deals/:id/setup/lenders" component={LenderSetupPage} />
            <Route path="/deals/:id/launch-email" component={LaunchEmailPage} />
            <Route path="/deals/:id/checklist" component={DealChecklist} />
            <Route path="/deals/:id/resources" component={DealResources} />
            <Route path="/deals/:id/requests" component={DealRequests} />
            <Route path="/deals-static" component={DealsStatic} />
            <Route path="/deals" component={Deals} />
            <Route path="/files/:fileId" component={FilePage} />
            <Route path="/address-book/companies" component={AddressBookCompaniesPage} />
            <Route path="/address-book/contacts" component={AddressBookContactsPage} />
            <Route path="/market" component={MarketDirectory} />
            <Route path="/market/directory" component={MarketDirectory} />
            <Route path="/market/recent-terms" component={MarketRecentTerms} />
            <Route path="/market/pulse" component={MarketPulse} />
            <Route path="/design/button" component={DesignButton} />
            <Route path="/design/header" component={DesignHeaderPage} />
            <Route path="/design/table" component={DesignTablePage} />
            <Route path="/design" component={DesignIndex} />

            <Route component={NotFound} />
          </Switch>
        </SidebarInset>
        </SidebarProvider>
        <VaultTour />
        <AllFilesTour />
        <DealTour />
      </DemoProvider>
      <IntroTooltip />
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
