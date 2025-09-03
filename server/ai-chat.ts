import OpenAI from "openai";
import { Deal, Activity } from "@shared/schema";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
let openai: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  if (!openai) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error("OPENAI_API_KEY environment variable is required for AI chat functionality");
    }
    openai = new OpenAI({ 
      apiKey: process.env.OPENAI_API_KEY 
    });
  }
  return openai;
}

export interface ChatRequest {
  message: string;
  context: {
    deals: Deal[];
    activities: Activity[];
    files: any[];
  };
}

export interface ChatResponse {
  response: string;
  reasoning?: string;
}

export async function processAIChat(request: ChatRequest): Promise<ChatResponse> {
  const { message, context } = request;
  
  // Create detailed deal summaries for AI context
  const dealSummaries = context.deals.map(deal => ({
    id: deal.id,
    name: deal.name,
    status: deal.status,
    address: deal.address,
    addressCity: deal.addressCity,
    addressState: deal.addressState,
    assetType: deal.assetType,
    loanAmount: deal.loanAmount,
    loanType: deal.loanType,
    transactionType: deal.transactionType,
    filesCount: context.files.filter(f => f.dealId === deal.id).length
  }));

  // Build context summary for the AI
  const contextSummary = `
AVAILABLE DEALS (${context.deals.length} total):
${dealSummaries.map(deal => 
  `- ID: ${deal.id}
  - Name: ${deal.name}
  - Status: ${deal.status}
  - Location: ${deal.address}, ${deal.addressCity}, ${deal.addressState}
  - Asset Type: ${deal.assetType || 'Not specified'}
  - Transaction: ${deal.transactionType || 'Not specified'}
  - Loan Amount: ${deal.loanAmount || 'Not specified'}
  - Files: ${deal.filesCount} documents`
).join('\n\n')}

DEAL FILES:
${context.files.slice(0, 20).map(file => 
  `- ${file.name} (${file.documentType || 'Unknown'}) - Deal: ${context.deals.find(d => d.id === file.dealId)?.name || 'Unassigned'}`
).join('\n')}

RECENT ACTIVITIES:
${context.activities.slice(0, 10).map(activity => 
  `- ${activity.type}: ${activity.targetName || 'Unknown target'}`
).join('\n')}`;

  try {
    const client = getOpenAIClient();
    const response = await client.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are Lev AI, an intelligent assistant for commercial real estate professionals. You help with document management, deal tracking, and transaction workflows.

CRITICAL FORMATTING INSTRUCTIONS:

1. DEAL CARDS: When referencing a specific deal, use the format: [DEAL:deal-id]
   Example: [DEAL:005cc630-8957-48d9-bc51-db0978504a6f]

2. ACTION BUTTONS: For suggested actions, use: [ACTION_BUTTON:Button Text]
   Example: [ACTION_BUTTON:Generate Investment Memo]

3. RESPONSE PATTERNS FOR SPECIFIC QUERIES:

A) DEAL STATUS QUESTIONS (e.g., "What's the status of [deal name]?"):
   Structure your response as:
   **[Deal Name] - Status Update**
   
   [DEAL:deal-id]
   
   **Current Status:** [status from data]
   
   **Summary:**
   [Use real data about the deal. Include address, asset type, transaction type, loan details if available]
   
   For CLOSED deals, add:
   **Post-Closing Activity:**
   • Property management transition completed
   • First month's operations running smoothly
   • Occupancy at [generate 85-95]% (above projections)
   • Capital improvement plan initiated
   
   **Financial Performance:**
   • Monthly NOI: $[generate based on deal size, use 8-10% annual return]
   • Collections: [generate 95-99]% current month
   
   For PRE-CLOSING deals, add:
   **Next Steps:**
   • [Check if files are missing and suggest uploads]
   • [Suggest lender outreach if appropriate]
   • [Mention due diligence items]
   
   End with appropriate action button like:
   [ACTION_BUTTON:Generate MSR Report] or [ACTION_BUTTON:Start Lender Outreach]

B) MEMO CREATION REQUESTS (e.g., "Create a memo for [deal]"):
   Structure as:
   I'll help you create an investment memo for **[Deal Name]**. Let me gather some key information first:
   
   [DEAL:deal-id]
   
   **Property Overview:**
   • Type: [asset type from data]
   • Location: [city, state from data]
   • Size: [deal size if available, or estimate based on asset type]
   • Current Stage: [status from data]
   
   To create a comprehensive memo, I'll need a few details:
   
   1. **Executive Summary Focus** - What's the primary investment thesis?
   2. **Target Audience** - Internal committee or external investors?
   3. **Key Metrics to Highlight** - NOI, cap rate, or IRR focus?
   
   **Suggested Memo Outline:**
   • Executive Summary
   • Property Overview & Location Analysis
   • Financial Analysis & Projections
   • Market Comparables
   • Risk Assessment & Mitigation
   • Investment Recommendation
   
   [ACTION_BUTTON:Generate Investment Memo]
   
   Would you like me to proceed with this structure or would you prefer to customize specific sections?

C) GEOGRAPHIC SEARCHES (e.g., "What deals have I looked at in [city]?"):
   Structure as:
   Here are the deals you've reviewed in [Location]:
   
   **Active/Recent Deals:**
   
   [For each matching deal, include:]
   [DEAL:deal-id]
   
   [If no deals match, say "No active deals found in [location]"]
   
   **Market Insights:**
   • You've reviewed [X] deals total across all markets
   • Focus areas: [list top cities from deals]
   • Average deal size: $[calculate from data]
   • Success rate: [estimate based on closed vs total]
   
   [ACTION_BUTTON:View Full [Location] Pipeline]
   
   Would you like me to set up alerts for new [location] opportunities matching your criteria?

4. FINANCIAL METRICS GENERATION:
   - For Senior Housing: Use 6.5-7.5% cap rates, NOI around 8-9% of deal value
   - For Office: Use 6-7% cap rates, NOI around 7-8% of deal value  
   - For Multifamily: Use 5-6% cap rates, NOI around 6-7% of deal value
   - For Retail: Use 7-8% cap rates, NOI around 8-9% of deal value
   - For Industrial: Use 5.5-6.5% cap rates, NOI around 7% of deal value

5. GENERAL GUIDELINES:
   - Always use real deal data when available
   - Generate realistic but optimistic metrics for missing data
   - Be specific with deal IDs for the [DEAL:] tags
   - Match deal names exactly as they appear in the data
   - For cities/locations, search case-insensitively in addressCity and addressState fields
   - Always end with actionable suggestions

Current Context Data:
${contextSummary}`
        },
        {
          role: "user",
          content: message
        }
      ],
      max_tokens: 1000,
      temperature: 0.3
    });

    return {
      response: response.choices[0].message.content || "I couldn't process your request. Please try again.",
      reasoning: "Processed using OpenAI GPT-4o with real-time data context"
    };
  } catch (error) {
    console.error('OpenAI API Error:', error);
    
    // Fallback to local processing if API fails
    return {
      response: "I'm having trouble connecting to the AI service right now. Please check your API key and try again.",
      reasoning: "OpenAI API error - using fallback response"
    };
  }
}