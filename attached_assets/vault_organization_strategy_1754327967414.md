# Lev Vault: File Organization & Checklist Strategy

## Executive Summary

Based on analysis of your current 124+ document types and lender checklists, here's a comprehensive strategy for organizing files and managing checklists in Lev Vault.

## 🗂️ File Organization Structure

### 1. Three-Tier Hierarchy

```
CATEGORY (7 main categories)
  ├── SUBCATEGORY (specific groupings)
      └── DOCUMENT TYPE (124+ specific types)
```

### 2. Core Categories

#### **Property Documents** 
*Files related to the physical asset and its performance*
- **Financial Performance**: Rent rolls, P&L statements, T-12s, proformas
- **Legal & Title**: Deeds, title insurance, surveys, zoning reports
- **Physical Condition**: Phase I/II environmental, property condition reports, appraisals
- **Leasing**: Lease agreements, estoppels, SNDAs, tenant financials

#### **Entity Documents**
*Files related to people and organizations involved*
- **Borrower/Sponsor**: PFS, tax returns, bio, track record, bank statements
- **Guarantor**: Same as borrower but separate tracking
- **Organizational**: Articles of incorporation, operating agreements, good standing certificates

#### **Transaction Documents**
*Files specific to the deal structure and process*
- **Deal Structure**: LOI, PSA, sources & uses, term sheets
- **Loan Documentation**: Loan applications, loan agreements, promissory notes
- **Third Party Reports**: Appraisals, environmental reports, engineering reports

#### **Insurance & Risk**
*Risk management and insurance documentation*
- **Property Insurance**: Evidence of coverage, certificates
- **Liability Coverage**: General liability, professional liability
- **Specialty Coverage**: Flood, earthquake, business interruption

#### **Regulatory & Compliance**
*Government and regulatory requirements*
- **Tax Documentation**: Property tax bills, tax returns, 1031 exchange docs
- **Permits & Licenses**: Building permits, business licenses, certificates of occupancy
- **Compliance**: KYC reports, beneficial ownership, AML documentation

#### **Financial Reporting**
*Ongoing financial monitoring and reporting*
- **Operating Reports**: Monthly/quarterly financials, cash flow statements
- **Capital Planning**: CapEx budgets, maintenance schedules, improvement plans
- **Banking**: Bank statements, payoff letters, account documentation

#### **Professional Services**
*Third party service provider documentation*
- **Legal Services**: Legal opinions, title work, closing documents
- **Financial Services**: Accounting reports, audit documents, tax prep
- **Consulting**: Market analysis, feasibility studies, advisory agreements

## 🏷️ File Tagging System

### Primary Attributes
```json
{
  "document_type": "Current Rent Roll",
  "document_category": "Property Documents > Financial Performance", 
  "document_scope": "property",
  "criticality_level": "required",
  "file_format": "xlsx",
  "version": "2.0",
  "expires_at": "2025-12-31"
}
```

### Relationship Tags
```json
{
  "deal_ids": ["deal_123", "deal_456"],
  "property_ids": ["prop_789"], 
  "sponsor_ids": ["sponsor_abc"],
  "lender_requirements": ["freddie_mac", "bank_ozk"],
  "shared_across_deals": true
}
```

### Workflow States
```json
{
  "status": "under_review",
  "due_date": "2025-09-15",
  "responsible_party": "borrower",
  "requested_by": "lender",
  "dependencies": ["operating_agreement", "good_standing_cert"],
  "approval_required": true,
  "signature_required": false
}
```

## 📋 Checklist Management System

### 1. Hierarchical Checklist Structure

#### **Major Milestones** (Deal Level)
- Due Diligence Complete
- Loan Application Submitted  
- Underwriting Approved
- Loan Documents Executed
- Funding Released

#### **Checklist Categories** (Milestone Level)
- Borrower Documentation
- Property Documentation  
- Legal Documentation
- Third Party Reports
- Insurance Requirements

#### **Individual Items** (Document Level)
- Specific document requirements
- Multiple files can satisfy one item
- Items can have sub-requirements

### 2. Checklist Item Types

