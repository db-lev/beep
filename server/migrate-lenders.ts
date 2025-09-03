import { db } from "./db";
import { sponsors, lenders, lenderContacts, dealLenders, vaultLenders } from "@shared/schema";
import { sql } from "drizzle-orm";

async function migrateAddLendersTables() {
  console.log("Starting lenders and sponsors tables migration...");
  
  try {
    // Create sponsors table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS sponsors (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        name TEXT NOT NULL,
        email TEXT,
        phone TEXT,
        company TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);
    console.log("✓ Created sponsors table");

    // Create lenders table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS lenders (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        name TEXT NOT NULL UNIQUE,
        type TEXT NOT NULL,
        city TEXT,
        state TEXT,
        logo_url TEXT,
        website TEXT,
        notes TEXT,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);
    console.log("✓ Created lenders table");

    // Create lender_contacts table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS lender_contacts (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        lender_id VARCHAR NOT NULL REFERENCES lenders(id),
        name TEXT NOT NULL,
        email TEXT,
        phone TEXT,
        title TEXT,
        contact_type TEXT NOT NULL,
        is_primary BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);
    console.log("✓ Created lender_contacts table");

    // Create deal_lenders table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS deal_lenders (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        deal_id VARCHAR NOT NULL REFERENCES deals(id),
        lender_id VARCHAR NOT NULL REFERENCES lenders(id),
        status TEXT NOT NULL DEFAULT 'Deal Sent',
        primary_contact_id VARCHAR REFERENCES lender_contacts(id),
        last_reply_date TIMESTAMP,
        next_steps TEXT,
        notes TEXT,
        added_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);
    console.log("✓ Created deal_lenders table");

    // Add is_lender_specific column to vaults if it doesn't exist
    await db.execute(sql`
      ALTER TABLE vaults 
      ADD COLUMN IF NOT EXISTS is_lender_specific BOOLEAN DEFAULT FALSE
    `);
    console.log("✓ Added is_lender_specific column to vaults");

    // Create vault_lenders table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS vault_lenders (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        vault_id VARCHAR NOT NULL REFERENCES vaults(id),
        lender_id VARCHAR NOT NULL REFERENCES lenders(id),
        access_granted_at TIMESTAMP DEFAULT NOW(),
        access_expires_at TIMESTAMP,
        last_accessed_at TIMESTAMP
      )
    `);
    console.log("✓ Created vault_lenders table");

    // Add sponsor_id to deals table if it doesn't exist
    await db.execute(sql`
      ALTER TABLE deals 
      ADD COLUMN IF NOT EXISTS sponsor_id VARCHAR
    `);
    console.log("✓ Added sponsor_id column to deals");

    // Now add sample lenders
    const sampleLenders = [
      { name: "Liberty Bankers Life", type: "Life Insurance Company", city: "Dallas", state: "TX" },
      { name: "Deutsche Bank", type: "Regional Bank", city: "New York", state: "NY" },
      { name: "LMF Commercial", type: "Middle Market Debt Fund", city: "Los Angeles", state: "CA" },
      { name: "Goldman Sachs", type: "Regional Bank", city: "New York", state: "NY" },
      { name: "RGA Reinsurance Co.", type: "Life Insurance Company", city: "St. Louis", state: "MO" }
    ];

    for (const lender of sampleLenders) {
      const [createdLender] = await db.insert(lenders).values(lender).returning();
      console.log(`✓ Created lender: ${lender.name}`);

      // Add a primary contact for each lender
      await db.insert(lenderContacts).values({
        lenderId: createdLender.id,
        name: `${lender.name} Team`,
        email: `contact@${lender.name.toLowerCase().replace(/\s+/g, '')}.com`,
        contactType: "Primary",
        isPrimary: true
      });
    }

    // Get deals that are in Closing or Closed status
    const dealsToUpdate = await db.execute<{id: string, name: string, status: string}>(sql`
      SELECT id, name, status FROM deals 
      WHERE status IN ('Closing', 'Closed')
    `);

    // Get all lenders
    const allLenders = await db.execute<{id: string, name: string}>(sql`
      SELECT id, name FROM lenders
    `);

    // Add all lenders to closing/closed deals
    if (dealsToUpdate && allLenders) {
      for (const deal of dealsToUpdate) {
        for (const lender of allLenders) {
          // Check if the relationship already exists
          const existing = await db.execute(sql`
            SELECT id FROM deal_lenders 
            WHERE deal_id = ${deal.id} AND lender_id = ${lender.id}
          `);
          
          if (existing.length === 0) {
            await db.insert(dealLenders).values({
              dealId: deal.id,
              lenderId: lender.id,
              status: deal.status === 'Closed' ? 'Approved' : 'In Due Diligence'
            });
          }
        }
        console.log(`✓ Added lenders to deal: ${deal.name}`);
      }
    }

    // Add lenders to existing vaults for closing/closed deals
    const vaultsToUpdate = await db.execute<{id: string, deal_id: string, status: string}>(sql`
      SELECT v.id, v.deal_id, d.status 
      FROM vaults v
      JOIN deals d ON v.deal_id = d.id
      WHERE d.status IN ('Closing', 'Closed')
    `);

    if (vaultsToUpdate && allLenders) {
      for (const vault of vaultsToUpdate) {
        for (const lender of allLenders) {
          // Check if the relationship already exists
          const existing = await db.execute(sql`
            SELECT id FROM vault_lenders 
            WHERE vault_id = ${vault.id} AND lender_id = ${lender.id}
          `);
          
          if (existing.length === 0) {
            await db.insert(vaultLenders).values({
              vaultId: vault.id,
              lenderId: lender.id
            });
          }
        }
        console.log(`✓ Added lenders to vault for deal ${vault.deal_id}`);
      }
    }

    console.log("\n✅ Migration completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Migration failed:", error);
    process.exit(1);
  }
}

migrateAddLendersTables();