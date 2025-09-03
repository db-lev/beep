/**
 * Document Classification System
 * 
 * This module provides intelligent document type classification for uploaded files.
 * Currently uses rule-based pattern matching, but designed to easily integrate
 * with AI services (OpenAI, Claude, etc.) in the future.
 */

import { documentTypeEnum } from '@shared/schema';

// Document type patterns for intelligent classification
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
    /rental[\s_-]*agreement/i,
    /lease[\s_-]*contract/i
  ],
  "Estoppel Certificate": [
    /estoppel/i,
    /tenant[\s_-]*estoppel/i,
    /estoppel[\s_-]*cert/i
  ],
  "Trailing 12 (TTM / T-12) Operating Statement/P&L": [
    /t[\s-]*12/i,
    /ttm/i,
    /trailing[\s_-]*12/i,
    /trailing[\s_-]*twelve/i,
    /12[\s_-]*month[\s_-]*operating/i
  ],
  "Operating Statement": [
    /operating[\s_-]*statement/i,
    /ops[\s_-]*statement/i,
    /income[\s_-]*statement/i
  ],
  "Profit & Loss (P&L)": [
    /p[\s&]*l/i,
    /profit[\s_-]*loss/i,
    /income[\s_-]*expense/i,
    /pnl/i
  ],
  "Property Bank Statement": [
    /property[\s_-]*bank[\s_-]*statement/i,
    /operating[\s_-]*account[\s_-]*statement/i,
    /property[\s_-]*account/i
  ],
  "Sponsor/Principal Bank Statement": [
    /sponsor[\s_-]*bank[\s_-]*statement/i,
    /principal[\s_-]*bank[\s_-]*statement/i,
    /personal[\s_-]*bank[\s_-]*statement/i
  ],
  "Sources And Uses": [
    /sources[\s_-]*uses/i,
    /sources[\s_-]*and[\s_-]*uses/i,
    /uses[\s_-]*sources/i,
    /s&u/i
  ],
  "Construction Or Renovation Budget": [
    /construction[\s_-]*budget/i,
    /renovation[\s_-]*budget/i,
    /capex[\s_-]*budget/i,
    /improvement[\s_-]*budget/i
  ],
  "Property Tax Bill": [
    /property[\s_-]*tax/i,
    /tax[\s_-]*bill/i,
    /real[\s_-]*estate[\s_-]*tax/i,
    /assessment[\s_-]*notice/i
  ],
  "Property Photos / Renderings": [
    /property[\s_-]*photo/i,
    /rendering/i,
    /exterior[\s_-]*photo/i,
    /interior[\s_-]*photo/i,
    /site[\s_-]*photo/i
  ],
  "ALTA Property Survey": [
    /alta[\s_-]*survey/i,
    /property[\s_-]*survey/i,
    /land[\s_-]*survey/i,
    /boundary[\s_-]*survey/i
  ],
  "Appraisal": [
    /appraisal/i,
    /valuation[\s_-]*report/i,
    /property[\s_-]*valuation/i
  ],
  "Phase I Environmental": [
    /phase[\s_-]*i[\s_-]*environmental/i,
    /phase[\s_-]*1[\s_-]*environmental/i,
    /esa[\s_-]*phase[\s_-]*i/i,
    /environmental[\s_-]*phase[\s_-]*i/i
  ],
  "Phase II Environmental": [
    /phase[\s_-]*ii[\s_-]*environmental/i,
    /phase[\s_-]*2[\s_-]*environmental/i,
    /esa[\s_-]*phase[\s_-]*ii/i,
    /environmental[\s_-]*phase[\s_-]*ii/i
  ],
  "Property Conditions Report": [
    /property[\s_-]*condition/i,
    /pcr/i,
    /building[\s_-]*condition/i,
    /condition[\s_-]*assessment/i
  ],
  "Zoning Report": [
    /zoning/i,
    /land[\s_-]*use/i,
    /zoning[\s_-]*letter/i,
    /zoning[\s_-]*certificate/i
  ],
  "Title": [
    /title[\s_-]*report/i,
    /title[\s_-]*search/i,
    /ownership[\s_-]*report/i
  ],
  "Title Commitment": [
    /title[\s_-]*commitment/i,
    /commitment[\s_-]*title/i,
    /preliminary[\s_-]*title/i
  ],
  "Title Insurance": [
    /title[\s_-]*insurance/i,
    /title[\s_-]*policy/i,
    /insurance[\s_-]*title/i
  ],
  "Loan Application": [
    /loan[\s_-]*application/i,
    /mortgage[\s_-]*application/i,
    /credit[\s_-]*application/i
  ],
  "Certificate of Liability Insurance": [
    /liability[\s_-]*insurance/i,
    /coi/i,
    /certificate[\s_-]*insurance/i,
    /insurance[\s_-]*certificate/i
  ],
  "Evidence of Property Insurance": [
    /property[\s_-]*insurance/i,
    /hazard[\s_-]*insurance/i,
    /insurance[\s_-]*evidence/i,
    /insurance[\s_-]*binder/i
  ],
  "Proforma": [
    /proforma/i,
    /pro[\s-]*forma/i,
    /projection/i,
    /forecast/i
  ],
  "Property Management Agreement": [
    /property[\s_-]*management[\s_-]*agreement/i,
    /management[\s_-]*agreement/i,
    /pm[\s_-]*agreement/i
  ],
  "Business Tax Returns": [
    /business[\s_-]*tax[\s_-]*return/i,
    /corporate[\s_-]*tax[\s_-]*return/i,
    /company[\s_-]*tax[\s_-]*return/i,
    /1120/i,
    /1065/i,
    /business[\s_-]*returns?/i,  // Matches "Business Returns"
    /corporate[\s_-]*returns?/i  // Matches "Corporate Returns"
  ],
  "Principal/Guarantor Tax Returns": [
    /personal[\s_-]*tax[\s_-]*return/i,
    /individual[\s_-]*tax[\s_-]*return/i,
    /1040/i,
    /guarantor[\s_-]*tax/i,
    /\d+[\s_-]*taxes[\s_-]/i,  // Matches "24 Taxes-Charles.pdf"
    /taxes[\s_-]*\w+/i,  // Matches "Taxes-Name" format
    /\d{4}[\s_-]*returns/i,  // Matches "2023 Returns.pdf", "2024 Returns.pdf"
    /\d{2}[\s_-]*returns/i,  // Matches "23 Returns.pdf", "24 Returns.pdf"
    /tax[\s_-]*returns?/i,  // General tax return pattern
    /returns[\s_-]*\d{2,4}/i  // Matches "Returns 2023", "Returns 24"
  ],
  "Market Analysis": [
    /market[\s_-]*analysis/i,
    /market[\s_-]*study/i,
    /market[\s_-]*report/i,
    /comp[\s_-]*analysis/i
  ],
  "Site Plan": [
    /site[\s_-]*plan/i,
    /plot[\s_-]*plan/i,
    /site[\s_-]*map/i,
    /site[\s_-]*layout/i
  ]
};

