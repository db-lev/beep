import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";

export function TestingNav() {
  const [location, setLocation] = useLocation();

  return (
    <div className="flex items-center justify-between px-6 py-2 border-b bg-background">
      <Button 
        variant="ghost" 
        size="sm"
        onClick={() => setLocation("/")}
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back
      </Button>
      
      <div className="flex space-x-1">
        <Button 
          variant="ghost" 
          size="sm"
          data-state={location === "/vault-testing" ? "active" : undefined}
          onClick={() => setLocation("/vault-testing")}
        >
          Vault Preview
        </Button>
        <Button 
          variant="ghost" 
          size="sm"
          data-state={location === "/email-tester" ? "active" : undefined}
          onClick={() => setLocation("/email-tester")}
        >
          Vault Email
        </Button>
        <Button 
          variant="ghost" 
          size="sm"
          data-state={location === "/email-testing-enhanced" ? "active" : undefined}
          onClick={() => setLocation("/email-testing-enhanced")}
        >
          Email Conversations
        </Button>
      </div>
      
      <div className="w-20" /> {/* Spacer for centering */}
    </div>
  );
}