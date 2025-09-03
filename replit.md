## Overview
This project is an AI-powered document management platform designed for commercial real estate (CRE) transactions. Its primary purpose is to optimize intelligent document workflows, streamline document handling, provide smart insights, and significantly reduce manual workload for users involved in real estate deal management. The platform aims to enhance user interactions within the CRE domain by offering an efficient, AI-driven solution for document classification and deal association, thereby optimizing the entire transaction lifecycle.

## User Preferences

🚨 **MANDATORY PRE-CODING CHECKLIST** 🚨
**BEFORE WRITING ANY CODE, AI MUST:**
1. **READ THIS ENTIRE REPLIT.MD FILE**
2. **SEARCH FOR EXISTING COMPONENTS** - Use search_codebase to find similar functionality
3. **USE EXISTING PATTERNS** - Never build from scratch if components exist
4. **FOLLOW ALL CRITICAL RULES BELOW** - No exceptions, ever
5. **CHECK EXISTING TABLE PATTERNS** - Copy exact styling from working tables

⚠️ CRITICAL RULE #1: NO CUSTOM STYLING ⚠️
- **NEVER ADD CUSTOM COLORS OR STYLING TO COMPONENTS**
- **NEVER** use custom colors like `bg-green-600`, `border-green-200`, `text-green-500`, etc.
- **ALWAYS** use existing shadcn component variants and semantic classes
- Use `bg-primary`, `bg-secondary`, `bg-muted`, etc. from the theme system
- Use `variant="default"`, `variant="outline"`, `variant="ghost"` for buttons
- NO inline color styles, NO custom Tailwind color classes

⚠️ CRITICAL RULE #2: UI CONSISTENCY ⚠️
- **ALL COMPONENTS MUST FOLLOW THE SAME PATTERNS**
- Every popover, sheet, dialog, and command should follow IDENTICAL structure patterns
- No unique structures unless absolutely necessary for functionality

⚠️ CRITICAL RULE #3: NEVER MODIFY EXISTING TABS ⚠️
- **ABSOLUTE BAN ON TOUCHING TAB COMPONENTS**
- **NEVER** modify any existing tab components that are already working
- **NEVER** change TabsList or TabsTrigger in existing implementations
- This is a permanent ban - no exceptions
- If tabs exist and work, leave them completely alone

⚠️ CRITICAL RULE #4: ALL HEADERS MUST BE EXACTLY 48PX HEIGHT ⚠️
- **ALL PAGE HEADERS MUST USE `h-12` (48px) NOT `py-2`**
- This applies to EVERY header across the ENTIRE application
- Main headers AND secondary navigation headers
- Whether they have buttons or not, all headers must be same height
- Use: `className="flex items-center justify-between px-4 border-b h-12"`
- Use: `className="flex items-center justify-between px-4 h-12"` (for secondary navs)
- NEVER use `py-2` on headers - always use `h-12` for consistency

### Table Styling
- **FULL BLEED TABLES**: All tables must have `px-0` (no horizontal padding)
- Tables should extend to the full width of their container
- Example: `<div className="px-0 pb-6 overflow-hidden">`
- This applies to ALL data tables throughout the application

### Other Preferences
- Focus on reducing manual work through automation
- Prioritize bulk operations for efficiency
- Provide visual feedback for AI actions
- Allow user override of automated decisions

## System Architecture
The platform features a clear separation between frontend and backend.

### Vault System
Vaults are now accessed exclusively through the RESOURCES tab modal interface. Direct page navigation to vault URLs and vault editing functionality have been removed. Public and internal vault designs are unified for a consistent user experience. Vault access is controlled by placement status, granting access only after formal placement launch. The vault sharing system uses a simplified two-tier permission model ("View Access" / "Full Access") and offers dual save functionality for new and existing lenders. Access mode options control who can access the vault (e.g., "Anyone at Organization", "Invite Only").

