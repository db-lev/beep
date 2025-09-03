# Provident Bank Checklist: Structured Tasks & Milestones

## Deal Context
- **Lender:** Provident Bank
- **Borrower:** New City Pinelands OPCO LLC  
- **Guarantor:** Binyomin Neustadt
- **Loan Amount:** $7,735,000
- **Property:** 887 South Mays Landing, Hammonton, Atlantic County, NJ

## Data Structure

### Milestone Object
```javascript
{
  id: "milestone-id",
  name: "Milestone Name", 
  status: "pending|in-progress|complete",
  progress: { current: 0, total: 10 },
  dueDate: "2025-10-15",
  sections: [/* Section objects */]
}
```

### Section Object  
```javascript
{
  id: "section-id",
  name: "Section Name",
  status: "pending|in-progress|complete", 
  progress: { current: 0, total: 5 },
  tasks: [/* Task objects */]
}
```

### Task Object
```javascript
{
  id: "task-id",
  name: "Task Name",
  status: "pending|in-progress|complete|overdue",
  assignedTo: "party-id", // borrower, bank, bank-counsel, etc.
  dueDate: "2025-09-20",
  priority: "critical|high|medium|low",
  files: [/* File objects */],
  notes: "Additional context or requirements"
}
```

---

## MILESTONE 1: Pre-Closing Documentation
**Status:** In Progress | **Due Date:** Sep 30, 2025

### Section: Due Diligence
**Assigned To:** Borrower/Borrower's Counsel

1. **Organizational Documents of Borrower**
   - Articles/Certificate of Formation
   - Operating Agreement with amendments
   - IRS Form SS-4 (EIN documentation)
   - Certificate of Good Standing (home jurisdiction)
   - Certificate of Good Standing (NJ - foreign qualification)
   - Organizational chart

2. **Organizational Documents of Guarantor**
   - Personal identification documents
   - Organizational documents (if entity guarantor)
   - Good standing certificates (if applicable)

3. **Transaction Documents**
   - Purchase and Sale Agreement (if purchase)
   - Real Estate Purchase Documentation (if applicable)
   - Asset Purchase Agreement (if applicable)
   - Existing promissory notes (if subordination needed)

4. **Additional Due Diligence Requirements**
   - Items specified in Credit Approval/Commitment Letter

### Section: Real Property and Title Insurance  
**Mixed Assignment:** Borrower/Bank/Title Company

5. **Title Insurance Requirements**
   - Title Insurance Commitment with required endorsements
   - Pro Forma Loan Policy
   - Marked Title Commitment
   - Closing Protection Letter

6. **Property Searches and Reports**
   - Judgment, Tax Lien, Bankruptcy Searches
   - State and County UCC Searches  
   - Patriot Act Searches
   - Franchise Tax Searches
   - Pending Lawsuit Searches
   - Payoff Letter/Termination Statements
   - Flood Search with Notice to Borrower
   - Tax and Assessment Search

7. **Property Documentation**
   - Original ALTA Survey
   - Mortgagor's Affidavit of Title
   - Title Closing Statement/HUD
   - Certificates of Insurance
   - Rent Roll Schedule
   - Copies of all leases and management agreements

8. **Regulatory and Compliance (NJ Specific)**
   - DCA Certificate of Registration (multi-family)
   - DCA Certificate of Inspection "Green Card" (multi-family)
   - Bulk Sale Filing and Escrow/Clearance Letter (if purchase)
   - Certificate of Occupancy
   - PZR Report/Zoning Letter/Zoning Endorsement
   - Filed Notice of Settlement (NJ real property)

9. **Third Party Reports**
   - Environmental Report(s) - **Bank Ordered**
   - Borrower's Environmental Questionnaire - **Borrower**
   - Appraisal - **Bank Ordered**
   - Property Condition Report - **Bank Ordered**

10. **Administrative Items**
    - Wiring Instructions of Title Company

### Section: Personal Property Collateral
**Assigned To:** Borrower/Borrower's Counsel

11. **Personal Property Searches**
    - Same search requirements as real property section
    - List of all collateral locations
    - Certificates of Insurance for personal property
    - Copies of occupancy agreements where borrower is tenant

---

## MILESTONE 2: Closing Preparation  
**Status:** Pending | **Due Date:** Oct 15, 2025

