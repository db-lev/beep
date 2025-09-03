import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, numeric, json, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Document types table - centralized document type definitions with scope
export const documentTypes = pgTable("document_types", {
  id: integer("id").primaryKey(),
  documentType: text("document_type").notNull().unique(),
  documentScope: text("document_scope", {
    enum: ["borrower", "deal", "deal_book"]
  }).notNull(),
  isVisible: boolean("is_visible").default(true),
  documentRequestType: text("document_request_type", {
    enum: ["recommended", "supporting"]
  }),
  insertedAt: timestamp("inserted_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Type exports for document types
export const insertDocumentTypeSchema = createInsertSchema(documentTypes);
export type InsertDocumentType = z.infer<typeof insertDocumentTypeSchema>;
export type DocumentType = typeof documentTypes.$inferSelect;

// Company settings table - singleton for company-wide configuration
export const companySettings = pgTable("company_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyName: text("company_name").notNull(),
  logo: text("logo"), // URL to company logo
  primaryColor: text("primary_color"), // Hex color for branding
  address: text("address"),
  phone: text("phone"),
  email: text("email"),
  website: text("website"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  avatar: text("avatar"),
  role: text("role"), // Broker, Sponsor, Lender, etc.
  profileImage: text("profile_image"),
});

export const deals = pgTable("deals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  address: text("address"),
  addressStreet: text("address_street"),
  addressCity: text("address_city"),
  addressState: text("address_state"),
  addressZip: text("address_zip"),
  status: text("status", { 
    enum: [
      "Lead",
      "Preparing Materials",
      "Reaching out to Lenders",
      "Negotiating & Selecting",
      "Closing",
      "Closed",
      "Archived"
    ]
  }).notNull(),
  loanAmount: numeric("loan_amount"),
  loanType: text("loan_type", {
    enum: ["Permanent", "Bridge", "Land", "Construction"]
  }),
  transactionType: text("transaction_type", {
    enum: ["Refinance", "Acquisition"]
  }),
  assetType: text("asset_type", {
    enum: ["Office", "Retail", "Industrial", "Hospitality", "Senior Housing", "Single Family Residential", "Land", "Specialty", "Multifamily"]
  }),
  sponsorId: varchar("sponsor_id"), // One sponsor per deal - forward reference
  imageUrl: text("image_url"),
  lastUpdated: timestamp("last_updated").defaultNow(),
  fileCount: integer("file_count").default(0),
  createdBy: varchar("created_by").references(() => users.id),
});

// Deal team members - multiple users can be on a deal team
export const dealMembers = pgTable("deal_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  dealId: varchar("deal_id").references(() => deals.id).notNull(),
  userId: varchar("user_id").references(() => users.id).notNull(),
  role: text("role", {
    enum: ["owner", "member", "viewer"]
  }).default("member").notNull(),
  addedBy: varchar("added_by").references(() => users.id),
  addedAt: timestamp("added_at").defaultNow(),
});

// Type exports for deal members
export const insertDealMemberSchema = createInsertSchema(dealMembers);
export type InsertDealMember = z.infer<typeof insertDealMemberSchema>;
export type DealMember = typeof dealMembers.$inferSelect;

// Folders for organizing files within Deals and Vaults
export const folders = pgTable("folders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  dealId: varchar("deal_id").references(() => deals.id),
  parentId: varchar("parent_id"), // Self-reference for nested folders
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Document scope enum for files
// Email table for tracking email sources
export const emails = pgTable("emails", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sender: varchar("sender").notNull(),
  senderName: varchar("sender_name"),
  recipients: text("recipients").array(),
  cc: text("cc").array(),
  bcc: text("bcc").array(),
  subject: text("subject"),
  body: text("body"),
  threadId: varchar("thread_id"),
  receivedAt: timestamp("received_at").notNull(),
  isRead: boolean("is_read").default(false),
  importance: varchar("importance").default("normal"), // 'low', 'normal', 'high'
  
  // AI file request detection
  aiDetectedRequests: boolean("ai_detected_requests").default(false), // Whether AI found any file requests
  aiDetectionConfidence: numeric("ai_detection_confidence"), // Overall confidence score (0-1)
  aiDetectionReason: text("ai_detection_reason"), // AI's reasoning for detection
  
  ownerId: varchar("owner_id").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Email reference table to link emails to different entities
export const emailReferences = pgTable("email_references", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  emailId: varchar("email_id").references(() => emails.id).notNull(),
  entityType: varchar("entity_type").notNull(), // 'placement', 'lender', 'sponsor', 'deal', etc.
  entityId: varchar("entity_id").notNull(), // ID of the related entity
  createdAt: timestamp("created_at").defaultNow(),
  createdBy: varchar("created_by").references(() => users.id),
  metadata: jsonb("metadata"), // Additional context if needed
});

// Email attachments table to link emails to files
export const emailAttachments = pgTable("email_attachments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  emailId: varchar("email_id").references(() => emails.id).notNull(),
  fileId: varchar("file_id").references(() => files.id).notNull(),
  attachmentName: text("attachment_name"), // Display name in email
  attachmentType: text("attachment_type"), // 'vault', 'upload', 'inline'
  createdAt: timestamp("created_at").defaultNow(),
  createdBy: varchar("created_by").references(() => users.id),
});

// File requests table - tracks requested files that haven't been uploaded yet
export const fileRequests = pgTable("file_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  dealId: varchar("deal_id").references(() => deals.id).notNull(),
  requestedBy: varchar("requested_by").references(() => users.id).notNull(),
  requestedFrom: varchar("requested_from"), // Can be sponsor_contact_id, lender_contact_id, or user_id
  requestedFromEmail: text("requested_from_email").notNull(), // Email address of the person being requested from
  requestedFromName: text("requested_from_name"), // Name of the person being requested from
  documentTypeIds: integer("document_type_ids").array().notNull(), // Array of document type IDs being requested
  emailBody: text("email_body"), // Custom email message
  
  // AI-generated request tracking
  sourceEmailId: varchar("source_email_id").references(() => emails.id), // Link back to email that generated this request
  aiGenerated: boolean("ai_generated").default(false), // Whether this was created by AI
  aiReason: text("ai_reason"), // AI's specific reasoning for this file request
  
  status: text("status", {
    enum: ["pending", "fulfilled", "cancelled"]
  }).default("pending").notNull(),
  fulfilledFileId: varchar("fulfilled_file_id"), // Reference to the file that fulfilled this request
  requestedAt: timestamp("requested_at").defaultNow().notNull(),
  fulfilledAt: timestamp("fulfilled_at"),
  dueDate: timestamp("due_date"),
});

