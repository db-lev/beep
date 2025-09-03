import { db } from "./db";
import { documentTypes } from "@shared/schema";

// Document types data from CSV
const documentTypesData = [
  { id: 1, documentType: "A/R Aging Report", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 297, documentType: "Deal Book Image", documentScope: "deal_book", isVisible: true, documentRequestType: "supporting" },
  { id: 7, documentType: "Certificate Of Good Standing", documentScope: "borrower", isVisible: true, documentRequestType: "recommended" },
  { id: 8, documentType: "Construction Or Renovation Budget", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 9, documentType: "Current Rent Roll", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 13, documentType: "Form 4506", documentScope: "borrower", isVisible: true, documentRequestType: "recommended" },
  { id: 18, documentType: "Lease Agreements", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 19, documentType: "Letter Of Intent (LOI)", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 27, documentType: "Property Bank Statement", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 35, documentType: "Sources And Uses", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 36, documentType: "Sponsor/Principal Bank Statement", documentScope: "borrower", isVisible: true, documentRequestType: "recommended" },
  { id: 37, documentType: "Term Sheet", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 39, documentType: "Upcoming Capex Breakdown", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 40, documentType: "Utility Bill", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 43, documentType: "Other", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 30, documentType: "Property Tax Bill", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 20, documentType: "Offering Memorandum (OM) / Project Overview", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 83, documentType: "Lev Advisory Invoice", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 84, documentType: "Title", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 85, documentType: "Title Commitment", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 88, documentType: "Principal/Sponsor's Passport", documentScope: "borrower", isVisible: true, documentRequestType: "recommended" },
  { id: 89, documentType: "Loan Application", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 90, documentType: "EIN Letter", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 91, documentType: "Certificate of Liability Insurance", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 92, documentType: "Evidence of Property Insurance", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 103, documentType: "Zoning Report", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 23, documentType: "Personal Financial Statement (PFS)", documentScope: "borrower", isVisible: true, documentRequestType: "recommended" },
  { id: 4, documentType: "Articles Of Organization/Incorporation", documentScope: "borrower", isVisible: true, documentRequestType: "recommended" },
  { id: 96, documentType: "LLC Filing Receipt", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 98, documentType: "Phase I Environmental Questionnaire", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 101, documentType: "TIC Agreement", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 102, documentType: "Proforma", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 5, documentType: "Sponsor Bio", documentScope: "borrower", isVisible: true, documentRequestType: "recommended" },
  { id: 104, documentType: "Occupancy History", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 106, documentType: "Phase II Environmental", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 21, documentType: "Operating Agreement", documentScope: "borrower", isVisible: true, documentRequestType: "recommended" },
  { id: 107, documentType: "Trust Documents / Agreement", documentScope: "borrower", isVisible: true, documentRequestType: "recommended" },
  { id: 111, documentType: "Certificate of Formation", documentScope: "borrower", isVisible: true, documentRequestType: "recommended" },
  { id: 112, documentType: "Verification of Liquidity", documentScope: "borrower", isVisible: true, documentRequestType: "recommended" },
  { id: 113, documentType: "1031 Exchange Documents", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 114, documentType: "SNDA", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 12, documentType: "Estoppel Certificate", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 115, documentType: "Title Insurance", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 116, documentType: "Credit Authorization Form", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 117, documentType: "Borrower/Sponsor Principal Litigation Form", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 120, documentType: "Maintenance Call Logs", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 121, documentType: "Property Management Agreement", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 122, documentType: "Financing Package", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 124, documentType: "Summary of Sponsor Equity / Total Capitalization", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 127, documentType: "Service Maintenance Contracts", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 16, documentType: "Form W9 Individual", documentScope: "borrower", isVisible: true, documentRequestType: "recommended" },
  { id: 128, documentType: "Form W9 LLC", documentScope: "borrower", isVisible: true, documentRequestType: "recommended" },
  { id: 129, documentType: "Tenant Financials", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 130, documentType: "Sublease Agreement", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 131, documentType: "HUD/Settlement Statement", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 38, documentType: "Trailing 12 (TTM / T-12) Operating Statement/P&L", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 132, documentType: "Underwriting/Financial Model", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 133, documentType: "Certificate of Occupancy", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 134, documentType: "Payoff Letter from Existing Lender", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 25, documentType: "Principal/Sponsor's Driver License", documentScope: "borrower", isVisible: true, documentRequestType: "recommended" },
  { id: 32, documentType: "Purchase And Sale Agreement (PSA)", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 2, documentType: "ALTA Property Survey", documentScope: "deal", isVisible: true, documentRequestType: "supporting" },
  { id: 3, documentType: "Appraisal", documentScope: "deal", isVisible: true, documentRequestType: "supporting" },
  { id: 24, documentType: "Phase I Environmental", documentScope: "deal", isVisible: true, documentRequestType: "supporting" },
  { id: 28, documentType: "Property Conditions Report", documentScope: "deal", isVisible: true, documentRequestType: "supporting" },
  { id: 29, documentType: "Property Photos / Renderings", documentScope: "deal", isVisible: true, documentRequestType: "supporting" },
  { id: 33, documentType: "Historical Capital Improvements", documentScope: "deal", isVisible: true, documentRequestType: "supporting" },
  { id: 171, documentType: "Reliance Letter", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 176, documentType: "Beneficial Ownership Certification", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 179, documentType: "Letter of Explanation", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 180, documentType: "Closing Protection Letter", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 185, documentType: "Lease Up Schedule", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 186, documentType: "Draw Schedule", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 188, documentType: "Borrower Track Record", documentScope: "borrower", isVisible: true, documentRequestType: "recommended" },
  { id: 190, documentType: "Guarantor P&L", documentScope: "borrower", isVisible: true, documentRequestType: "recommended" },
  { id: 191, documentType: "Guarantor Balance Sheet", documentScope: "borrower", isVisible: true, documentRequestType: "recommended" },
  { id: 227, documentType: "Business Financials", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 231, documentType: "KYC Report", documentScope: "borrower", isVisible: true, documentRequestType: "recommended" },
  { id: 232, documentType: "Business License", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 233, documentType: "Unit Mix Summary", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 237, documentType: "Lease Amendments", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 240, documentType: "General Contactor Contract", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 242, documentType: "Architectural Contract", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 243, documentType: "Engineering Contract", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 244, documentType: "Permits", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 246, documentType: "Franchise Agreement", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 248, documentType: "Hospitality Third Party Contracts", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 249, documentType: "Loan Documents", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 265, documentType: "K-1s", documentScope: "borrower", isVisible: true, documentRequestType: "recommended" },
  { id: 267, documentType: "Countersigned LOI", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 236, documentType: "STR Report", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 268, documentType: "Profit & Loss (P&L)", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 269, documentType: "Trailing 12 (TTM / T-12)", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 34, documentType: "Schedule of Real Estate Owned (SREO)", documentScope: "borrower", isVisible: true, documentRequestType: "recommended" },
  { id: 22, documentType: "Organizational Chart", documentScope: "borrower", isVisible: true, documentRequestType: "recommended" },
  { id: 100, documentType: "Lease Abstract", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 270, documentType: "Operating Statement", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 271, documentType: "Business Tax Returns", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 272, documentType: "Principal/Guarantor Tax Returns", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 273, documentType: "Property Tax Returns", documentScope: "deal", isVisible: true, documentRequestType: "recommended" },
  { id: 172, documentType: "Existing Debt", documentScope: "deal", isVisible: true, documentRequestType: "supporting" },
  { id: 123, documentType: "Market Analysis", documentScope: "deal", isVisible: true, documentRequestType: "supporting" },
  { id: 135, documentType: "Sale and Lease Comps", documentScope: "deal", isVisible: true, documentRequestType: "supporting" },
  { id: 245, documentType: "Site Plan", documentScope: "deal", isVisible: true, documentRequestType: "supporting" },
  // Add AI-generated memo type
  { id: 500, documentType: "lev-memo", documentScope: "deal", isVisible: true, documentRequestType: "recommended" }
];

export async function initDocumentTypes() {
  console.log("Initializing document types...");
  
  try {
    // Check if document types already exist
    const existingTypes = await db.select().from(documentTypes).limit(1);
    
    if (existingTypes.length > 0) {
      console.log("Document types already exist, skipping initialization");
      return;
    }
    
    // Insert all document types
    for (const docType of documentTypesData) {
      await db.insert(documentTypes).values({
        id: docType.id,
        documentType: docType.documentType,
        documentScope: docType.documentScope as "borrower" | "deal" | "deal_book",
        isVisible: docType.isVisible,
        documentRequestType: docType.documentRequestType as "recommended" | "supporting" | null,
      }).onConflictDoNothing();
    }
    
    console.log(`Initialized ${documentTypesData.length} document types`);
  } catch (error) {
    console.error("Error initializing document types:", error);
    throw error;
  }
}