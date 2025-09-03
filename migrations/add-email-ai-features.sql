-- Migration: Add Email and AI Features
-- This migration adds support for email-sourced files and AI recommendations

-- 1. Create emails table for tracking email sources
CREATE TABLE IF NOT EXISTS emails (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  sender VARCHAR NOT NULL,
  sender_name VARCHAR,
  recipients TEXT[],
  cc TEXT[],
  bcc TEXT[],
  subject TEXT,
  body TEXT,
  thread_id VARCHAR,
  received_at TIMESTAMP NOT NULL,
  is_read BOOLEAN DEFAULT false,
  importance VARCHAR DEFAULT 'normal', -- 'low', 'normal', 'high'
  owner_id VARCHAR REFERENCES users(id) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Add email and AI columns to files table
ALTER TABLE files 
ADD COLUMN IF NOT EXISTS email_id VARCHAR REFERENCES emails(id),
ADD COLUMN IF NOT EXISTS ai_confidence_score FLOAT,
ADD COLUMN IF NOT EXISTS ai_extracted_context JSONB,
ADD COLUMN IF NOT EXISTS is_unread BOOLEAN DEFAULT false;

-- 3. Add AI recommendation columns to file_deals junction table
ALTER TABLE file_deals
ADD COLUMN IF NOT EXISTS added_by_ai BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS ai_reason TEXT,
ADD COLUMN IF NOT EXISTS ai_confidence FLOAT,
ADD COLUMN IF NOT EXISTS user_action VARCHAR DEFAULT 'pending', -- 'pending', 'accepted', 'rejected'
ADD COLUMN IF NOT EXISTS action_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS action_by VARCHAR REFERENCES users(id);

-- 4. Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_emails_owner_id ON emails(owner_id);
CREATE INDEX IF NOT EXISTS idx_emails_received_at ON emails(received_at DESC);
CREATE INDEX IF NOT EXISTS idx_emails_thread_id ON emails(thread_id);
CREATE INDEX IF NOT EXISTS idx_files_email_id ON files(email_id);
CREATE INDEX IF NOT EXISTS idx_file_deals_added_by_ai ON file_deals(added_by_ai);
CREATE INDEX IF NOT EXISTS idx_file_deals_user_action ON file_deals(user_action);

-- 5. Add comments for documentation
COMMENT ON TABLE emails IS 'Stores email metadata for files sourced from email';
COMMENT ON COLUMN files.email_id IS 'Reference to the email this file was attached to';
COMMENT ON COLUMN files.ai_confidence_score IS 'AI confidence score (0-1) for automatic categorization';
COMMENT ON COLUMN files.ai_extracted_context IS 'JSON object containing AI-extracted entities and context';
COMMENT ON COLUMN file_deals.added_by_ai IS 'Whether this file-deal relationship was created by AI';
COMMENT ON COLUMN file_deals.ai_reason IS 'Human-readable explanation of why AI added this file to the deal';
COMMENT ON COLUMN file_deals.user_action IS 'User response to AI recommendation: pending, accepted, or rejected';