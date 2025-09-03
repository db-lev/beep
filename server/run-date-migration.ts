
import { db } from './db';
import fs from 'fs';
import path from 'path';

async function runDateMigration() {
  try {
    console.log('Starting date migration...');
    
    // Read the SQL migration file
    const migrationPath = path.join(process.cwd(), 'migrations', 'update-file-dates.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    // Split by semicolons and execute each statement
    const statements = migrationSQL
      .split(';')
      .filter(statement => statement.trim().length > 0)
      .map(statement => statement.trim());
    
    for (const statement of statements) {
      console.log('Executing:', statement.substring(0, 100) + '...');
      await db.execute(statement);
    }
    
    console.log('Date migration completed successfully!');
    
    // Verify the updates
    const updatedFiles = await db.execute(`
      SELECT 
        f.id,
        f.name,
        f.source,
        f.created_at,
        f.last_modified,
        f.is_unread,
        fd.deal_id,
        e.received_at,
        e.created_at as email_created_at,
        e.updated_at as email_updated_at
      FROM files f
      LEFT JOIN file_deals fd ON f.id = fd.file_id
      LEFT JOIN emails e ON f.email_id = e.id
      WHERE f.source IN ('uploaded', 'email')
      ORDER BY f.source, f.created_at
    `);
    
    console.log('\nUpdated files summary:');
    console.log(JSON.stringify(updatedFiles, null, 2));
    
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
}

// Run the migration if this file is executed directly
if (require.main === module) {
  runDateMigration()
    .then(() => {
      console.log('Migration completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration failed:', error);
      process.exit(1);
    });
}

export { runDateMigration };