// Secondary classification based on file extensions and common terms
const extensionHints: Record<string, string[]> = {
  '.xls': ['Underwriting/Financial Model', 'Current Rent Roll', 'Sources And Uses', 'Proforma'],
  '.xlsx': ['Underwriting/Financial Model', 'Current Rent Roll', 'Sources And Uses', 'Proforma'],
  '.pdf': ['Lease Agreements', 'Purchase And Sale Agreement (PSA)', 'Operating Agreement'],
  '.jpg': ['Property Photos / Renderings', 'Principal/Sponsor\'s Driver License', 'Principal/Sponsor\'s Passport'],
  '.jpeg': ['Property Photos / Renderings', 'Principal/Sponsor\'s Driver License', 'Principal/Sponsor\'s Passport'],
  '.png': ['Property Photos / Renderings', 'Site Plan'],
  '.doc': ['Letter Of Intent (LOI)', 'Sponsor Bio', 'Offering Memorandum (OM) / Project Overview'],
  '.docx': ['Letter Of Intent (LOI)', 'Sponsor Bio', 'Offering Memorandum (OM) / Project Overview']
};

// Map document type names to their database IDs
const documentTypeIdMap: Record<string, number> = {
  'A/R Aging Report': 1,
  'ALTA Property Survey': 2,
  'Appraisal': 3,
  'Articles Of Organization/Incorporation': 4,
  'Sponsor Bio': 5,
  'Certificate Of Good Standing': 7,
  'Construction Or Renovation Budget': 8,
  'Current Rent Roll': 9,
  'Estoppel Certificate': 12,
  'Letter Of Intent (LOI)': 19,
  'Offering Memorandum (OM) / Project Overview': 20,
  'Operating Agreement': 21,
  'Personal Financial Statement (PFS)': 23,
  'Phase I Environmental': 24,
  'Principal/Sponsor\'s Driver License': 25,
  'Property Bank Statement': 27,
  'Property Photos / Renderings': 29,
  'Property Tax Bill': 30,
  'Purchase And Sale Agreement (PSA)': 32,
  'Schedule of Real Estate Owned (SREO)': 34,
  'Sources And Uses': 35,
  'Trailing 12 (TTM / T-12) Operating Statement/P&L': 38,
  'Upcoming Capex Breakdown': 39,
  'Utility Bill': 40,
  'Other': 43,
  // Added all missing document type mappings:
  'Lease Agreements': 18,
  'Title': 84,
  'Title Commitment': 85,
  'Principal/Sponsor\'s Passport': 88,
  'Loan Application': 89,
  'Certificate of Liability Insurance': 91,
  'Evidence of Property Insurance': 92,
  'Proforma': 102,
  'Zoning Report': 103,
  'Phase II Environmental': 106,
  'Title Insurance': 115,
  'Property Management Agreement': 121,
  'Market Analysis': 123,
  'Underwriting/Financial Model': 132,
  'Site Plan': 245,
  'Property Conditions Report': 28,
  'Business Tax Returns': 271,
  'Principal/Guarantor Tax Returns': 272,
  'Property Tax Returns': 273
};

