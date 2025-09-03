
-- Fix file dates according to user requirements

-- 1. Update files on Deal ID 005cc630-8957-48d9-bc51-db0978504a6f with source "uploaded"
-- Set created_at to July 20th OR August 7th 2025, last_modified to match created_at

UPDATE files 
SET 
  created_at = CASE 
    WHEN RANDOM() < 0.5 
    THEN ('2025-07-20 ' || LPAD(FLOOR(RANDOM() * 24)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0'))::timestamp
    ELSE ('2025-08-07 ' || LPAD(FLOOR(RANDOM() * 24)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0'))::timestamp
  END
WHERE id IN (
  SELECT f.id 
  FROM files f
  JOIN file_deals fd ON f.id = fd.file_id
  WHERE fd.deal_id = '005cc630-8957-48d9-bc51-db0978504a6f' 
  AND f.source = 'uploaded'
);

-- Update last_modified to match created_at for these files
UPDATE files 
SET last_modified = created_at
WHERE id IN (
  SELECT f.id 
  FROM files f
  JOIN file_deals fd ON f.id = fd.file_id
  WHERE fd.deal_id = '005cc630-8957-48d9-bc51-db0978504a6f' 
  AND f.source = 'uploaded'
);

-- 2. Update files on Deal ID d5a4bfbb-1383-42bd-bf65-07f1f4c24c73 with source "uploaded"
-- Set created_at to July 22nd OR July 24th OR August 5th 2025, last_modified to match created_at

UPDATE files 
SET 
  created_at = CASE 
    WHEN RANDOM() < 0.33 
    THEN ('2025-07-22 ' || LPAD(FLOOR(RANDOM() * 24)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0'))::timestamp
    WHEN RANDOM() < 0.66 
    THEN ('2025-07-24 ' || LPAD(FLOOR(RANDOM() * 24)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0'))::timestamp
    ELSE ('2025-08-05 ' || LPAD(FLOOR(RANDOM() * 24)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0') || ':' || LPAD(FLOOR(RANDOM() * 60)::text, 2, '0'))::timestamp
  END
WHERE id IN (
  SELECT f.id 
  FROM files f
  JOIN file_deals fd ON f.id = fd.file_id
  WHERE fd.deal_id = 'd5a4bfbb-1383-42bd-bf65-07f1f4c24c73' 
  AND f.source = 'uploaded'
);

-- Update last_modified to match created_at for these files
UPDATE files 
SET last_modified = created_at
WHERE id IN (
  SELECT f.id 
  FROM files f
  JOIN file_deals fd ON f.id = fd.file_id
  WHERE fd.deal_id = 'd5a4bfbb-1383-42bd-bf65-07f1f4c24c73' 
  AND f.source = 'uploaded'
);

-- 3. Update files with source "email" to have created_at within last 8 hours (TODAY)
UPDATE files 
SET created_at = NOW() - INTERVAL '1 hour' * (RANDOM() * 8)
WHERE source = 'email';

-- Update emails to match their file created_at times
UPDATE emails 
SET 
  received_at = f.created_at,
  created_at = f.created_at,
  updated_at = CASE
    WHEN f.is_unread = false 
    THEN f.created_at + INTERVAL '1 minute' * (RANDOM() * 480) -- Random time up to 8 hours after created_at but before now
    ELSE f.created_at
  END
FROM files f
WHERE emails.id = f.email_id 
AND f.source = 'email';

-- Update last_modified for email files based on whether they've been read
UPDATE files
SET last_modified = CASE
  WHEN is_unread = false 
  THEN created_at + INTERVAL '1 minute' * (RANDOM() * 480) -- Random time after created_at but before now
  ELSE created_at
END
WHERE source = 'email';
