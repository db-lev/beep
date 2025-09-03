import { db } from "./db";
import { vaultLenders } from "../shared/schema";
import { eq, and, sql } from "drizzle-orm";

async function cleanupDuplicateVaultLenders() {
  try {
    console.log("Starting cleanup of duplicate vault lenders...");
    
    // Find all duplicate vault-lender combinations
    const duplicates = await db.execute<{
      vault_id: string;
      lender_id: string;
      duplicate_count: number;
      ids_to_keep: string;
      ids_to_delete: string;
    }>(sql`
      WITH ranked_vault_lenders AS (
        SELECT 
          id,
          vault_id,
          lender_id,
          access_granted_at,
          ROW_NUMBER() OVER (
            PARTITION BY vault_id, lender_id 
            ORDER BY access_granted_at ASC, id ASC
          ) as rn
        FROM vault_lenders
      ),
      duplicates AS (
        SELECT 
          vault_id,
          lender_id,
          COUNT(*) as duplicate_count,
          MIN(CASE WHEN rn = 1 THEN id END) as id_to_keep,
          STRING_AGG(CASE WHEN rn > 1 THEN id::text END, ', ') as ids_to_delete
        FROM ranked_vault_lenders
        GROUP BY vault_id, lender_id
        HAVING COUNT(*) > 1
      )
      SELECT 
        vault_id,
        lender_id,
        duplicate_count,
        id_to_keep as ids_to_keep,
        ids_to_delete
      FROM duplicates
    `);
    
    if (duplicates.length === 0) {
      console.log("No duplicate vault lenders found!");
      return;
    }
    
    console.log(`Found ${duplicates.length} duplicate vault-lender combinations`);
    
    // Delete duplicates, keeping the oldest one for each vault-lender combination
    for (const dup of duplicates) {
      const idsToDelete = dup.ids_to_delete.split(', ').filter(id => id && id !== 'null');
      
      if (idsToDelete.length > 0) {
        console.log(`Removing ${idsToDelete.length} duplicate(s) for vault ${dup.vault_id} and lender ${dup.lender_id}`);
        
        for (const id of idsToDelete) {
          await db.delete(vaultLenders).where(eq(vaultLenders.id, id));
        }
      }
    }
    
    console.log("Cleanup completed successfully!");
    
    // Verify no duplicates remain
    const remainingDuplicates = await db.execute<{count: number}>(sql`
      SELECT COUNT(*) as count
      FROM (
        SELECT vault_id, lender_id, COUNT(*) as cnt
        FROM vault_lenders
        GROUP BY vault_id, lender_id
        HAVING COUNT(*) > 1
      ) as duplicates
    `);
    
    if (remainingDuplicates[0]?.count > 0) {
      console.warn(`Warning: ${remainingDuplicates[0].count} duplicate combinations still exist`);
    } else {
      console.log("✓ All duplicates have been removed");
    }
    
  } catch (error) {
    console.error("Error during cleanup:", error);
  }
}

// Run the cleanup
cleanupDuplicateVaultLenders();