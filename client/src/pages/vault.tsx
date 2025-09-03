import { useLocation } from "wouter";
import { SharedFilesContainer } from "@/components/vault/shared-files-container";
import { PrivateFilesContainer } from "@/components/vault/private-files-container";
import { VaultsView } from "@/components/vault/vaults-view";

export default function Vault() {
  const [location] = useLocation();

  // Check which view to show based on route
  const isPrivate = location === "/files/private";
  const isVaults = location === "/vaults";

  if (isVaults) {
    // Show the vaults grid view
    return <VaultsView />;
  }

  if (isPrivate) {
    // Private files view
    return <PrivateFilesContainer />;
  }

  // Default to shared files for /files or /files/shared
  return <SharedFilesContainer />;
}