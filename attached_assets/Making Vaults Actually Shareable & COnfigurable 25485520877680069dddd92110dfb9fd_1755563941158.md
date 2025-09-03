# Making Vaults Actually Shareable & COnfigurable

I'll spend the next 20 minutes analyzing the vault sharing configuration and planning the architecture to make these permissions real.

Searched for "Find tables related to lender contacts, users, or individual access permissions to understand how we might track individual user access to vaults"

Planned vault access configuration strategy (10 seconds)

Vault Access Architecture Plan

After reviewing the vault sharing interface and existing database schema, here's a comprehensive plan to make the permission system functional:

Current State Analysis

**Existing Infrastructure:**

- `vault_lenders` table already has the core permission fields
- `lender_contacts` table exists for individual contacts
- Access types defined: `anyone`, `primary_manage`, `primary_view`, `invite_only`
- Permission flags: `canDownload`, `canUpload`, `canRequest`, `requireNda`, `watermark`

Architecture Plan

1. **Database Schema Enhancements**

**New Tables Needed:**

```
vault_access_links
- id (UUID)
- vault_lender_id (FK to vault_lenders)
- access_token (unique, encrypted)
- link_type (magic_link, permanent, temporary)
- expires_at
- max_uses (null = unlimited)
- current_uses (counter)
- created_by (user who generated link)
- created_at
vault_access_sessions
- id (UUID)
- vault_lender_id (FK)
- contact_email (who accessed)
- contact_id (FK to lender_contacts, nullable)
- session_token
- ip_address
- user_agent
- started_at
- ended_at
- actions_taken (JSONB - download/upload events)
vault_contact_permissions
- id (UUID)
- vault_lender_id (FK)
- lender_contact_id (FK)
- override_access (boolean - overrides org-level settings)
- custom_permissions (JSONB - if different from org defaults)
- invited_at
- accepted_at

```

2. **Access Control Logic**

**Access Type Behaviors:**

- **"Anyone"**: Any authenticated contact from the lender org can access
- **"Primary Contact can Manage"**: Only primary contact can access AND modify permissions
- **"Primary Contact can View"**: Only primary contact can access, read-only
- **"Invite Only"**: Specific contacts must be explicitly invited via vault_contact_permissions

**Authentication Flow:**

1. Generate unique link per lender: `/vault/{vaultId}?token={encrypted_token}`
2. Token validates against vault_access_links table
3. User provides email for verification
4. System checks if email domain matches lender domain OR is in lender_contacts
5. Creates vault_access_session for tracking

3. **Permission Enforcement**

**Download Permission:**

- When `canDownload = false`: Files stream for viewing only, no download button
- Implement server-side streaming with disabled right-click/save

**Upload Permission:**

- When `canUpload = true`: Show upload zones in vault UI
- Uploaded files tagged with uploader identity

**Request Files:**

- When `canRequest = true`: Show "Request Files" button
- Creates notifications for deal team

**NDA Requirement:**

- When `requireNda = true`: First-time visitors see NDA modal
- Must accept before accessing files
- Store acceptance in vault_access_sessions

**Watermarking:**

- When `watermark = true`: PDFs get dynamic watermark with viewer info
- Watermark includes: viewer email, company, timestamp, "CONFIDENTIAL"

4. **Private Vaults**

When "Create Private Vault" is clicked:

1. Create new vault with `isLenderSpecific = true`
2. Copy selected files to new vault
3. Set restricted permissions for that specific lender
4. Generate unique access link

5. **Link Management**

**Link Generation Strategy:**

- Each lender gets unique base URL
- Links contain encrypted payload with:
    - vault_id
    - lender_id
    - permissions snapshot
    - expiration
- Short URLs via redirect service for sharing

**Security Measures:**

- Rate limiting per IP
- Session timeout after inactivity
- Audit log all access attempts
- Email notifications on first access

6. **Contacts Tab Implementation**

The Contacts tab visual indicators mean:

- **Green check**: Has access based on current access_type setting
- **Red ban**: No access based on current rules
- **"Unknown Lender Members"**: Catch-all for emails not in our contacts database

**Contact Resolution:**

1. Check lender_contacts table for known contacts
2. For unknown emails, validate domain matches lender
3. Apply access rules based on access_type setting

7. **Data Flow for Saving Settings**

When user changes settings in popover:

1. Update vault_lenders record immediately
2. Invalidate existing access links if permissions reduced
3. Send notification emails if access expanded
4. Log permission change in audit trail

8. **Real-time Permission Checks**

When external user accesses vault:

```
1. Validate access token
2. Check vault_lenders.accessType
3. Verify user identity against rules
4. Apply permission flags for UI rendering
5. Track all actions in vault_access_sessions
6. Apply watermark/NDA requirements in real-time

```

Implementation Priority

**Phase 1 (Core Access):**

- Update vault_lenders when settings change
- Generate basic access links
- Implement access_type validation

**Phase 2 (Permissions):**

- Enforce download/upload restrictions
- Add NDA acceptance flow
- Implement file request system

**Phase 3 (Advanced):**

- Watermarking system
- Private vault creation
- Detailed audit logs
- Contact-specific overrides

**Phase 4 (Polish):**

- Email notifications
- Access analytics dashboard
- Bulk permission management
- Link expiration management

This architecture ensures the business model is protected (vault access only after placement launch) while providing granular control over who can access vaults and what they can do.