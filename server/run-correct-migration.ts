
import { db } from './db';
import fs from 'fs';
import path from 'path';

async function runCorrectMigration() {
  try {
    console.log('Running CORRECTED date migration...');
    
    // Read the corrected migration file
    const migrationPath = path.join(process.cwd(), '..', 'migrations', 'fix-file-dates-correct.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    // Split by semicolons and execute each statement
    const statements = migrationSQL
      .split(';')
      .filter(statement => statement.trim().length > 0)
      .map(statement => statement.trim());
    
    for (const statement of statements) {
      console.log('Executing:', statement.substring(0, 80) + '...');
      await db.execute(statement);
    }
    
    console.log('Corrected date migration completed successfully!');
    
    // Verify the updates
    const updatedFiles = await db.execute(`
      SELECT 
        f.id,
        f.name,
        f.source,
        f.created_at,
        f.last_modified,
        f.is_unread,
        fd.deal_id
      FROM files f
      LEFT JOIN file_deals fd ON f.id = fd.file_id
      WHERE f.source IN ('uploaded', 'email')
      ORDER BY f.source, f.created_at
    `);
    
    console.log('\nUpdated files with CORRECT dates:');
    console.log(JSON.stringify(updatedFiles, null, 2));
    
  } catch (error) {
    console.error('Corrected migration failed:', error);
    throw error;
  }
}

// Run the corrected migration if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runCorrectMigration()
    .then(() => {
      console.log('Corrected migration completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Corrected migration failed:', error);
      process.exit(1);
    });
}

export { runCorrectMigration };
