import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
let openai: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  if (!openai) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error("OPENAI_API_KEY environment variable is required for AI email parsing functionality");
    }
    openai = new OpenAI({ 
      apiKey: process.env.OPENAI_API_KEY 
    });
  }
  return openai;
}

// Document types available for CRE (Commercial Real Estate)
const CRE_DOCUMENT_TYPES = [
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
  "Reliance Letter"
];

export interface FileRequestDetection {
  documentType: string;
  confidence: number;
  reason: string;
}

export interface EmailParsingResult {
  hasFileRequests: boolean;
  overallConfidence: number;
  overallReason: string;
  detectedRequests: FileRequestDetection[];
}

export async function parseEmailForFileRequests(
  emailBody: string, 
  emailSubject?: string,
  senderName?: string
): Promise<EmailParsingResult> {
  try {
    const client = getOpenAIClient();
    
    const systemPrompt = `You are an AI assistant specialized in analyzing commercial real estate (CRE) lender emails to detect file and document requests.

Your task is to:
1. Identify if the email contains requests for documents or files
2. Match any requested documents to standard CRE document types
3. Provide confidence scores and reasoning for each detection

Available CRE Document Types:
${CRE_DOCUMENT_TYPES.map((type, index) => `${index + 1}. ${type}`).join('\n')}

IMPORTANT INSTRUCTIONS:
- Look for explicit requests like "please send", "we need", "can you provide", "please submit"
- Match requests to the EXACT document type names from the list above
- Be conservative - only flag clear, explicit requests (confidence > 0.7)
- Provide specific reasoning for each detection
- Consider context clues like property types, transaction stages, etc.

Respond in JSON format:
{
  "hasFileRequests": boolean,
  "overallConfidence": number (0-1),
  "overallReason": "explanation of whether file requests were detected",
  "detectedRequests": [
    {
      "documentType": "exact name from list above",
      "confidence": number (0-1),
      "reason": "why this document was requested and how you matched it"
    }
  ]
}`;

    const userPrompt = `Analyze this email for file/document requests:

SUBJECT: ${emailSubject || "No subject"}
FROM: ${senderName || "Unknown sender"}

EMAIL BODY:
${emailBody}

Please detect any requests for documents or files and match them to standard CRE document types.`;

    const response = await client.chat.completions.create({
      model: "gpt-5",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    // Validate and sanitize the result
    return {
      hasFileRequests: result.hasFileRequests || false,
      overallConfidence: Math.min(1, Math.max(0, result.overallConfidence || 0)),
      overallReason: result.overallReason || "No clear file requests detected",
      detectedRequests: (result.detectedRequests || []).map((req: any) => ({
        documentType: req.documentType || "Other",
        confidence: Math.min(1, Math.max(0, req.confidence || 0)),
        reason: req.reason || "Matched request to document type"
      }))
    };
    
  } catch (error) {
    console.error("AI email parsing error:", error);
    return {
      hasFileRequests: false,
      overallConfidence: 0,
      overallReason: "Error occurred during AI parsing",
      detectedRequests: []
    };
  }
}