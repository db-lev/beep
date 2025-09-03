import { db } from "./db";
import { sql } from "drizzle-orm";
import { contacts, sponsors } from "@shared/schema";

async function migrateContactsTable() {
  try {
    console.log("Starting contacts table migration...");

    // Step 1: Rename lender_contacts table to contacts
    try {
      await db.execute(sql`ALTER TABLE lender_contacts RENAME TO contacts`);
      console.log("✓ Renamed lender_contacts table to contacts");
    } catch (err) {
      console.log("Table may already be renamed, continuing...");
    }

    // Step 2: Add entity and entity_id columns if they don't exist
    try {
      await db.execute(sql`ALTER TABLE contacts ADD COLUMN IF NOT EXISTS entity TEXT`);
      await db.execute(sql`ALTER TABLE contacts ADD COLUMN IF NOT EXISTS entity_id VARCHAR`);
      console.log("✓ Added entity and entity_id columns");
    } catch (err) {
      console.log("Columns may already exist, continuing...");
    }

    // Step 3: Update existing records to have entity = 'Lender' and entity_id = lender_id
    try {
      await db.execute(sql`UPDATE contacts SET entity = 'Lender', entity_id = lender_id WHERE entity IS NULL`);
      console.log("✓ Updated existing contacts to be Lender entities");
    } catch (err) {
      console.log("Records may already be updated, continuing...");
    }

    // Step 4: Set entity as NOT NULL after updating existing records
    try {
      await db.execute(sql`ALTER TABLE contacts ALTER COLUMN entity SET NOT NULL`);
      console.log("✓ Set entity column as NOT NULL");
    } catch (err) {
      console.log("Column constraint may already be set, continuing...");
    }

    // Step 5: Drop the old lender_id column foreign key constraint
    try {
      await db.execute(sql`ALTER TABLE contacts DROP CONSTRAINT IF EXISTS lender_contacts_lender_id_lenders_id_fk`);
      console.log("✓ Dropped old foreign key constraint");
    } catch (err) {
      console.log("Constraint may already be dropped, continuing...");
    }

    // Step 6: Drop the old lender_id column
    try {
      await db.execute(sql`ALTER TABLE contacts DROP COLUMN IF EXISTS lender_id`);
      console.log("✓ Dropped old lender_id column");
    } catch (err) {
      console.log("Column may already be dropped, continuing...");
    }

    // Step 7: Create Ampere Capital sponsor
    const existingSponsors = await db.select().from(sponsors);
    
    if (existingSponsors.length === 0) {
      const [ampereSponsor] = await db.insert(sponsors).values({
        name: "Ampere Capital",
        company: "Ampere Capital Partners",
        email: "info@amperecapital.com",
        phone: "(212) 555-0100"
      }).returning();
      
      console.log("✓ Created Ampere Capital sponsor:", ampereSponsor);

      // Step 7: Add a contact for Ampere Capital
      await db.insert(contacts).values({
        entity: "Sponsor",
        entityId: ampereSponsor.id,
        name: "Michael Chen",
        email: "michael.chen@amperecapital.com",
        phone: "(212) 555-0101",
        title: "Managing Partner",
        contactType: "Primary",
        isPrimary: true
      });
      
      console.log("✓ Created Michael Chen as primary contact for Ampere Capital");
    } else {
      console.log("Sponsors already exist, skipping creation");
    }

    console.log("\n✅ Contacts table migration completed successfully!");

    process.exit(0);
  } catch (error) {
    console.error("Error during migration:", error);
    process.exit(1);
  }
}

migrateContactsTable();