/**
 * Classify a document based on its filename
 * @param filename The name of the file to classify
 * @returns Object containing the predicted document type and confidence score
 */
export function classifyDocument(filename: string): {
  documentType: string;
  documentTypeId: number | null;
  confidence: number;
  isAIGenerated: boolean;
} {
  const lowerFilename = filename.toLowerCase();
  
  // First, try exact pattern matching
  for (const [docType, patterns] of Object.entries(documentPatterns)) {
    for (const pattern of patterns) {
      if (pattern.test(lowerFilename)) {
        return {
          documentType: docType,
          documentTypeId: documentTypeIdMap[docType] || null,
          confidence: 0.9, // High confidence for pattern match
          isAIGenerated: false
        };
      }
    }
  }
  
  // Second, try extension-based hints with keyword matching
  const extension = filename.substring(filename.lastIndexOf('.')).toLowerCase();
  const hints = extensionHints[extension] || [];
  
  if (hints.length > 0) {
    // Check if filename contains keywords related to the hints
    for (const hint of hints) {
      const hintKeywords = hint.toLowerCase().split(/[\s()\/]+/).filter(word => word.length > 2);
      const filenameWords = lowerFilename.split(/[\s_\-.]+/);
      
      const matchCount = hintKeywords.filter(keyword => 
        filenameWords.some(word => word.includes(keyword) || keyword.includes(word))
      ).length;
      
      if (matchCount >= 2 || (matchCount === 1 && hintKeywords.length <= 2)) {
        return {
          documentType: hint,
          documentTypeId: documentTypeIdMap[hint] || null,
          confidence: 0.7, // Medium confidence for extension + keyword match
          isAIGenerated: false
        };
      }
    }
    
    // If no keyword match but extension matches, return first hint with lower confidence
    return {
      documentType: hints[0],
      documentTypeId: documentTypeIdMap[hints[0]] || null,
      confidence: 0.5, // Lower confidence for extension-only match
      isAIGenerated: false
    };
  }
  
  // Default to "Other" if no match found
  return {
    documentType: "Other",
    documentTypeId: 43, // ID for "Other" document type
    confidence: 0.3,
    isAIGenerated: false
  };
}

