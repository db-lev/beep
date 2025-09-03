
-- Update files on Deal ID 005cc630-8957-48d9-bc51-db0978504a6f with source "uploaded"
-- Set created_at to July 20th or August 7th 2025, and last_modified to match

UPDATE files 
SET 
  created_at = CASE 
    WHEN EXTRACT(epoch FROM RANDOM()) * 2 < 1 
    THEN '2025-07-20 ' || LPAD(FLOOR(RANDOM() * 24)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || '.000Z'
    ELSE '2025-08-07 ' || LPAD(FLOOR(RANDOM() * 24)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || '.000Z'
  END::timestamp,
  last_modified = CASE 
    WHEN EXTRACT(epoch FROM RANDOM()) * 2 < 1 
    THEN '2025-07-20 ' || LPAD(FLOOR(RANDOM() * 24)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || '.000Z'
    ELSE '2025-08-07 ' || LPAD(FLOOR(RANDOM() * 24)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || '.000Z'
  END::timestamp
WHERE id IN (
  SELECT f.id 
  FROM files f
  JOIN file_deals fd ON f.id = fd.file_id
  WHERE fd.deal_id = '005cc630-8957-48d9-bc51-db0978504a6f' 
  AND f.source = 'uploaded'
);

-- Update files on Deal ID d5a4bfbb-1383-42bd-bf65-07f1f4c24c73 with source "uploaded" 
-- Set created_at to July 22nd, July 24th, or August 5th 2025, and last_modified to match

UPDATE files 
SET 
  created_at = CASE 
    WHEN EXTRACT(epoch FROM RANDOM()) * 3 < 1 
    THEN '2025-07-22 ' || LPAD(FLOOR(RANDOM() * 24)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || '.000Z'
    WHEN EXTRACT(epoch FROM RANDOM()) * 3 < 2 
    THEN '2025-07-24 ' || LPAD(FLOOR(RANDOM() * 24)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || '.000Z'
    ELSE '2025-08-05 ' || LPAD(FLOOR(RANDOM() * 24)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || '.000Z'
  END::timestamp,
  last_modified = CASE 
    WHEN EXTRACT(epoch FROM RANDOM()) * 3 < 1 
    THEN '2025-07-22 ' || LPAD(FLOOR(RANDOM() * 24)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || '.000Z'
    WHEN EXTRACT(epoch FROM RANDOM()) * 3 < 2 
    THEN '2025-07-24 ' || LPAD(FLOOR(RANDOM() * 24)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || '.000Z'
    ELSE '2025-08-05 ' || LPAD(FLOOR(RANDOM() * 24)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || '.000Z'
  END::timestamp
WHERE id IN (
  SELECT f.id 
  FROM files f
  JOIN file_deals fd ON f.id = fd.file_id
  WHERE fd.deal_id = 'd5a4bfbb-1383-42bd-bf65-07f1f4c24c73' 
  AND f.source = 'uploaded'
);

-- Update files with source "email" to have created_at within last 8 hours
-- Set the created_at to a random time within the last 8 hours
UPDATE files 
SET created_at = NOW() - INTERVAL '1 hour' * (RANDOM() * 8)
WHERE source = 'email';

-- Update emails to match their file created_at times and set received_at accordingly
UPDATE emails 
SET 
  received_at = f.created_at,
  created_at = f.created_at,
  updated_at = CASE
    WHEN f.is_unread = false 
    THEN f.created_at + INTERVAL '1 minute' * (RANDOM() * 120) -- Random time between created_at and up to 2 hours later
    ELSE f.created_at
  END
FROM files f
WHERE emails.id = f.email_id 
AND f.source = 'email';

-- Update last_modified for email files based on whether they've been read
UPDATE files
SET last_modified = CASE
  WHEN is_unread = false 
  THEN created_at + INTERVAL '1 minute' * (RANDOM() * 240) -- Random time between created_at and up to 4 hours later
  ELSE created_at
END
WHERE source = 'email';
