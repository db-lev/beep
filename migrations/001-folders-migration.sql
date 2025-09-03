-- Migration: Convert file categories to folder structure
-- This migration creates the folders table and migrates existing data

BEGIN;

-- 1. Create folders table if it doesn't exist
CREATE TABLE IF NOT EXISTS "folders" (
    "id" varchar PRIMARY KEY DEFAULT gen_random_uuid(),
    "name" text NOT NULL,
    "deal_id" varchar REFERENCES "deals"("id"),
    "parent_id" varchar,
    "created_by" varchar REFERENCES "users"("id"),
    "created_at" timestamp DEFAULT now(),
    "updated_at" timestamp DEFAULT now()
);

-- 2. Add folder_id column to files table if it doesn't exist
ALTER TABLE "files" ADD COLUMN IF NOT EXISTS "folder_id" varchar REFERENCES "folders"("id");

-- 3. Convert existing categories to folders
-- Get unique combinations of dealId and category from files table
WITH category_folders AS (
    SELECT 
        gen_random_uuid() as folder_id,
        category as folder_name,
        deal_id
    FROM files 
    WHERE category IS NOT NULL 
    AND category != ''
    GROUP BY category, deal_id
)
INSERT INTO folders (id, name, deal_id, created_at, updated_at)
SELECT folder_id, folder_name, deal_id, now(), now()
FROM category_folders
ON CONFLICT DO NOTHING;

-- 4. Update files to reference the new folders
UPDATE files 
SET folder_id = folders.id
FROM folders
WHERE files.category = folders.name 
AND files.deal_id = folders.deal_id
AND files.category IS NOT NULL;

-- 5. Remove old columns (uncomment when ready to drop)
-- ALTER TABLE files DROP COLUMN IF EXISTS category;
-- ALTER TABLE files DROP COLUMN IF EXISTS folder;

COMMIT;