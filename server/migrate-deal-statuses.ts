import { db } from "./db";
import { deals } from "@shared/schema";
import { sql } from "drizzle-orm";

export async function migrateDealStatuses() {
  console.log("Migrating old deal statuses to new system...");
  
  // Map old statuses to new statuses
  const statusMappings = [
    { old: "Active", new: "Lead" },
    { old: "Pending", new: "Lead" },
    { old: "Under Review", new: "Preparing Materials" },
    { old: "Closing", new: "Closing" }, // This one stays the same
    { old: "Closed", new: "Closed" }, // This one stays the same
  ];

  for (const mapping of statusMappings) {
    try {
      const result = await db
        .update(deals)
        .set({ status: mapping.new })
        .where(sql`${deals.status} = ${mapping.old}`)
        .returning();
        
      if (result.length > 0) {
        console.log(`Updated ${result.length} deals from "${mapping.old}" to "${mapping.new}"`);
      }
    } catch (error) {
      console.error(`Failed to update status from "${mapping.old}" to "${mapping.new}":`, error);
    }
  }
  
  console.log("Deal status migration complete!");
}

// Run the migration
migrateDealStatuses()
  .then(() => {
    console.log("Migration completed successfully!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Migration failed:", error);
    process.exit(1);
  });