### Frontend
- **Framework**: React with TypeScript
- **Routing**: Wouter
- **State Management**: React Query (TanStack Query v5)
- **UI Components**: ShadCN UI + Tailwind CSS (Strict adherence to shadcn for styling)
- **Forms**: React Hook Form with Zod validation
- **File Uploads**: Custom ObjectUploader component with integrated AI classification
- **UI/UX Decisions**: Emphasizes clean, consistent design using ShadCN's semantic classes and variants, avoiding custom styling. Includes a guided tour (Demo Mode) with tooltips and real-time UI updates for file management.
- **Tab Component System**:
    - **ALWAYS USE UNDERLINE TABS**: `TabsList` MUST have `variant="underline"`.
    - **WRAPPER REQUIRED**: `TabsList` must be wrapped in a div with padding (e.g., `<div className="px-4 pt-2">`).
    - **NO CLASSES ON TABSTRIGGER**: `TabsTrigger` components get NO classes or variant props AT ALL.
    - **NEVER USE DEFAULT TABS**: The default boxed tabs are BANNED.
    - Padding logic: `px-4` for non-hoverable elements, `px-2` for groups with hoverable rows/menu items.
- **Standardized UI Component Patterns**: All sophisticated popovers, sheets, and dialogs follow a strict group structure with consistent spacing, text truncation, info icons for contextual help, and explicit inline comments for navigation.

### Backend
- **Server**: Express.js
- **Database**: PostgreSQL with Drizzle ORM
- **File Storage**: Designed for object storage integration
- **Authentication**: Passport.js with session management
- **System Design Choices**:
    - **Database Structure**: Normalized schema with junction tables (`fileDeals`, `fileFolders`, `fileVaults`) and central file storage. `placements` table manages lender-deal relationships and tracking. Vault permissions use a simplified `permissionLevel` field.
    - **Folder System**: Files are organized in folders using UUIDs. Empty folders are hidden from vault tables.
    - **Vault File Management**: Dedicated `file_vaults` table manages vault-specific file collections, separate from deal files, allowing curated file selection and supporting AI-driven recommendations.
    - **Outreach Tab Functionality**: Displays lender placements with rich UI and detailed views.
    - **Market Sheet Integration**: Lender directory displays real contact information from `lenderContacts` database.
    - **Lender-Deal Relationships**: Filters and displays deals associated with specific lenders via the placements table.
    - **AI Confidence System**: Two-tier system for document type classification (`files.aiConfidenceScore`) and deal recommendation (`fileDeals.aiConfidence`).
    - **Document Classification**: Utilizes a pattern-matching system for 50+ CRE document types with confidence scoring and bulk upload support.
    - **Pulse Items System**: Market news and updates about deals connected to lenders, deals, and placements. Database table `pulse_items` with 40 records. Uses category-based filtering with colored icons (purple, green, yellow, orange). Table design: Lender (220px) with logo + name/type stacked, Category (220px) with icon + label, Pulse signal (400px, truncated), Date (120px). Accessible via `/market/pulse` route. CRITICAL: Use standard Tailwind colors only (purple-100/700, green-100/700, yellow-100/700, orange-100/700) - NEVER custom color variables.

### Query Key Formats
- **String Interpolation Format**: Used for Files, Vault data, Deal data, Placements (Share Popover), Folders, General files, and Deals list (e.g., `['/api/deals/${dealId}/files']`).
- **Array Segment Format**: Used exclusively for Placements on the Outreach page (e.g., `["/api/deals", dealId, "placements-with-details"]`).
- **Cache Invalidation Pattern**: Both formats must be invalidated on updates to ensure all components update.

### Tour System (Demo Mode)
The tour follows normal app navigation, guiding users through phases from `overview` to `complete`. It handles cache invalidation for both query key formats and targets specific UI elements for tooltips.

### Vault Testing System
A three-page system (`/vault-test`, `/email-tester`, `/v/[token]`) for comprehensive vault share testing without data pollution. It generates temporary access tokens for existing shares, never creating new ones, and provides a clear UI for setup and feature testing.

## External Dependencies
- **PostgreSQL**: Relational database.
- **Drizzle ORM**: ORM for PostgreSQL.
- **ShadCN UI**: Component library.
- **Tailwind CSS**: Utility-first CSS framework.
- **React Query (TanStack Query v5)**: Data fetching and state management.
- **Zod**: Schema validation.
- **Passport.js**: Authentication middleware.
- **Object Storage (Conceptual)**: For file content storage.
- **OpenAI/Claude API (Future Integration)**: Infrastructure ready for advanced AI APIs.