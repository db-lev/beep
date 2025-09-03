#!/usr/bin/env tsx
/**
 * Migration script to create vault_shares for all existing placements
 * This ensures all lenders who have placements also have corresponding vault_shares
 */

import { db } from "./server/db";
import { placements, vaults, vaultShares, vaultAccessTokens, lenders } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { randomUUID } from "crypto";

async function migrate() {
  console.log("Starting vault_shares migration...");
  
  try {
    // Get all placements
    const allPlacements = await db.select().from(placements);
    
    console.log(`Found ${allPlacements.length} placements to process`);
    
    let created = 0;
    let skipped = 0;
    
    for (const placement of allPlacements) {
      // Get all vaults for this deal
      const dealVaults = await db.select().from(vaults).where(eq(vaults.dealId, placement.dealId));
      
      console.log(`Processing placement ${placement.id} for deal ${placement.dealId} (${dealVaults.length} vaults)`);
      
      for (const vault of dealVaults) {
        // Check if vault_share already exists for this lender and vault
        const existingShares = await db.select().from(vaultShares)
          .where(and(
            eq(vaultShares.vaultId, vault.id),
            eq(vaultShares.lenderId, placement.lenderId)
          ));
        
        if (existingShares.length > 0) {
          console.log(`  - Vault share already exists for lender ${placement.lenderId} on vault ${vault.id}`);
          skipped++;
          continue;
        }
        
        // Get lender details for the share name
        const lenderResult = await db.select().from(lenders).where(eq(lenders.id, placement.lenderId));
        const lender = lenderResult[0];
        
        // Create vault share
        const [newShare] = await db.insert(vaultShares).values({
          vaultId: vault.id,
          shareType: 'lender',
          lenderId: placement.lenderId,
          sponsorId: null,
          customGroupId: null,
          individualEmail: null,
          shareName: `${lender?.name || 'Unknown Lender'} - Vault Access`,
          accessMode: 'anyone_at_org',
          canDownload: true,
          canUpload: false,
          canRequest: true,
          requireNda: false,
          watermark: false,
          isActive: placement.status !== 'new', // Active if status is not "new"
          createdAt: new Date(),
          updatedAt: new Date(),
        }).returning();
        
        console.log(`  ✓ Created vault share for lender ${lender?.name} on vault ${vault.id} (active: ${placement.status !== 'new'})`);
        
        // Create an access token for the share
        const [token] = await db.insert(vaultAccessTokens).values({
          vaultShareId: newShare.id,
          accessToken: randomUUID().replace(/-/g, ''),
          expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
          createdAt: new Date(),
        }).returning();
        
        console.log(`  ✓ Created access token for vault share ${newShare.id}`);
        created++;
      }
    }
    
    console.log("\n✅ Migration complete!");
    console.log(`   Created: ${created} vault shares`);
    console.log(`   Skipped: ${skipped} (already existed)`);
    
  } catch (error) {
    console.error("❌ Migration failed:", error);
    process.exit(1);
  }
  
  process.exit(0);
}

// Run the migration
migrate();