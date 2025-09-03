import { db } from "./db";
import { vaults, vaultLenders, lenders } from "../shared/schema";
import { eq } from "drizzle-orm";

async function addLendersToVault() {
  try {
    // Get all vaults
    const allVaults = await db.select().from(vaults);
    console.log(`Found ${allVaults.length} vaults`);

    // Get all lenders
    const allLenders = await db.select().from(lenders);
    console.log(`Found ${allLenders.length} lenders`);

    if (allVaults.length === 0 || allLenders.length === 0) {
      console.log("No vaults or lenders found");
      return;
    }

    // Add lenders to each vault
    for (const vault of allVaults) {
      console.log(`\nProcessing vault: ${vault.name}`);
      
      // Check existing vault-lender relationships
      const existingVaultLenders = await db.select()
        .from(vaultLenders)
        .where(eq(vaultLenders.vaultId, vault.id));
      
      if (existingVaultLenders.length > 0) {
        console.log(`  - Already has ${existingVaultLenders.length} lenders, skipping`);
        continue;
      }

      // Add all lenders to this vault for testing
      for (const lender of allLenders) {
        await db.insert(vaultLenders).values({
          vaultId: vault.id,
          lenderId: lender.id,
          addedAt: new Date()
        });
        console.log(`  - Added ${lender.name} to vault`);
      }
    }

    console.log("\nSuccessfully added lenders to vaults!");
  } catch (error) {
    console.error("Error adding lenders to vaults:", error);
  }
}

// Run the script
addLendersToVault();