export const documentScopeEnum = z.enum(["borrower", "deal", "deal_book"]);
export type DocumentScope = z.infer<typeof documentScopeEnum>;

// File type enum based on actual CRE document types
export const documentTypeEnum = z.enum([
  "Personal Financial Statement (PFS)",
  "Articles Of Organization/Incorporation", 
  "Sponsor Bio",
  "Operating Agreement",
  "Certificate Of Good Standing",
  "Form W9 Individual",
  "Form W9 LLC", 
  "Principal/Sponsor's Driver License",
  "Principal/Sponsor's Passport",
  "Schedule of Real Estate Owned (SREO)",
  "Organizational Chart",
  "Trust Documents / Agreement",
  "Certificate of Formation",
  "Verification of Liquidity",
  "K-1s",
  "Borrower Track Record",
  "Guarantor P&L",
  "Guarantor Balance Sheet",
  "KYC Report",
  // Deal-specific documents
  "Offering Memorandum (OM) / Project Overview",
  "Underwriting/Financial Model", 
  "Term Sheet",
  "Letter Of Intent (LOI)",
  "Countersigned LOI",
  "Purchase And Sale Agreement (PSA)",
  "Current Rent Roll",
  "Lease Agreements",
  "Lease Amendments", 
  "Lease Abstract",
  "Estoppel Certificate",
  "Trailing 12 (TTM / T-12) Operating Statement/P&L",
  "Trailing 12 (TTM / T-12)",
  "Operating Statement",
  "Profit & Loss (P&L)",
  "Property Bank Statement",
  "Sponsor/Principal Bank Statement",
  "A/R Aging Report",
  "Sources And Uses",
  "Construction Or Renovation Budget",
  "Upcoming Capex Breakdown",
  "Property Tax Bill",
  "Utility Bill",
  "Property Photos / Renderings",
  "ALTA Property Survey",
  "Appraisal", 
  "Phase I Environmental",
  "Phase II Environmental",
  "Property Conditions Report",
  "Zoning Report",
  "Title",
  "Title Commitment",
  "Title Insurance",
  "Loan Application",
  "Loan Documents",
  "EIN Letter",
  "Certificate of Liability Insurance",
  "Evidence of Property Insurance",
  "LLC Filing Receipt",
  "Phase I Environmental Questionnaire",
  "TIC Agreement",
  "Proforma",
  "Occupancy History",
  "Credit Authorization Form",
  "Borrower/Sponsor Principal Litigation Form",
  "Maintenance Call Logs",
  "Property Management Agreement",
  "Financing Package",
  "Summary of Sponsor Equity / Total Capitalization",
  "Service Maintenance Contracts",
  "Tenant Financials",
  "Sublease Agreement",
  "HUD/Settlement Statement",
  "Certificate of Occupancy",
  "Payoff Letter from Existing Lender",
  "Reliance Letter",
  "Beneficial Ownership Certification",
  "Letter of Explanation",
  "Closing Protection Letter",
  "Lease Up Schedule",
  "Draw Schedule",
  "Business Financials",
  "Business License",
  "Unit Mix Summary",
  "General Contactor Contract",
  "Architectural Contract", 
  "Engineering Contract",
  "Permits",
  "Franchise Agreement",
  "Hospitality Third Party Contracts",
  "STR Report",
  "Business Tax Returns",
  "Principal/Guarantor Tax Returns", 
  "Property Tax Returns",
  "Historical Capital Improvements",
  "Existing Debt",
  "Market Analysis",
  "Sale and Lease Comps",
  "Site Plan",
  "Other",
  "lev-memo" // AI-generated deal memo
]);

// Team access enum for file sharing
// public = visible to all company members
// shared = visible to specific members (via deals)
// private = visible only to owner
export const teamAccessEnum = z.enum(["public", "shared", "private"]);
export type TeamAccess = z.infer<typeof teamAccessEnum>;

