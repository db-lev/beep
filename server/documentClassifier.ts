// Document Type IDs mapping (from database)
const documentTypeIdMap: Record<string, number> = {
  "Personal Financial Statement (PFS)": 1,
  "Articles Of Organization/Incorporation": 2,
  "Sponsor Bio": 3,
  "Operating Agreement": 4,
  "Certificate Of Good Standing": 5,
  "Form W9 Individual": 6,
  "Form W9 LLC": 7,
  "Principal/Sponsor's Driver License": 8,
  "Principal/Sponsor's Passport": 9,
  "Schedule of Real Estate Owned (SREO)": 10,
  "Offering Memorandum (OM) / Project Overview": 11,
  "Underwriting/Financial Model": 12,
  "Term Sheet": 13,
  "Letter Of Intent (LOI)": 14,
  "Purchase And Sale Agreement (PSA)": 15,
  "Current Rent Roll": 16,
  "Lease Agreements": 17,
  "Trailing 3/12 Financials": 18,
  "Historical Financials (3 Years)": 19,
  "Environmental Report (ESA)": 20,
  "Property Condition Report (PCA)": 21,
  "Title Report": 22,
  "Survey/ALTA": 23,
  "Appraisal": 24,
  "Site Photos": 25,
  "Property Photos / Renderings": 26,
  "Site Plans": 27,
  "Borrowing Entity Org Chart": 28,
  "Sources And Uses": 29,
  "Construction Budget": 30,
  "Insurance Quote": 31,
  "Evidence Of Insurance": 32,
  "GC/GMP Contract": 33,
  "Market Study": 34,
  "Marketing Materials": 35,
  "Management Agreement": 36,
  "Application": 37,
  "Loan Agreement": 38,
  "Title": 39,
  "Mortgage": 40,
  "Note": 41,
  "Legal Opinion": 42,
  "Other": 43,
  "Property Tax Bills": 44,
  "Tax Returns (Business)": 45,
  "Tax Returns (Personal)": 46,
  "Bank Statements": 47,
  "Profit & Loss Statements": 48,
  "Balance Sheet": 49,
  "Liquidity Verification": 50,
  "Organizational Chart": 51,
  "Partnership Agreement": 52,
  "Joint Venture Agreement": 53,
  "Ground Lease": 54,
  "Zoning Report": 55
};