### Section: Closing Deliverables
**Mixed Assignment:** Borrower/Bank/Various Parties

12. **Legal Opinions and Certifications**
    - Opinion of Borrower's Counsel (Bank Form)
    - Tenant Estoppel Certificates (non-residential tenants)
    - SNDA Agreements (when required)
    - Executed Beneficial Ownership Form
    - Completed CIP Form with 2 forms of ID per signatory

13. **Construction Loan Specific (N/A for this deal)**
    - Contractor's Consent to Assignment of Contract
    - Assignment of Architect's Plans  
    - Zoning Certification

14. **Landlord Documentation**
    - Landlord's Waiver for all asset locations

### Section: Loan Documents
**Assigned To:** Bank Counsel (Preparation)

15. **Primary Loan Documents**
    - Signed Commitment Letter/Term Sheet
    - Loan Agreement/Credit Agreement
    - Promissory Note
    - Mortgage and Security Agreement
    - Assignment of Leases and Rents

16. **Security and UCC Documentation**
    - UCC-1 Financing Statements (State and County fixture filings)
    - Security Agreement (personal property)
    - UCC-1 Financing Statement (State filing for personal property)

17. **Guaranty and Support Documents**
    - Continuing Agreement of Guaranty and Suretyship
    - Environmental Indemnity Agreement
    - Post-Closing Compliance Agreement

18. **Administrative and Certification Documents**
    - Tax Authorization Notice
    - Certification Concerning Judgment Liens (if applicable)
    - Certification of Mailing Address
    - Escrow Letter
    - Rent Roll Certification
    - Assignment of Account

19. **Corporate/Entity Resolutions**
    - Borrower's Officers/Members Certificate and Resolution
    - Guarantor's Officers/Members Certificate and Resolution  
    - General Partner's Certificate and Resolution (if applicable)

20. **Conditional Documents**
    - Subordination Agreement (if debt to be subordinated)
    - Collateral Assignment of Licenses and Contracts (construction only)

21. **Catch-All Requirements**
    - All other documentation per Term Sheet/Commitment/Loan Approval

---

## MILESTONE 3: Closing & Funding
**Status:** Pending | **Due Date:** Oct 31, 2025

### Section: Final Closing Tasks
**Mixed Assignment:** All Parties

22. **Document Execution**
    - All loan documents signed and notarized
    - All third-party documents executed
    - All corporate resolutions and certificates delivered

23. **Final Deliveries**
    - Final title policy issued
    - All insurance policies in effect with proper endorsements
    - All searches updated to closing date
    - Funding conditions satisfied

24. **Post-Closing**
    - Document recording completed
    - UCC filings completed
    - Loan funded
    - Post-closing compliance tracking initiated

---

## Sample Task Status Examples

### Completed Tasks
- **Organizational Documents - Articles of Formation**: ✅ Complete
  - File: `New_City_Pinelands_Articles_of_Formation.pdf`
  - Uploaded by: Joshua Abraham, 5 days ago
  - Status: Approved by bank counsel

### In Progress Tasks  
- **Title Insurance Commitment**: 🟡 In Progress
  - Assigned to: First American Title Company
  - Ordered: 3 days ago
  - Expected: Sep 18, 2025
  - Status: Awaiting completion with required endorsements

### Overdue Tasks
- **Borrower's Environmental Questionnaire**: 🔴 Overdue
  - Assigned to: New City Pinelands OPCO LLC
  - Due: Sep 10, 2025 (3 days overdue)
  - Status: Sent to borrower, no response
  - Action: Send urgent reminder

### Bank-Ordered Tasks
- **Property Condition Report**: ⏳ Pending Bank Action
  - Assigned to: Provident Bank
  - Status: Needs to be ordered by bank
  - Priority: High (required for underwriting)

---

## Assignment Parties Reference
- **B**: Borrower (New City Pinelands OPCO LLC)
- **BC**: Borrower's Counsel (Joshua Abraham, Herbst & Weiss, PC)
- **Bank**: Provident Bank
- **Bank Counsel**: Benjamin Branche, Szaferman, Lakind, Blumstein & Blader, PC
- **Title Co**: Title Insurance Company
- **Third Party**: Environmental consultants, appraisers, surveyors, etc.