export const files = pgTable("files", {
  // Core fields
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  type: text("type").notNull(), // file extension type: pdf, excel, word, image, link, etc.
  size: integer("size"),
  uploadedBy: varchar("uploaded_by").references(() => users.id).notNull(),
  lastModified: timestamp("last_modified").defaultNow(),
  
  // Document Classification - Using document_types table as source of truth
  documentTypeId: integer("document_type_id").references(() => documentTypes.id),
  
  // Source tracking  
  source: text("source").notNull().default("uploaded"), // "uploaded", "email", "api", "link", etc.
  emailId: varchar("email_id").references(() => emails.id), // Reference to source email if applicable
  
  // Access Control - Updated
  // public = all company members, shared = specific members via deals, private = owner only
  teamAccess: text("team_access", { enum: ["public", "shared", "private"] }).notNull().default("public"),
  sharedWith: text("shared_with").array(), // Array of user IDs for private sharing
  
  // AI/Metadata
  aiConfidenceScore: numeric("ai_confidence_score"), // AI classification confidence (0-1)
  isUnread: boolean("is_unread").default(false),
  
  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Many-to-many relationship for files and deals with AI tracking
export const fileDeals = pgTable("file_deals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fileId: varchar("file_id").references(() => files.id).notNull(),
  dealId: varchar("deal_id").references(() => deals.id).notNull(),
  addedAt: timestamp("added_at").defaultNow(),
  addedBy: varchar("added_by").references(() => users.id),
  // AI recommendation fields
  addedByAI: boolean("added_by_ai").default(false), // Whether AI added this relationship
  aiReason: text("ai_reason"), // Human-readable explanation from AI
  aiConfidence: numeric("ai_confidence"), // AI confidence for this recommendation (0-1)
  userAction: varchar("user_action").default("pending"), // 'pending', 'accepted', 'rejected'
  actionAt: timestamp("action_at"), // When user took action
  actionBy: varchar("action_by").references(() => users.id), // Who took the action
});

// Many-to-many relationship for files and folders
// A file can appear in different folders across different deals
export const fileFolders = pgTable("file_folders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fileId: varchar("file_id").references(() => files.id).notNull(),
  folderId: varchar("folder_id").references(() => folders.id).notNull(),
  dealId: varchar("deal_id").references(() => deals.id), // Which deal context this folder placement is for
  addedAt: timestamp("added_at").defaultNow(),
  addedBy: varchar("added_by").references(() => users.id),
});

// Many-to-many relationship for files and vaults
// Separate from file_deals to maintain simpler logic and safer migration
export const fileVaults = pgTable("file_vaults", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fileId: varchar("file_id").references(() => files.id).notNull(),
  vaultId: varchar("vault_id").references(() => vaults.id).notNull(),
  
  // Folder organization - maintains 1:1 with deal folders for now
  folderId: varchar("folder_id").references(() => folders.id), // Same folder as in deal
  
  // Metadata
  addedAt: timestamp("added_at").defaultNow(),
  addedBy: varchar("added_by").references(() => users.id),
  
  // Future: AI recommendations for vault-specific organization
  addedByAI: boolean("added_by_ai").default(false),
  aiReason: text("ai_reason"), // "Essential for lender review", "Commonly requested document", etc.
  aiConfidence: numeric("ai_confidence"), // 0-1 confidence score
});

// Create schemas and types for fileVaults
export const insertFileVaultSchema = createInsertSchema(fileVaults).omit({
  id: true,
  addedAt: true,
});
export type InsertFileVault = z.infer<typeof insertFileVaultSchema>;
export type FileVault = typeof fileVaults.$inferSelect;

// File Entities - Universal reference table for linking files to lenders and sponsors
export const fileEntities = pgTable("file_entities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fileId: varchar("file_id").references(() => files.id).notNull(),
  entityType: text("entity_type", { enum: ["lender", "borrower"] }).notNull(),
  entityId: varchar("entity_id").notNull(), // References either lenders.id or sponsors.id
  addedAt: timestamp("added_at").defaultNow(),
  addedBy: varchar("added_by").references(() => users.id),
});

// Create schemas and types for fileEntities
export const insertFileEntitySchema = createInsertSchema(fileEntities).omit({
  id: true,
  addedAt: true,
});
export type InsertFileEntity = z.infer<typeof insertFileEntitySchema>;
export type FileEntity = typeof fileEntities.$inferSelect;

