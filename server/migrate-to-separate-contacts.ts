import { db } from "./db";
import { sql } from "drizzle-orm";

async function migrateToSeparateContactsTables() {
  try {
    console.log("Starting migration to separate contact tables...");

    // Step 1: Create lender_contacts table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS lender_contacts (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        lender_id VARCHAR NOT NULL REFERENCES lenders(id),
        name TEXT NOT NULL,
        email TEXT,
        phone TEXT,
        title TEXT,
        contact_type TEXT NOT NULL,
        is_primary BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);
    console.log("✓ Created lender_contacts table");

    // Step 2: Create sponsor_contacts table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS sponsor_contacts (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        sponsor_id VARCHAR NOT NULL REFERENCES sponsors(id),
        name TEXT NOT NULL,
        email TEXT,
        phone TEXT,
        title TEXT,
        contact_type TEXT NOT NULL,
        is_primary BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `);
    console.log("✓ Created sponsor_contacts table");

    // Step 3: Migrate lender contacts from contacts table
    await db.execute(sql`
      INSERT INTO lender_contacts (id, lender_id, name, email, phone, title, contact_type, is_primary, created_at, updated_at)
      SELECT id, entity_id, name, email, phone, title, contact_type, is_primary, created_at, updated_at
      FROM contacts
      WHERE entity = 'Lender'
    `);
    console.log("✓ Migrated lender contacts");

    // Step 4: Migrate sponsor contacts from contacts table
    await db.execute(sql`
      INSERT INTO sponsor_contacts (id, sponsor_id, name, email, phone, title, contact_type, is_primary, created_at, updated_at)
      SELECT id, entity_id, name, email, phone, title, contact_type, is_primary, created_at, updated_at
      FROM contacts
      WHERE entity = 'Sponsor'
    `);
    console.log("✓ Migrated sponsor contacts");

    // Step 5: Update deal_lenders table foreign key if it exists
    try {
      // First drop the old constraint if it exists
      await db.execute(sql`
        ALTER TABLE deal_lenders 
        DROP CONSTRAINT IF EXISTS deal_lenders_primary_contact_id_contacts_id_fk
      `);
      
      // Add new constraint to lender_contacts
      await db.execute(sql`
        ALTER TABLE deal_lenders 
        ADD CONSTRAINT deal_lenders_primary_contact_id_lender_contacts_id_fk
        FOREIGN KEY (primary_contact_id) REFERENCES lender_contacts(id)
      `);
      console.log("✓ Updated deal_lenders foreign key");
    } catch (err) {
      console.log("Note: deal_lenders foreign key update skipped (may already be correct)");
    }

    // Step 6: Drop the old contacts table
    await db.execute(sql`DROP TABLE IF EXISTS contacts CASCADE`);
    console.log("✓ Dropped old contacts table");

    console.log("\n✅ Migration to separate contact tables completed successfully!");
    
    // Show the migrated data
    const lenderContactsCount = await db.execute(sql`SELECT COUNT(*) as count FROM lender_contacts`);
    const sponsorContactsCount = await db.execute(sql`SELECT COUNT(*) as count FROM sponsor_contacts`);
    
    console.log(`\n📊 Migration Summary:`);
    console.log(`  • Lender contacts migrated: ${lenderContactsCount.rows[0].count}`);
    console.log(`  • Sponsor contacts migrated: ${sponsorContactsCount.rows[0].count}`);

    process.exit(0);
  } catch (error) {
    console.error("Error during migration:", error);
    process.exit(1);
  }
}

migrateToSeparateContactsTables();