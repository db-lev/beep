import { db } from "./db";
import { dealLenders, vaultLenders } from "@shared/schema";
import { sql } from "drizzle-orm";

async function addLendersToDeals() {
  console.log("Adding lenders to deals and vaults...");
  
  try {
    // Get deals that are in Closing or Closed status
    const deals = await db.execute<{id: string, name: string, status: string}>(sql`
      SELECT id, name, status FROM deals 
      WHERE status IN ('Closing', 'Closed')
    `);

    // Get all lenders
    const lenders = await db.execute<{id: string, name: string}>(sql`
      SELECT id, name FROM lenders
    `);

    console.log(`Found ${deals.length} deals and ${lenders.length} lenders`);

    // Add all lenders to closing/closed deals
    for (const deal of deals) {
      for (const lender of lenders) {
        // Check if the relationship already exists
        const existing = await db.execute<{id: string}>(sql`
          SELECT id FROM deal_lenders 
          WHERE deal_id = ${deal.id} AND lender_id = ${lender.id}
        `);
        
        if (existing.length === 0) {
          await db.insert(dealLenders).values({
            dealId: deal.id,
            lenderId: lender.id,
            status: deal.status === 'Closed' ? 'Approved' : 'In Due Diligence'
          });
          console.log(`  Added ${lender.name} to ${deal.name}`);
        }
      }
      console.log(`✓ Processed deal: ${deal.name}`);
    }

    // Get existing vaults for closing/closed deals
    const vaults = await db.execute<{id: string, deal_id: string, deal_name: string}>(sql`
      SELECT v.id, v.deal_id, d.name as deal_name
      FROM vaults v
      JOIN deals d ON v.deal_id = d.id
      WHERE d.status IN ('Closing', 'Closed')
    `);

    console.log(`Found ${vaults.length} vaults for closing/closed deals`);

    // Add lenders to vaults
    for (const vault of vaults) {
      for (const lender of lenders) {
        // Check if the relationship already exists
        const existing = await db.execute<{id: string}>(sql`
          SELECT id FROM vault_lenders 
          WHERE vault_id = ${vault.id} AND lender_id = ${lender.id}
        `);
        
        if (existing.length === 0) {
          await db.insert(vaultLenders).values({
            vaultId: vault.id,
            lenderId: lender.id
          });
          console.log(`  Added ${lender.name} to vault for ${vault.deal_name}`);
        }
      }
      console.log(`✓ Processed vault for deal: ${vault.deal_name}`);
    }

    console.log("\n✅ Successfully added lenders to deals and vaults!");
    process.exit(0);
  } catch (error) {
    console.error("Failed to add lenders:", error);
    process.exit(1);
  }
}

addLendersToDeals();