/**
 * Classify multiple documents in batch
 * @param filenames Array of filenames to classify
 * @returns Array of classification results
 */
export function classifyDocumentsBatch(filenames: string[]): Array<{
  filename: string;
  documentType: string;
  confidence: number;
  isAIGenerated: boolean;
}> {
  return filenames.map(filename => ({
    filename,
    ...classifyDocument(filename)
  }));
}

/**
 * Future AI integration point
 * This function will be called when real AI classification is enabled
 * @param file File object or content to classify
 * @param apiKey API key for the AI service
 * @returns Promise with classification result
 */
export async function classifyDocumentWithAI(
  file: File | { name: string; content: string },
  apiKey?: string
): Promise<{
  documentType: string;
  confidence: number;
  isAIGenerated: boolean;
  aiProvider?: string;
}> {
  // For now, fall back to rule-based classification
  // In the future, this will call OpenAI/Claude/Custom model
  
  if (!apiKey) {
    // Use rule-based classification as fallback
    const result = classifyDocument('name' in file ? file.name : 'unknown');
    return { ...result, aiProvider: 'rule-based' };
  }
  
  // TODO: Implement actual AI classification
  // const response = await fetch('/api/classify-document', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ 
  //     filename: file.name,
  //     content: file.content, // First page or excerpt
  //     apiKey 
  //   })
  // });
  
  // Placeholder for future AI implementation
  throw new Error('AI classification not yet implemented. Please use rule-based classification.');
}

/**
 * Get classification confidence level description
 * @param confidence Confidence score (0-1)
 * @returns Human-readable confidence level
 */
export function getConfidenceLevel(confidence: number): string {
  if (confidence >= 0.9) return 'Very High';
  if (confidence >= 0.7) return 'High';
  if (confidence >= 0.5) return 'Medium';
  if (confidence >= 0.3) return 'Low';
  return 'Very Low';
}

/**
 * Get all available document types
 * @returns Array of all document type options
 */
export function getAllDocumentTypes(): string[] {
  return documentTypeEnum.options;
}

/**
 * Determine document scope based on document type
 * @param documentType The document type string
 * @returns The appropriate document scope
 */
export function getDocumentScope(documentType: string | null): 'borrower' | 'deal' | 'deal_book' {
  if (!documentType) return 'deal';
  
  const borrowerDocTypes = [
    'Personal Financial Statement (PFS)',
    'Sponsor Bio',
    'Articles Of Organization/Incorporation',
    'Operating Agreement',
    'Certificate Of Good Standing',
    'Form W9 Individual',
    'Form W9 LLC',
    "Principal/Sponsor's Driver License",
    "Principal/Sponsor's Passport",
    'Schedule of Real Estate Owned (SREO)',
    'Organizational Chart',
    'Trust Documents / Agreement',
    'Certificate of Formation',
    'Verification of Liquidity',
    'K-1s',
    'Borrower Track Record',
    'Guarantor P&L',
    'Guarantor Balance Sheet',
    'KYC Report',
    'Sponsor/Principal Bank Statement',
    'Principal/Guarantor Tax Returns',
    'Borrower/Sponsor Principal Litigation Form',
    'Beneficial Ownership Certification'
  ];
  
  const dealBookDocTypes = [
    'Offering Memorandum (OM) / Project Overview',
    'Executive Summary',
    'Investment Summary',
    'Market Analysis',
    'Property Photos / Renderings',
    'Sale and Lease Comps',
    'Site Plan'
  ];
  
  if (borrowerDocTypes.includes(documentType)) {
    return 'borrower';
  } else if (dealBookDocTypes.includes(documentType)) {
    return 'deal_book';
  }
  
  return 'deal';
}