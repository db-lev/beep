import { db } from "./db";
import { sponsorContacts } from "@shared/schema";
import { sql } from "drizzle-orm";

async function migrateSponsorContactNames() {
  console.log("Starting sponsor contacts name migration...");
  
  try {
    // Step 1: Add new columns if they don't exist
    await db.execute(sql`
      ALTER TABLE sponsor_contacts 
      ADD COLUMN IF NOT EXISTS first_name TEXT,
      ADD COLUMN IF NOT EXISTS last_name TEXT
    `);
    
    console.log("Added firstName and lastName columns");
    
    // Step 2: Get all sponsor contacts
    const contacts = await db.execute(sql`
      SELECT id, name FROM sponsor_contacts WHERE name IS NOT NULL
    `);
    
    console.log(`Found ${contacts.length} contacts to migrate`);
    
    // Step 3: Split names and update records
    for (const contact of contacts) {
      if (contact.name) {
        const nameParts = contact.name.trim().split(/\s+/);
        const firstName = nameParts[0] || '';
        const lastName = nameParts.slice(1).join(' ') || '';
        
        await db.execute(sql`
          UPDATE sponsor_contacts 
          SET first_name = ${firstName}, 
              last_name = ${lastName}
          WHERE id = ${contact.id}
        `);
        
        console.log(`Migrated: ${contact.name} → ${firstName} ${lastName}`);
      }
    }
    
    // Step 4: Make the new columns NOT NULL after data is populated
    await db.execute(sql`
      ALTER TABLE sponsor_contacts 
      ALTER COLUMN first_name SET NOT NULL,
      ALTER COLUMN last_name SET NOT NULL
    `);
    
    // Step 5: Drop the old name column
    await db.execute(sql`
      ALTER TABLE sponsor_contacts 
      DROP COLUMN IF EXISTS name
    `);
    
    console.log("Migration completed successfully!");
    console.log("Dropped old 'name' column");
    
  } catch (error) {
    console.error("Migration failed:", error);
    throw error;
  }
}

// Run the migration
migrateSponsorContactNames()
  .then(() => {
    console.log("✅ Sponsor contacts name migration completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Migration failed:", error);
    process.exit(1);
  });