// Document patterns for matching file names
const documentPatterns: Record<string, RegExp[]> = {
  "Personal Financial Statement (PFS)": [
    /pfs/i,
    /personal[\s_-]*financial[\s_-]*statement/i,
    /financial[\s_-]*statement[\s_-]*personal/i
  ],
  "Articles Of Organization/Incorporation": [
    /articles[\s_-]*of[\s_-]*(organization|incorporation)/i,
    /aoi/i,
    /certificate[\s_-]*of[\s_-]*incorporation/i
  ],
  "Sponsor Bio": [
    /sponsor[\s_-]*bio/i,
    /biography/i,
    /principal[\s_-]*bio/i,
    /resume/i,
    /cv[\s_.-]/i
  ],
  "Operating Agreement": [
    /operating[\s_-]*agreement/i,
    /oa[\s_.-]/i,
    /llc[\s_-]*agreement/i
  ],
  "Certificate Of Good Standing": [
    /good[\s_-]*standing/i,
    /certificate[\s_-]*standing/i,
    /standing[\s_-]*certificate/i
  ],
  "Form W9 Individual": [
    /w[\s-]*9[\s_-]*individual/i,
    /w9[\s_-]*personal/i,
    /individual[\s_-]*w9/i
  ],
  "Form W9 LLC": [
    /w[\s-]*9[\s_-]*(llc|company|corp)/i,
    /llc[\s_-]*w9/i,
    /company[\s_-]*w9/i
  ],
  "Principal/Sponsor's Driver License": [
    /driver['s\s]*license/i,
    /dl[\s_.-]/i,
    /license[\s_-]*driver/i
  ],
  "Principal/Sponsor's Passport": [
    /passport/i,
    /travel[\s_-]*document/i
  ],
  "Schedule of Real Estate Owned (SREO)": [
    /sreo/i,
    /schedule[\s_-]*real[\s_-]*estate/i,
    /real[\s_-]*estate[\s_-]*owned/i,
    /reo[\s_-]*schedule/i
  ],
  "Offering Memorandum (OM) / Project Overview": [
    /offering[\s_-]*memo/i,
    /om[\s_.-]/i,
    /project[\s_-]*overview/i,
    /investment[\s_-]*memo/i,
    /executive[\s_-]*summary/i
  ],
  "Underwriting/Financial Model": [
    /underwriting/i,
    /financial[\s_-]*model/i,
    /proforma[\s_-]*model/i,
    /excel[\s_-]*model/i,
    /analysis[\s_-]*model/i
  ],
  "Term Sheet": [
    /term[\s_-]*sheet/i,
    /loi[\s_-]*terms/i,
    /loan[\s_-]*terms/i
  ],
  "Letter Of Intent (LOI)": [
    /loi/i,
    /letter[\s_-]*of[\s_-]*intent/i,
    /intent[\s_-]*letter/i
  ],
  "Purchase And Sale Agreement (PSA)": [
    /psa/i,
    /purchase[\s_-]*sale[\s_-]*agreement/i,
    /sale[\s_-]*agreement/i,
    /purchase[\s_-]*agreement/i
  ],
  "Current Rent Roll": [
    /rent[\s_-]*roll/i,
    /tenant[\s_-]*list/i,
    /occupancy[\s_-]*report/i,
    /tenant[\s_-]*roster/i
  ],
  "Lease Agreements": [
    /lease[\s_-]*agreement/i,
    /tenant[\s_-]*lease/i,
    /rental[\s_-]*agreement/i
  ],
  "Trailing 3/12 Financials": [
    /trailing[\s_-]*\d+/i,
    /t3[\s_-]*financial/i,
    /t12[\s_-]*financial/i,
    /ttm[\s_-]*financial/i
  ],
  "Historical Financials (3 Years)": [
    /historical[\s_-]*financial/i,
    /\d[\s_-]*year[\s_-]*financial/i,
    /past[\s_-]*financial/i
  ],
  "Environmental Report (ESA)": [
    /esa/i,
    /environmental[\s_-]*site[\s_-]*assessment/i,
    /phase[\s_-]*[1-3][\s_-]*environmental/i,
    /environmental[\s_-]*report/i
  ],
  "Property Condition Report (PCA)": [
    /pca/i,
    /property[\s_-]*condition/i,
    /condition[\s_-]*assessment/i,
    /physical[\s_-]*needs/i
  ],
  "Title Report": [
    /title[\s_-]*report/i,
    /title[\s_-]*commitment/i,
    /preliminary[\s_-]*title/i
  ],
  "Survey/ALTA": [
    /alta[\s_-]*survey/i,
    /land[\s_-]*survey/i,
    /boundary[\s_-]*survey/i,
    /survey[\s_-]*plat/i
  ],
  "Appraisal": [
    /appraisal/i,
    /valuation[\s_-]*report/i,
    /property[\s_-]*valuation/i
  ],
  "Site Photos": [
    /site[\s_-]*photo/i,
    /location[\s_-]*photo/i,
    /exterior[\s_-]*photo/i
  ],
  "Property Photos / Renderings": [
    /property[\s_-]*photo/i,
    /rendering/i,
    /interior[\s_-]*photo/i,
    /building[\s_-]*photo/i
  ],
  "Site Plans": [
    /site[\s_-]*plan/i,
    /plot[\s_-]*plan/i,
    /development[\s_-]*plan/i
  ],
  "Property Tax Bills": [
    /property[\s_-]*tax/i,
    /tax[\s_-]*bill/i,
    /real[\s_-]*estate[\s_-]*tax/i
  ],
  "Tax Returns (Business)": [
    /business[\s_-]*tax/i,
    /corporate[\s_-]*tax/i,
    /company[\s_-]*tax[\s_-]*return/i,
    /1120/i,
    /1065/i
  ],
  "Tax Returns (Personal)": [
    /personal[\s_-]*tax/i,
    /individual[\s_-]*tax/i,
    /1040/i,
    /tax[\s_-]*return[\s_-]*personal/i
  ],
  "Bank Statements": [
    /bank[\s_-]*statement/i,
    /account[\s_-]*statement/i,
    /banking[\s_-]*record/i
  ],
  "Profit & Loss Statements": [
    /p[\s&]*l/i,
    /profit[\s_-]*loss/i,
    /income[\s_-]*statement/i,
    /pnl/i
  ],
  "Balance Sheet": [
    /balance[\s_-]*sheet/i,
    /statement[\s_-]*financial[\s_-]*position/i,
    /assets[\s_-]*liabilities/i
  ],
  "Liquidity Verification": [
    /liquidity/i,
    /proof[\s_-]*of[\s_-]*funds/i,
    /cash[\s_-]*verification/i,
    /pof/i
  ]
};

// File extension hints for document types
const extensionHints: Record<string, string[]> = {
  ".xls": ["Current Rent Roll", "Underwriting/Financial Model", "Trailing 3/12 Financials"],
  ".xlsx": ["Current Rent Roll", "Underwriting/Financial Model", "Trailing 3/12 Financials"],
  ".pdf": ["Offering Memorandum (OM) / Project Overview", "Letter Of Intent (LOI)", "Lease Agreements"],
  ".doc": ["Offering Memorandum (OM) / Project Overview", "Letter Of Intent (LOI)"],
  ".docx": ["Offering Memorandum (OM) / Project Overview", "Letter Of Intent (LOI)"],
  ".jpg": ["Property Photos / Renderings", "Site Photos"],
  ".jpeg": ["Property Photos / Renderings", "Site Photos"],
  ".png": ["Property Photos / Renderings", "Site Photos"],
  ".dwg": ["Site Plans"],
  ".cad": ["Site Plans"]
};

export interface ClassificationResult {
  documentType: string;
  documentTypeId: number | null;
  confidence: number;
  isAIGenerated: boolean;
}

export function classifyDocument(fileName: string): ClassificationResult {
  // Clean the filename for better matching
  const cleanName = fileName.toLowerCase().replace(/[_\-\.]/g, ' ');
  
  // Check for direct pattern matches
  for (const [docType, patterns] of Object.entries(documentPatterns)) {
    for (const pattern of patterns) {
      if (pattern.test(cleanName) || pattern.test(fileName)) {
        return {
          documentType: docType,
          documentTypeId: documentTypeIdMap[docType] || null,
          confidence: 0.85,
          isAIGenerated: false
        };
      }
    }
  }
  
  // Check file extension hints
  const extension = fileName.substring(fileName.lastIndexOf('.')).toLowerCase();
  const hints = extensionHints[extension];
  
  if (hints && hints.length > 0) {
    // Check if any hint matches patterns
    for (const hint of hints) {
      const patterns = documentPatterns[hint];
      if (patterns) {
        for (const pattern of patterns) {
          if (pattern.test(cleanName) || pattern.test(fileName)) {
            return {
              documentType: hint,
              documentTypeId: documentTypeIdMap[hint] || null,
              confidence: 0.75,
              isAIGenerated: false
            };
          }
        }
      }
    }
    
    // If no pattern match but extension suggests a type, use the first hint
    return {
      documentType: hints[0],
      documentTypeId: documentTypeIdMap[hints[0]] || null,
      confidence: 0.5,
      isAIGenerated: false
    };
  }
  
  // Default to "Other" if no match found
  return {
    documentType: "Other",
    documentTypeId: 43,
    confidence: 0.3,
    isAIGenerated: false
  };
}

export function classifyDocumentsBatch(fileNames: string[]): ClassificationResult[] {
  return fileNames.map(fileName => classifyDocument(fileName));
}