// Sponsors table - one sponsor (client) per deal
export const sponsors = pgTable("sponsors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  company: text("company"),
  ownerId: varchar("owner_id"),
  accountType: text("account_type"),
  city: text("city"),
  state: text("state"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Lenders table
export const lenderTypeEnum = z.enum([
  "Community Bank",
  "Credit Union", 
  "Middle Market Debt Fund",
  "Regional Bank",
  "Life Insurance Company",
  "REIT",
  "Private Equity",
  "Hedge Fund",
  "Family Office",
  "Pension Fund"
]);

export const lenders = pgTable("lenders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  type: text("type").notNull(), // lenderTypeEnum
  types: text("types").array(), // Array of lender types for multi-type lenders
  city: text("city"),
  state: text("state"),
  headquarterCity: text("headquarter_city"),
  headquarterState: text("headquarter_state"),
  logoUrl: text("logo_url"),
  squareLogoUrl: text("square_logo_url"),
  website: text("website"),
  notes: text("notes"),
  generalDescription: text("general_description"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Lender Programs table
export const lenderPrograms = pgTable("lender_programs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  lenderId: varchar("lender_id").references(() => lenders.id).notNull(),
  title: text("title").notNull(),
  loanTypes: text("loan_types").array(),
  minLoanAmount: numeric("min_loan_amount"),
  maxLoanAmount: numeric("max_loan_amount"),
  status: text("status", {
    enum: ["draft", "verified", "inactive"]
  }).default("draft"),
  sponsorStates: text("sponsor_states").array(),
  assetTypeNames: text("asset_type_names").array(),
  recourseTypes: text("recourse_types").array(),
  capitalSourceType: text("capital_source_type"),
  positions: text("positions").array(),
  depositoryRequirement: text("depository_requirement"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Contact types for lenders
export const lenderContactTypeEnum = z.enum([
  "Primary",
  "Secondary", 
  "Analyst",
  "Underwriter",
  "Decision Maker"
]);

// Lender contacts table
export const lenderContacts = pgTable("lender_contacts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  lenderId: varchar("lender_id").references(() => lenders.id).notNull(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  email: text("email"),
  title: text("title"),
  city: text("city"),
  state: text("state"),
  source: text("source"),
  propertyLocationFocus: text("property_location_focus").array(),
  sponsorLocationFocus: text("sponsor_location_focus").array(),
  focusAreasPrimaryContact: boolean("focus_areas_primary_contact"),
  focusAreasDecisionMaker: boolean("focus_areas_decision_maker"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Sponsor contacts table
export const sponsorContacts = pgTable("sponsor_contacts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sponsorId: varchar("sponsor_id").references(() => sponsors.id).notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email"),
  phone: text("phone"),
  title: text("title"),
  isPrimary: boolean("is_primary").default(false),
  ownerId: varchar("owner_id"),
  profileType: text("profile_type"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Deal-Lender relationship with status tracking
export const dealLenderStatusEnum = z.enum([
  "Willing to Negotiate",
  "Reply",
  "Lender Reviewing",
  "Deal Sent",
  "Lender Passed",
  "Term Sheet Issued",
  "In Due Diligence",
  "Approved",
  "Declined"
]);

export const dealLenders = pgTable("deal_lenders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  dealId: varchar("deal_id").references(() => deals.id).notNull(),
  lenderId: varchar("lender_id").references(() => lenders.id).notNull(),
  status: text("status").notNull().default("Deal Sent"), // dealLenderStatusEnum
  primaryContactId: varchar("primary_contact_id").references(() => lenderContacts.id),
  lastReplyDate: timestamp("last_reply_date"),
  nextSteps: text("next_steps"),
  notes: text("notes"),
  addedAt: timestamp("added_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Placements table - tracks lender placements for deals
export const placements = pgTable("placements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  dealId: varchar("deal_id").references(() => deals.id).notNull(),
  lenderId: varchar("lender_id").references(() => lenders.id).notNull(),
  lenderContactId: varchar("lender_contact_id").references(() => lenderContacts.id).notNull(),
  lenderProgramId: varchar("lender_program_id").references(() => lenderPrograms.id),
  description: text("description"),
  status: text("status").notNull(),
  lenderStatus: text("lender_status"),
  lenderInterested: boolean("lender_interested"),
  placementType: text("placement_type"),
  outreachSource: text("outreach_source"),
  outreachDate: timestamp("outreach_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Type exports for placements
export const insertPlacementSchema = createInsertSchema(placements);
export type InsertPlacement = z.infer<typeof insertPlacementSchema>;
export type Placement = typeof placements.$inferSelect;

// Placement Status History - tracks all status changes
export const placementStatusHistory = pgTable("placement_status_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  placementId: varchar("placement_id").references(() => placements.id).notNull(),
  dealId: varchar("deal_id").references(() => deals.id).notNull(),
  lenderId: varchar("lender_id").references(() => lenders.id).notNull(),
  previousStatus: text("previous_status"),
  newStatus: text("new_status").notNull(),
  changedAt: timestamp("changed_at").defaultNow(),
  changedBy: varchar("changed_by").references(() => users.id),
  isRead: boolean("is_read").default(false),
});

// Type exports for placement status history
export const insertPlacementStatusHistorySchema = createInsertSchema(placementStatusHistory);
export type InsertPlacementStatusHistory = z.infer<typeof insertPlacementStatusHistorySchema>;
export type PlacementStatusHistory = typeof placementStatusHistory.$inferSelect;

export const vaults = pgTable("vaults", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  dealId: varchar("deal_id").references(() => deals.id).notNull(),
  name: text("name").notNull(),
  description: text("description"),
  featuredFileId: varchar("featured_file_id").references(() => files.id), // The featured OM
  isActive: boolean("is_active").default(true),
  
  // Default permissions for new vault shares
  defaultAccessMode: text("default_access_mode").default("anyone_at_org"), // Default access mode for new shares
  defaultPermissionLevel: text("default_permission_level").default("full"), // 'full' or 'view'
  // Advanced settings
  defaultRequireNda: boolean("default_require_nda").default(false),
  defaultWatermark: boolean("default_watermark").default(false),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Vault Shares - manages who can access vaults (lenders, sponsors, custom groups, individuals)
export const vaultShares = pgTable("vault_shares", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vaultId: varchar("vault_id").references(() => vaults.id).notNull(),
  
  // WHO is being shared with
  shareType: text("share_type").notNull(), // 'lender', 'sponsor', 'law_firm', 'custom_group', 'individual'
  
  // Reference to the actual entity (one of these will be set)
  lenderId: varchar("lender_id").references(() => lenders.id),
  sponsorId: varchar("sponsor_id").references(() => sponsors.id),
  customGroupId: varchar("custom_group_id"), // Will reference customGroups table
  
  // Display info
  shareName: varchar("share_name").notNull(), // "First Citizens Bank" or "Wilson Law Firm"
  
  // Access control
  accessMode: text("access_mode").default("anyone_at_org"), // 'anyone_at_org', 'my_contacts', 'invite_only', 'public'
  
  // Permissions - WHAT they can do
  permissionLevel: text("permission_level").default("full"), // 'full' or 'view'
  // Advanced settings
  requireNda: boolean("require_nda").default(false),
  watermark: boolean("watermark").default(false),
  
  // Access status - false when placement is "new", true when "sent" or beyond
  isActive: boolean("is_active").default(false),
  
  // Timestamps
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
});

// Custom Groups - for edge cases like accounting firms, law firms not in our system
export const customGroups = pgTable("custom_groups", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  groupName: varchar("group_name").notNull(), // "Smith Accounting"
  groupType: varchar("group_type"), // 'accounting', 'legal', 'other'
  members: json("members").$type<string[]>(), // Array of user IDs or emails
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Vault Access Tokens - magic links from emails for seamless authentication
export const vaultAccessTokens = pgTable("vault_access_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vaultShareId: varchar("vault_share_id").references(() => vaultShares.id).notNull(),
  
  // The magic token
  accessToken: varchar("access_token").notNull().unique(),
  shortUrl: varchar("short_url"), // Optional shortened URL
  
  // Email authentication
  sentToEmail: varchar("sent_to_email"), // who we emailed this to
  emailDomain: varchar("email_domain"), // extracted domain for "anyone at org" validation
  
  // Usage tracking
  firstAccessedAt: timestamp("first_accessed_at"),
  lastAccessedAt: timestamp("last_accessed_at"),
  accessCount: integer("access_count").default(0),
  
  // Sharing chain
  sharedFromToken: varchar("shared_from_token"), // if shared by colleague
  
  createdAt: timestamp("created_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
});

// Vault Authorized Emails - specific people with access
export const vaultAuthorizedEmails = pgTable("vault_authorized_emails", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vaultShareId: varchar("vault_share_id").references(() => vaultShares.id).notNull(),
  
  email: varchar("email").notNull(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  
  // How they got access
  authorizationSource: text("authorization_source"), // 'primary_contact', 'manual_invite', 'peer_shared', 'domain_access'
  invitedByUserId: varchar("invited_by_user_id").references(() => users.id),
  invitedByEmail: varchar("invited_by_email"), // for peer sharing
  
  // Status
  status: text("status").default("active"), // 'active', 'revoked'
  invitedAt: timestamp("invited_at"),
  firstAccessedAt: timestamp("first_accessed_at"),
  
  createdAt: timestamp("created_at").defaultNow(),
});

// Vault Access Logs - track all access attempts and actions
export const vaultAccessLogs = pgTable("vault_access_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vaultShareId: varchar("vault_share_id").references(() => vaultShares.id).notNull(),
  
  // Who accessed
  accessorEmail: varchar("accessor_email"),
  accessTokenId: varchar("access_token_id").references(() => vaultAccessTokens.id),
  
  // What happened
  eventType: text("event_type").notNull(), // 'view', 'download', 'upload', 'nda_accept', 'access_denied'
  fileId: varchar("file_id").references(() => files.id), // if file-specific
  
  // Context
  ipAddress: varchar("ip_address"),
  userAgent: text("user_agent"),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Vault Templates - predefined vault types for different CRE scenarios
export const vaultTemplates = pgTable("vault_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(), // "Closing Room Vault"
  description: text("description").notNull(), // "Private vault for sharing sensitive closing documents with interested lenders"
  suggestedNamePattern: text("suggested_name_pattern").notNull(), // "Closing Room - {lenderName}" or "VIP Package - {dealName}"
  icon: text("icon").default("folder"), // lucide icon name
  
  // Default behavior when creating from this template
  defaultCloneFiles: boolean("default_clone_files").default(true), // Should files be cloned from source vault?
  defaultMoveLenders: boolean("default_move_lenders").default(false), // Should lenders be moved vs copied?
  
  // Which placement statuses this template is relevant for
  targetPlacementStatuses: text("target_placement_statuses").array(), // ['terms_received', 'willing_to_negotiate']
  
  // Template priority and organization
  displayOrder: integer("display_order").default(0),
  isActive: boolean("is_active").default(true),
  
  // Built-in vs custom templates
  isBuiltIn: boolean("is_built_in").default(false),
  createdBy: varchar("created_by").references(() => users.id),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Vault Creation Events - track vault creation context for analytics and triggers
export const vaultCreationEvents = pgTable("vault_creation_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  vaultId: varchar("vault_id").references(() => vaults.id).notNull(),
  templateId: varchar("template_id").references(() => vaultTemplates.id), // null if created from scratch
  
  // What triggered the creation
  triggerType: text("trigger_type").notNull(), // 'manual', 'status_change', 'banner_click', 'share_popover'
  triggerContext: jsonb("trigger_context"), // Additional context like placement status change details
  
  // Source information
  sourceVaultId: varchar("source_vault_id").references(() => vaults.id), // Vault files were cloned from
  dealId: varchar("deal_id").references(() => deals.id).notNull(),
  
  // Actions taken during creation
  lendersMoved: text("lenders_moved").array(), // Array of lender IDs that were moved (not copied)
  lendersCopied: text("lenders_copied").array(), // Array of lender IDs that were copied (not moved)
  filesCloned: text("files_cloned").array(), // Array of file IDs that were cloned
  
  // Metadata
  createdBy: varchar("created_by").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Type exports for vault sharing
export const insertVaultShareSchema = createInsertSchema(vaultShares);
export type InsertVaultShare = z.infer<typeof insertVaultShareSchema>;
export type VaultShare = typeof vaultShares.$inferSelect;

export const insertCustomGroupSchema = createInsertSchema(customGroups);
export type InsertCustomGroup = z.infer<typeof insertCustomGroupSchema>;
export type CustomGroup = typeof customGroups.$inferSelect;

export const insertVaultAccessTokenSchema = createInsertSchema(vaultAccessTokens);
export type InsertVaultAccessToken = z.infer<typeof insertVaultAccessTokenSchema>;
export type VaultAccessToken = typeof vaultAccessTokens.$inferSelect;

export const insertVaultAuthorizedEmailSchema = createInsertSchema(vaultAuthorizedEmails);
export type InsertVaultAuthorizedEmail = z.infer<typeof insertVaultAuthorizedEmailSchema>;
export type VaultAuthorizedEmail = typeof vaultAuthorizedEmails.$inferSelect;

export const insertVaultAccessLogSchema = createInsertSchema(vaultAccessLogs);
export type InsertVaultAccessLog = z.infer<typeof insertVaultAccessLogSchema>;
export type VaultAccessLog = typeof vaultAccessLogs.$inferSelect;

export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type", {
    enum: [
      "vault_created",
      "vault_shared",
      "vault_settings_updated",
      "vault_launched",
      "vault_accessed",
      "access_granted",
      "access_requested",
      "access_revoked",
      "file_uploaded",
      "file_downloaded",
      "file_requested",
      "file_removed"
    ]
  }).notNull(),
  
  // Actor information (who performed the action)
  actorId: varchar("actor_id"),
  actorType: text("actor_type", {
    enum: ["user", "lender_contact", "sponsor_contact", "system"]
  }).default("user"),
  actorName: text("actor_name"), // Denormalized for display
  actorEmail: text("actor_email"), // For external actors
  
  // Target information (what was affected)
  targetType: text("target_type", {
    enum: ["vault", "file", "deal", "placement", "lender"]
  }),
  targetId: varchar("target_id"),
  targetName: text("target_name"), // Denormalized for display
  
  // Context
  dealId: varchar("deal_id").references(() => deals.id),
  vaultId: varchar("vault_id").references(() => vaults.id),
  metadata: jsonb("metadata"), // Event-specific data
  timestamp: timestamp("timestamp").defaultNow(),
});

// Task Management Tables
export const taskSections = pgTable("task_sections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  dealId: varchar("deal_id").references(() => deals.id),
  displayOrder: integer("display_order").default(0),
  isCollapsed: boolean("is_collapsed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Task status enum for consistency across the application
export const taskStatusEnum = z.enum(["todo", "requested", "in_progress", "in_review", "done", "cancelled"]);
export type TaskStatus = z.infer<typeof taskStatusEnum>;

export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  status: text("status").notNull().default("todo"), // todo, requested, in_progress, in_review, done, cancelled
  assigneeId: varchar("assignee_id").references(() => users.id),
  reporterId: varchar("reporter_id").references(() => users.id),
  dealId: varchar("deal_id").references(() => deals.id),
  sectionId: varchar("section_id").references(() => taskSections.id),
  parentId: varchar("parent_id"), // For subtasks - self-reference causes circular issue
  dueDate: timestamp("due_date"),
  completedAt: timestamp("completed_at"),

  displayOrder: integer("display_order").default(0),
  labels: text("labels").array(), // Array of string labels
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const taskComments = pgTable("task_comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  taskId: varchar("task_id").references(() => tasks.id),
  userId: varchar("user_id").references(() => users.id),
  content: text("content").notNull(),
  parentId: varchar("parent_id"), // For threaded comments
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const taskAttachments = pgTable("task_attachments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  taskId: varchar("task_id").references(() => tasks.id),
  fileId: varchar("file_id").references(() => files.id),
  uploadedBy: varchar("uploaded_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const taskHistory = pgTable("task_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  taskId: varchar("task_id").references(() => tasks.id),
  userId: varchar("user_id").references(() => users.id),
  field: text("field").notNull(), // title, status, assignee, etc.
  oldValue: text("old_value"),
  newValue: text("new_value"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Company settings schema
export const insertCompanySettingsSchema = createInsertSchema(companySettings).pick({
  companyName: true,
  logo: true,
  primaryColor: true,
  address: true,
  phone: true,
  email: true,
  website: true,
});

// Email schema
export const insertEmailSchema = createInsertSchema(emails).pick({
  sender: true,
  senderName: true,
  recipients: true,
  cc: true,
  bcc: true,
  subject: true,
  body: true,
  threadId: true,
  receivedAt: true,
  isRead: true,
  importance: true,
  ownerId: true,
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  name: true,
  email: true,
  role: true,
  profileImage: true,
});

export const insertDealSchema = createInsertSchema(deals).pick({
  name: true,
  address: true,
  addressStreet: true,
  addressCity: true,
  addressState: true,
  addressZip: true,
  status: true,
  createdBy: true,
  sponsorId: true,
  loanAmount: true,
  loanType: true,
  transactionType: true,
  assetType: true,
  imageUrl: true,
});

// Folder schemas
export const insertFolderSchema = createInsertSchema(folders).pick({
  name: true,
  dealId: true,
  parentId: true,
  createdBy: true,
});

// File schemas  
export const insertFileSchema = createInsertSchema(files).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// File-Deal junction schema
export const insertFileDealSchema = createInsertSchema(fileDeals).pick({
  fileId: true,
  dealId: true,
  addedBy: true,
  addedByAI: true,
  aiReason: true,
  aiConfidence: true,
  userAction: true,
  actionAt: true,
  actionBy: true,
});

// Task Management Schemas
export const insertTaskSectionSchema = createInsertSchema(taskSections).pick({
  name: true,
  dealId: true,
  displayOrder: true,
  isCollapsed: true,
});

export const insertTaskSchema = createInsertSchema(tasks).pick({
  title: true,
  description: true,
  status: true,
  assigneeId: true,
  dealId: true,
  sectionId: true,
  parentId: true,
  dueDate: true,
  labels: true,
});

export const insertTaskCommentSchema = createInsertSchema(taskComments).pick({
  taskId: true,
  content: true,
  parentId: true,
});

export const insertTaskAttachmentSchema = createInsertSchema(taskAttachments).pick({
  taskId: true,
  fileId: true,
});

// Task Management Type exports
export type TaskSection = typeof taskSections.$inferSelect;
export type InsertTaskSection = z.infer<typeof insertTaskSectionSchema>;

export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;

export type TaskComment = typeof taskComments.$inferSelect;
export type InsertTaskComment = z.infer<typeof insertTaskCommentSchema>;

export type TaskAttachment = typeof taskAttachments.$inferSelect;
export type InsertTaskAttachment = z.infer<typeof insertTaskAttachmentSchema>;

export type TaskHistory = typeof taskHistory.$inferSelect;

// TaskStatus type is already exported above with taskStatusEnum

// Pulse Items table - market insights and lender updates
export const pulseItems = pgTable("pulse_items", {
  id: integer("id").primaryKey(),
  lenderId: integer("lender_id").notNull(), // Numeric ID from external system
  placementId: integer("placement_id"), // Numeric ID from external system
  dealId: integer("deal_id"), // Numeric ID from external system
  sourceId: varchar("source_id"), // Source reference ID
  category: text("category", {
    enum: [
      "lender_profile_and_market_focus",
      "underwriting_and_risk_assessment", 
      "loan_structure_and_terms",
      "loan_process_and_approval"
    ]
  }).notNull(),
  signal: text("signal").notNull(), // The actual pulse item content
  signalDate: timestamp("signal_date").notNull(),
  marketType: text("market_type", {
    enum: ["Primary", "Secondary", "Tertiary"]
  }).notNull(),
  insertedAt: timestamp("inserted_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Pulse Items schemas and types
export const insertPulseItemSchema = createInsertSchema(pulseItems);
export type InsertPulseItem = z.infer<typeof insertPulseItemSchema>;
export type PulseItem = typeof pulseItems.$inferSelect;

// Recent Terms table
export const recentTerms = pgTable("recent_terms", {
  id: integer("id").primaryKey(),
  insertedAt: timestamp("inserted_at").notNull(),
  updatedAt: timestamp("updated_at").notNull(),
  borrowerId: integer("borrower_id"),
  dealId: varchar("deal_id"),
  lenderId: varchar("lender_id"),
  placementId: varchar("placement_id"),
  visibility: text("visibility"),
  amortization: integer("amortization"),
  baseRate: text("base_rate"),
  documentId: integer("document_id"),
  exitFee: numeric("exit_fee"),
  extensionFee: numeric("extension_fee"),
  floor: numeric("floor"),
  floorType: text("floor_type"),
  initialFunding: integer("initial_funding"),
  ioPeriod: integer("io_period"),
  irDetails: text("ir_details"),
  maxLtc: integer("max_ltc"),
  maxLtv: integer("max_ltv"),
  minDebtYield: numeric("min_debt_yield"),
  minDscr: numeric("min_dscr"),
  notes: text("notes"),
  originationFee: numeric("origination_fee"),
  prepaymentPenalty: text("prepayment_penalty"),
  prepaymentPenaltyDetails: text("prepayment_penalty_details"),
  quoteTitle: text("quote_title"),
  quoteType: text("quote_type"),
  recourse: text("recourse"),
  secondaryBaseRate: text("secondary_base_rate"),
  secondaryFloor: numeric("secondary_floor"),
  secondaryFloorType: text("secondary_floor_type"),
  term: integer("term"),
  termSheetUrl: text("term_sheet_url"),
  totalRate: numeric("total_rate"),
  baseRateValue: numeric("base_rate_value"),
  updatedById: integer("updated_by_id"),
  createdById: integer("created_by_id"),
  rateType: text("rate_type"),
  recourseType: text("recourse_type"),
  effectiveSpread: numeric("effective_spread"),
  propertyType: text("property_type"),
  loanType: text("loan_type"),
  whenIssued: text("when_issued"),
});

// Recent Terms schemas and types
export const insertRecentTermSchema = createInsertSchema(recentTerms);
export type InsertRecentTerm = z.infer<typeof insertRecentTermSchema>;
export type RecentTerm = typeof recentTerms.$inferSelect;

// Email type exports
export type Email = typeof emails.$inferSelect;
export type InsertEmail = z.infer<typeof insertEmailSchema>;

// Email reference schema and types
export const insertEmailReferenceSchema = createInsertSchema(emailReferences).pick({
  emailId: true,
  entityType: true,
  entityId: true,
  createdBy: true,
  metadata: true,
});

export type EmailReference = typeof emailReferences.$inferSelect;
export type InsertEmailReference = z.infer<typeof insertEmailReferenceSchema>;

// Email attachment schemas and types
export const insertEmailAttachmentSchema = createInsertSchema(emailAttachments).omit({
  id: true,
  createdAt: true,
});

export type EmailAttachment = typeof emailAttachments.$inferSelect;
export type InsertEmailAttachment = z.infer<typeof insertEmailAttachmentSchema>;

// Company settings type exports
export type CompanySettings = typeof companySettings.$inferSelect;
export type InsertCompanySettings = z.infer<typeof insertCompanySettingsSchema>;

// Basic type exports
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Deal = typeof deals.$inferSelect;  
export type InsertDeal = z.infer<typeof insertDealSchema>;

// Folder type exports
export type Folder = typeof folders.$inferSelect;
export type InsertFolder = z.infer<typeof insertFolderSchema>;

// File type exports
export type File = typeof files.$inferSelect;
export type InsertFile = z.infer<typeof insertFileSchema>;

// File-Deal junction type exports
export type FileDeal = typeof fileDeals.$inferSelect;
export type InsertFileDeal = z.infer<typeof insertFileDealSchema>;

// Extended type for file with deal association (for API responses)
export type FileWithDeal = File & {
  dealId?: string | null;  // Primary deal ID (for backwards compatibility)
  folderId?: string | null;  // Folder ID from fileFolders junction table
  folder?: Folder | null;  // Folder object if file is in a folder
  emailSender?: string | null;
  emailSenderName?: string | null;
  addedByAI?: boolean;
  aiReason?: string | null;
  aiConfidence?: string | null;
  userAction?: string | null;
};

// File with entity references (new structure aligned with File Service)
export type FileWithReferences = File & {
  documentType?: string | null;  // Document type name from document_types table
  documentScope?: string | null;  // Document scope from document_types table (borrower/deal/deal_book)
  dealIds: string[];  // Array of all associated deal IDs
  entityReferences: Array<{
    entityType: 'deal' | 'vault' | 'folder';
    entityId: string;
    addedAt?: Date | null;
    addedBy?: string | null;
    context?: {
      addedByAI?: boolean;
      aiReason?: string | null;
      aiConfidence?: string | null;
      userAction?: string | null;
    };
  }>;
  // Email metadata (if file came from email)
  emailMetadata?: {
    emailId: string;
    sender: string;
    senderName?: string;
    receivedAt: Date;
  } | null;
};

// Vault schema and types
export const insertVaultSchema = createInsertSchema(vaults).pick({
  dealId: true,
  name: true,
  description: true,
  featuredFileId: true,
});

export type Vault = typeof vaults.$inferSelect;
export type InsertVault = z.infer<typeof insertVaultSchema>;

// Vault Template schemas and types
export const insertVaultTemplateSchema = createInsertSchema(vaultTemplates).pick({
  name: true,
  description: true,
  suggestedNamePattern: true,
  icon: true,
  defaultCloneFiles: true,
  defaultMoveLenders: true,
  targetPlacementStatuses: true,
  displayOrder: true,
  isActive: true,
  isBuiltIn: true,
  createdBy: true,
});

export type VaultTemplate = typeof vaultTemplates.$inferSelect;
export type InsertVaultTemplate = z.infer<typeof insertVaultTemplateSchema>;

// Vault Creation Event schemas and types
export const insertVaultCreationEventSchema = createInsertSchema(vaultCreationEvents).pick({
  vaultId: true,
  templateId: true,
  triggerType: true,
  triggerContext: true,
  sourceVaultId: true,
  dealId: true,
  lendersMoved: true,
  lendersCopied: true,
  filesCloned: true,
  createdBy: true,
});

export type VaultCreationEvent = typeof vaultCreationEvents.$inferSelect;
export type InsertVaultCreationEvent = z.infer<typeof insertVaultCreationEventSchema>;

// Other type exports
export const insertActivitySchema = createInsertSchema(activities);
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activities.$inferSelect;

// Sponsor schemas and types
export const insertSponsorSchema = createInsertSchema(sponsors).pick({
  name: true,
  company: true,
  ownerId: true,
  accountType: true,
  city: true,
  state: true,
});

export type Sponsor = typeof sponsors.$inferSelect;
export type InsertSponsor = z.infer<typeof insertSponsorSchema>;

// Lender schemas and types
export const insertLenderSchema = createInsertSchema(lenders).pick({
  name: true,
  type: true,
  city: true,
  state: true,
  logoUrl: true,
  website: true,
  notes: true,
});

export type Lender = typeof lenders.$inferSelect;
export type InsertLender = z.infer<typeof insertLenderSchema>;

// Lender Program schemas and types
export const insertLenderProgramSchema = createInsertSchema(lenderPrograms).pick({
  lenderId: true,
  title: true,
  loanTypes: true,
  minLoanAmount: true,
  maxLoanAmount: true,
  status: true,
  sponsorStates: true,
  assetTypeNames: true,
  recourseTypes: true,
  capitalSourceType: true,
  positions: true,
  depositoryRequirement: true,
});

export type LenderProgram = typeof lenderPrograms.$inferSelect;
export type InsertLenderProgram = z.infer<typeof insertLenderProgramSchema>;

// Lender Contact schemas and types
export const insertLenderContactSchema = createInsertSchema(lenderContacts).pick({
  lenderId: true,
  firstName: true,
  lastName: true,
  email: true,
  title: true,
  city: true,
  state: true,
  source: true,
  propertyLocationFocus: true,
  sponsorLocationFocus: true,
  focusAreasPrimaryContact: true,
  focusAreasDecisionMaker: true,
});

export type LenderContact = typeof lenderContacts.$inferSelect;
export type InsertLenderContact = z.infer<typeof insertLenderContactSchema>;

// Sponsor Contact schemas and types
export const insertSponsorContactSchema = createInsertSchema(sponsorContacts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type SponsorContact = typeof sponsorContacts.$inferSelect;
export type InsertSponsorContact = z.infer<typeof insertSponsorContactSchema>;

// Deal-Lender relationship schemas and types
export const insertDealLenderSchema = createInsertSchema(dealLenders).pick({
  dealId: true,
  lenderId: true,
  status: true,
  primaryContactId: true,
  lastReplyDate: true,
  nextSteps: true,
  notes: true,
});

export type DealLender = typeof dealLenders.$inferSelect;
export type InsertDealLender = z.infer<typeof insertDealLenderSchema>;

// For backwards compatibility - VaultLender types point to VaultShare
export type VaultLender = VaultShare;
export type InsertVaultLender = InsertVaultShare;
export const insertVaultLenderSchema = insertVaultShareSchema;

// File Request schemas and types
export const insertFileRequestSchema = createInsertSchema(fileRequests).omit({
  id: true,
  requestedAt: true,
  fulfilledAt: true,
});

export type FileRequest = typeof fileRequests.$inferSelect;
export type InsertFileRequest = z.infer<typeof insertFileRequestSchema>;

// Enhanced lender data interface for filtered results with program information
export interface EnhancedLender extends Lender {
  programDetails?: {
    filteredStates: string[];
    filteredAssetTypes: string[];
    loanAmountRange?: {
      min: string | null;
      max: string | null;
    };
  };
}