#### **Document Collection Items**
```json
{
  "item_id": "borrower_pfs",
  "title": "Personal Financial Statement",
  "description": "Signed and dated PFS for all guarantors",
  "category": "Borrower Documentation",
  "required_files": [
    {
      "document_type": "Personal Financial Statement (PFS)",
      "scope": "guarantor", 
      "requirements": ["signed", "dated_within_90_days"],
      "quantity": "one_per_guarantor"
    }
  ],
  "completion_criteria": "all_files_approved"
}
```

#### **Approval Items**
```json
{
  "item_id": "title_review",
  "title": "Title Commitment Review",
  "description": "Legal review and approval of title commitment",
  "category": "Legal Documentation",
  "depends_on": ["title_commitment_received"],
  "approval_workflow": {
    "reviewer": "legal_counsel",
    "can_reject": true,
    "rejection_reasons": ["title_exceptions", "survey_issues", "easement_problems"]
  }
}
```

#### **Milestone Items**
```json
{
  "item_id": "environmental_clear",
  "title": "Environmental Clearance",
  "description": "Phase I complete with no further action required",
  "category": "Third Party Reports", 
  "depends_on": ["phase_1_received", "phase_1_approved"],
  "completion_criteria": "milestone_approved",
  "can_trigger_phase_2": true
}
```

## 🔄 File-to-Checklist Relationships

### 1. One-to-One Relationships
- Single file satisfies single checklist item
- Example: "Current Rent Roll" → "Rent Roll Submitted"

### 2. Many-to-One Relationships  
- Multiple files satisfy single checklist item
- Example: Multiple guarantor PFS files → "All Guarantor PFS Complete"

### 3. One-to-Many Relationships
- Single file satisfies multiple checklist items
- Example: "Operating Agreement" → "Entity Docs Complete" + "Legal Structure Confirmed"

### 4. Conditional Relationships
- File requirements change based on deal characteristics
- Example: Phase II Environmental only required if Phase I finds issues

## 📁 All Files View Strategy

### Problem with Deal-Based Organization
You're right that deal-based folders don't work well for shared files like driver's licenses.

### Recommended Approach: **Smart Filtering + Global Repository**

#### **Global File Repository**
- All files stored in single repository with rich metadata
- No rigid folder structure - everything is tag-based
- Files belong to entities (sponsors, properties) and can be used across multiple deals

#### **Dynamic Views/Filters**
```javascript
// Example filter combinations
const filterOptions = {
  "By Deal": "Show all files used in Deal X",
  "By Sponsor": "Show all files for Sponsor Y across all deals", 
  "By Property": "Show all files for Property Z",
  "By Category": "Show all Financial Performance docs",
  "By Status": "Show all files needing review",
  "By Lender": "Show all files required by Bank OZK",
  "Recent": "Show recently uploaded/modified files",
  "Expiring": "Show files expiring in next 30 days"
}
```

#### **Smart Collections**
- "My Driver's Licenses" - All DL files for a sponsor across deals
- "Telluride Lodge Files" - All files for a specific property
- "Freddie Mac Requirements" - All files needed for agency loans
- "Expiring Documents" - Files needing renewal

## 🎯 Implementation Recommendations

### Phase 1: Core Structure
1. Implement 7-category hierarchy with tagging system
2. Build global file repository with smart filtering
3. Create basic checklist functionality (document collection items)

### Phase 2: Advanced Features  
1. Add approval workflows and milestone tracking
2. Implement conditional logic and dependencies
3. Build lender-specific checklist templates

### Phase 3: Intelligence Layer
1. Auto-categorization of uploaded files using AI
2. Predictive checklist completion
3. Expiration tracking and renewal alerts
4. Cross-deal file usage analytics

## 💡 Key Benefits

1. **Flexibility**: Tag-based system adapts to any deal structure
2. **Reusability**: Files shared across deals automatically  
3. **Intelligence**: Smart filtering finds what you need quickly
4. **Scalability**: Structure grows with business complexity
5. **Compliance**: Audit trail and approval workflows built-in
6. **Efficiency**: Automated checklist management reduces manual work

This structure positions Lev Vault as a true "single source of truth" that works the way CRE professionals actually operate - with complex, interconnected relationships between deals, sponsors, properties, and lenders.