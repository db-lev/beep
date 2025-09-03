export interface DemoMessage {
  type: 'thinking' | 'source_search' | 'response';
  content: string;
  sources?: string[];
  duration?: number; // milliseconds for typing animation
}

export interface DemoScenario {
  id: string;
  prompt: string;
  messages: DemoMessage[];
}

export const demoScenarios: DemoScenario[] = [
  // 1. Create a Memo for deal
  {
    id: 'create-memo',
    prompt: "Create a memo for the Danforth Street deal",
    messages: [
      {
        type: 'thinking',
        content: "Looking up 19 Danforth Street deal information...",
        duration: 1000
      },
      {
        type: 'source_search',
        content: "Gathering deal documents and financial data...",
        sources: ["Deal Database", "Financial Models", "Property Documents"],
        duration: 1500
      },
      {
        type: 'thinking',
        content: "Analyzing property details and structuring memo outline...",
        duration: 800
      },
      {
        type: 'response',
        content: `I'll help you create an investment memo for **19 Danforth Street**. Let me gather some key information first:

[DEAL:005cc630-8957-48d9-bc51-db0978504a6f]

**Property Overview:**
• Type: Adult Day Care Center
• Location: Brooklyn, NY
• Size: 15,000 SF
• Current Stage: Closing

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

Would you like me to proceed with this structure or would you prefer to customize specific sections?`
      }
    ]
  },
  
  // 2. Find lenders for industrial in Dallas
  {
    id: 'lender-search',
    prompt: "What lenders do I know doing industrial in Dallas?",
    messages: [
      {
        type: 'thinking',
        content: "Searching your lender database for industrial expertise...",
        duration: 1200
      },
      {
        type: 'source_search',
        content: "Analyzing recent Dallas transactions and lender activity...",
        sources: ["Lender Database", "Recent Transactions", "Market Intel", "Your Network"],
        duration: 2000
      },
      {
        type: 'thinking',
        content: "Cross-referencing with your contact history...",
        duration: 800
      },
      {
        type: 'response',
        content: `Based on your network and recent market activity, here are lenders actively financing industrial properties in Dallas:

**Your Direct Relationships:**

[LENDER:liberty-bankers]
**Liberty Bankers Life**
• Focus: Industrial & Logistics
• Dallas Volume: $450M (2024)
• Your Contact: Sarah Chen (Primary)
• Recent Deal: 200K SF warehouse in Irving
• Typical Loan Size: $10M - $50M

[LENDER:deutsche-bank]
**Deutsche Bank**
• Focus: Large Industrial Portfolios
• Dallas Activity: Very Active
• Your Contact: Marcus Weber (Analyst)
• Sweet Spot: $25M+ deals
• LTV: Up to 75%

[LENDER:goldman-sachs]
**Goldman Sachs**
• Focus: Institutional Industrial
• Recent Dallas Deal: 500K SF distribution center
• Your Contact: Jennifer Park (Decision Maker)
• Minimum Size: $50M

**Market Intel:**
• Industrial vacancy in Dallas: 4.2% (tight market)
• Average cap rates: 5.5% - 6.5%
• Rent growth YoY: +8.3%

[ACTION_BUTTON:Schedule Lender Meetings]

Would you like me to prepare outreach emails to any of these lenders?`
      }
    ]
  },
  
  // 3. Deal status check
  {
    id: 'deal-status',
    prompt: "What's the status of the Midland County deal?",
    messages: [
      {
        type: 'thinking',
        content: "Retrieving Midland County RV & MHP deal information...",
        duration: 1000
      },
      {
        type: 'source_search',
        content: "Checking recent activities and lender communications...",
        sources: ["Deal Pipeline", "Activity Log", "Email Communications"],
        duration: 1500
      },
      {
        type: 'response',
        content: `**Midland County RV & MHP - Status Update**

[DEAL:e8f9a234-5678-4abc-def0-123456789012]

**Current Status:** Recently closed - Post-closing items in progress

**Summary:**
The Midland County RV & Mobile Home Park deal successfully closed last month. This 45-acre property with 150 RV spaces and 75 mobile home lots secured $12.5M in acquisition financing through RGA Reinsurance.

**Post-Closing Activity:**
• Property management transition completed
• First month's operations running smoothly
• Occupancy at 87% (above projections)
• Capital improvement plan initiated

**Financial Performance:**
• Monthly NOI: $142,000 (on target)
• Collections: 98% current month

[ACTION_BUTTON:Generate MSR Report]

Great execution on this deal! The property is performing ahead of underwriting.`
      }
    ]
  },
  
  // 4. Seattle deals search
  {
    id: 'seattle-deals',
    prompt: "What deals have I looked at in Seattle?",
    messages: [
      {
        type: 'thinking',
        content: "Searching your deal history for Seattle properties...",
        duration: 1200
      },
      {
        type: 'source_search',
        content: "Scanning pipeline, archived deals, and email communications...",
        sources: ["Deal Pipeline", "Archived Deals", "Email History", "Market Reports"],
        duration: 1800
      },
      {
        type: 'response',
        content: `Here are the Seattle deals you've reviewed:

**Active/Recent Deals:**

[DEAL:seattle-waterfront]
**Pike Place Waterfront**
• Type: Mixed-Use Development
• Size: 85,000 SF
• Status: Under Review
• Asking: $42M
• Your Notes: "Great location, concerns about parking"

[DEAL:capitol-hill]
**Capitol Hill Apartments**
• Type: Multifamily (124 units)
• Status: Passed (last month)
• Reason: Pricing too aggressive at 4.2% cap

[DEAL:sodo-industrial]
**SODO Industrial Complex**
• Type: Light Industrial
• Size: 220,000 SF
• Status: In Due Diligence
• Potential: Strong - Amazon proximity

**Market Insights:**
• You've reviewed 7 Seattle deals in the last 6 months
• Focus areas: Capitol Hill, SODO, Belltown
• Average deal size: $35M
• Success rate: 2 closed, 3 passed, 2 active

[ACTION_BUTTON:View Full Seattle Pipeline]

Would you like me to set up alerts for new Seattle opportunities matching your criteria?`
      }
    ]
  },
  
  // 5. JP Morgan contact lookup
  {
    id: 'jpmorgan-contact',
    prompt: "Who is my guy at JP Morgan?",
    messages: [
      {
        type: 'thinking',
        content: "Searching your contacts at JP Morgan...",
        duration: 800
      },
      {
        type: 'source_search',
        content: "Checking email history and recent interactions...",
        sources: ["Contact Database", "Email Communications", "Meeting History"],
        duration: 1200
      },
      {
        type: 'response',
        content: `Your primary contact at JP Morgan is:

[CONTACT:jpmorgan-primary]
**Michael Harrison**
• Title: Managing Director, Real Estate Finance
• Division: Commercial Real Estate Banking
• Phone: (212) 555-0147
• Email: michael.harrison@jpmorgan.com
• Relationship: 5+ years

**Recent Interactions:**
• Last meeting: 2 weeks ago (Midtown lunch)
• Discussed: Bridge lending opportunities
• Follow-up: Promised term sheet for Brooklyn retail

**Also in your network:**

[CONTACT:jpmorgan-secondary]
**Sarah Kim**
• Title: Vice President, CRE Underwriting
• Works under Michael
• Direct line for quick questions
• Very responsive on deals under $25M

**Relationship Notes:**
• Michael prefers calls over email
• Best availability: Tuesday/Thursday mornings
• Sweet spot: $15M-$75M deals
• Recently closed 3 deals together

[ACTION_BUTTON:Schedule Call with Michael]

Need me to draft an email to Michael about any specific opportunity?`
      }
    ]
  },
  {
    id: 'document-search',
    prompt: "Show me all appraisal documents from this week",
    messages: [
      {
        type: 'thinking',
        content: "Searching document database for recent appraisal uploads...",
        duration: 1000
      },
      {
        type: 'source_search',
        content: "Scanning all deal folders for appraisal documents...",
        sources: ["Document Database", "Email Imports", "Deal Files"],
        duration: 1500
      },
      {
        type: 'thinking',
        content: "Analyzing upload timestamps and document metadata...",
        duration: 800
      },
      {
        type: 'response',
        content: `**Recent Appraisal Documents (This Week)**

Found **3 appraisal documents** uploaded in the last 7 days:

[FILE:appraisal-1]
**Value:** $45.2M (As-is), $48.7M (Stabilized)  
**Appraiser:** Cushman & Wakefield

[FILE:appraisal-2]
**Value:** $22.1M  
**Appraiser:** CBRE Valuation

[FILE:appraisal-3]
**Value:** $18.3M (pending final review)  
**Appraiser:** JLL Valuation

**Key Insights:**
• Average value uplift: 8.2% above asking
• All appraisals support current loan requests
• Riverside showing strongest performance metrics

Would you like me to summarize any specific appraisal or compare values across deals?`
      }
    ]
  },
  {
    id: 'lender-matching',
    prompt: "Which lenders should I contact for the Midland County RV deal?",
    messages: [
      {
        type: 'thinking',
        content: "Analyzing Midland County RV deal parameters...",
        duration: 900
      },
      {
        type: 'source_search',
        content: "Searching lender database for mobile home park specialists...",
        sources: ["Lender Database", "Historical MHP Transactions", "Rate Comparison"],
        duration: 1800
      },
      {
        type: 'thinking',
        content: "Evaluating lender appetite and recent MHP deal activity...",
        duration: 1000
      },
      {
        type: 'source_search',
        content: "Cross-referencing with current market conditions and lender contacts...",
        sources: ["Market Intelligence", "Lender Contacts", "Recent Transactions"],
        duration: 1200
      },
      {
        type: 'response',
        content: `**Recommended Lenders for Midland County RV & MHP**

[DEAL:e8f9a234-5678-4abc-def0-123456789012]

**Deal Profile:** $15M Mobile Home Park, Texas  

**Top 3 Lender Matches:**

[LENDER:lender-2]
🥇 **Deutsche Bank** (96% match)  
• **Specialty:** Mobile home parks & specialty assets  
• **Sweet spot:** $10M-$50M  
• **Recent activity:** 3 similar deals this quarter  
• **Contact:** Lisa Wagner (VP, Specialty Finance)  
• **Why:** Strong MHP lending appetite, competitive rates  

[LENDER:lender-1]
🥈 **Liberty Bankers Life** (92% match)  
• **Specialty:** Stabilized income properties  
• **Sweet spot:** $5M-$30M  
• **Recent activity:** Active in Texas markets  
• **Contact:** Sarah Johnson (Senior Director)  
• **Why:** Existing relationship, fast turnaround  

[LENDER:lender-5]
🥉 **RGA Reinsurance Co** (88% match)  
• **Specialty:** Alternative asset classes  
• **Sweet spot:** $15M+  
• **Recent activity:** Expanding MHP portfolio  
• **Contact:** David Kim (Principal)  
• **Why:** Premium pricing for quality assets  

**Suggested Outreach Strategy:**
1. Lead with Deutsche Bank (highest match)
2. Prepare 1-page deal summary highlighting 94% occupancy
3. Emphasize stable rental income and park improvements

Would you like me to draft personalized outreach emails?`
      }
    ]
  },
  {
    id: 'cap-rate-analysis',
    prompt: "Compare cap rates across my office deals",
    messages: [
      {
        type: 'thinking',
        content: "Retrieving office deal portfolio data...",
        duration: 1000
      },
      {
        type: 'source_search',
        content: "Analyzing financial performance across office properties...",
        sources: ["Deal Database", "Financial Reports", "Market Comparables"],
        duration: 1500
      },
      {
        type: 'thinking',
        content: "Calculating cap rates and performing comparative analysis...",
        duration: 1200
      },
      {
        type: 'source_search',
        content: "Incorporating market data for benchmarking analysis...",
        sources: ["Market Research", "Industry Reports", "Comparable Transactions"],
        duration: 1000
      },
      {
        type: 'response',
        content: `**Office Deal Cap Rate Analysis**

**Portfolio Overview:** 2 active office deals

📊 **Cap Rate Comparison**

**East End Offices** (Houston, TX)  
• **Cap Rate:** 6.8%  
• **Size:** $22.5M  
• **Market:** Houston CBD  
• **Occupancy:** 87%  
• **Lease term:** 4.2 years avg  

**Middlepoint Business Park** (Dallas, TX)  
• **Cap Rate:** 7.2%  
• **Size:** $17.5M  
• **Market:** Dallas Suburb  
• **Occupancy:** 92%  
• **Lease term:** 5.8 years avg  

**Market Insights:**
• Your portfolio avg: **7.0%** vs Market avg: **6.5%**  
• **Above market performance** by 50 bps  
• Suburban assets commanding premium to CBD  
• Strong occupancy rates indicate quality assets  

**Key Trends:**
• Dallas suburban showing 40 bps premium over Houston CBD  
• Longer lease terms correlating with higher cap rates  
• Both deals well-positioned for current market  

**Recommendation:** Consider additional suburban office opportunities in Dallas market for yield optimization.`
      }
    ]
  },
  {
    id: 'vault-creation',
    prompt: "Create a vault for the Midland County deal",
    messages: [
      {
        type: 'thinking',
        content: "Accessing Midland County RV & MHP deal information...",
        duration: 800
      },
      {
        type: 'thinking',
        content: "Analyzing deal stage and document requirements...",
        duration: 1000
      },
      {
        type: 'source_search',
        content: "Gathering deal documents and structuring vault contents...",
        sources: ["Deal Files", "Template Library", "Security Policies"],
        duration: 1500
      },
      {
        type: 'response',
        content: `**Vault Created Successfully**

[DEAL:e8f9a234-5678-4abc-def0-123456789012]

✅ **Vault Name:** Midland County RV & MHP - Data Room  
🔒 **Security Level:** Restricted Access  
📁 **Document Count:** 47 files organized  

**Vault Structure:**
\`\`\`
📁 Financial Information
  ├── 📄 Operating Statements (3 years)
  ├── 📄 Rent Roll (Current)
  └── 📄 Capital Improvements Schedule

📁 Property Documentation  
  ├── 📄 Survey & Site Plans
  ├── 📄 Environmental Reports
  └── 📄 Property Condition Report

📁 Legal & Title
  ├── 📄 Title Report
  ├── 📄 Zoning Documentation
  └── 📄 Operating Agreements

📁 Market Analysis
  ├── 📄 Appraisal Report
  └── 📄 Market Comparables
\`\`\`

**Access Permissions:**
• **Full Access:** You, Team Members
• **View Only:** 0 lenders (pending invitations)
• **Restricted:** Financials folder requires separate approval

**Next Steps:**
1. Review document organization
2. Set lender access permissions
3. Generate secure access links

Would you like to invite specific lenders to the vault now?`
      }
    ]
  },
  {
    id: 'tasks-due',
    prompt: "What tasks are due this week for closing?",
    messages: [
      {
        type: 'thinking',
        content: "Retrieving active deal closing schedules...",
        duration: 900
      },
      {
        type: 'source_search',
        content: "Scanning task management system for upcoming deadlines...",
        sources: ["Task Manager", "Deal Pipelines", "Calendar Integration"],
        duration: 1400
      },
      {
        type: 'thinking',
        content: "Prioritizing tasks by urgency and impact...",
        duration: 700
      },
      {
        type: 'response',
        content: `**Closing Tasks Due This Week**

**19 Danforth Street** - Closing Thursday
🔴 **Critical (Due Today)**
• ⏰ Wire instructions confirmation with buyer
• ⏰ Final title review sign-off
• ⏰ Insurance binder delivery

🟡 **High Priority (Due Tomorrow)**
• 📋 Final walkthrough with buyer (2 PM)
• 📋 Closing statement review
• 📋 Power of attorney documents (if needed)

🟢 **Standard (Due by Wednesday)**
• ✓ Utilities transfer coordination
• ✓ Keys and access codes preparation
• ✓ Post-closing file organization

**Midland County RV & MHP** - Pre-closing
🟡 **Due This Week**
• 📄 Environmental report follow-up (Wed)
• 📄 Updated rent roll from seller (Thu)
• 📄 Lender conditions response (Fri)

**Task Summary:**
• **3** critical items need immediate attention
• **6** tasks due within 48 hours
• **4** items can be delegated to team

**Recommended Action:**
Focus on Danforth closing requirements first. I can help draft the wire instruction confirmation email now if needed.`
      }
    ]
  },
  {
    id: 'loi-draft',
    prompt: "Draft an LOI for the Houston office building",
    messages: [
      {
        type: 'thinking',
        content: "Gathering Houston office building deal parameters...",
        duration: 1100
      },
      {
        type: 'source_search',
        content: "Retrieving comparable transactions and market terms...",
        sources: ["Deal Database", "LOI Templates", "Market Comparables"],
        duration: 1600
      },
      {
        type: 'thinking',
        content: "Structuring LOI with optimal terms and conditions...",
        duration: 900
      },
      {
        type: 'response',
        content: `**Letter of Intent - DRAFT**

**East End Offices, Houston TX**

**Purchase Price:** $22,500,000  
**Price per SF:** $187.50  
**Cap Rate:** 6.8%  

**Key Terms:**

**Earnest Money Deposit**
• Initial: $500,000 (upon execution)
• Additional: $750,000 (upon DD expiration)
• Hard at: Due diligence expiration

**Due Diligence Period**
• Duration: 45 days
• Extensions: One 15-day extension for $100,000

**Financing Contingency**
• None - all cash or arranged financing

**Closing Timeline**
• Target: 30 days post-DD
• Outside date: 45 days post-DD

**Key Conditions:**
1. **Estoppel Certificates** from 75% of tenants by rent
2. **Environmental** - Phase I clean, no Phase II required
3. **Title** - Standard exceptions only
4. **Survey** - ALTA survey required

**Seller Deliverables:**
• 3 years operating statements
• Current rent roll
• All leases and amendments
• Service contracts
• Capital improvement history

**Exclusivity:** 7 days from execution

**Next Steps:**
1. Review and adjust business terms
2. Add specific property address
3. Include broker information
4. Send to legal for review

Would you like me to adjust any of these terms or add specific conditions?`
      }
    ]
  },
  {
    id: 'market-sales',
    prompt: "Show me recent multifamily sales in Dallas",
    messages: [
      {
        type: 'thinking',
        content: "Searching multifamily transaction database for Dallas market...",
        duration: 1000
      },
      {
        type: 'source_search',
        content: "Analyzing recent sales comparables and market trends...",
        sources: ["CompStak", "Market Reports", "Broker Networks"],
        duration: 1800
      },
      {
        type: 'thinking',
        content: "Compiling transaction details and pricing metrics...",
        duration: 800
      },
      {
        type: 'response',
        content: `**Recent Multifamily Sales - Dallas Market**

**Last 30 Days - Notable Transactions**

📍 **The Vue at Cedar Springs**
• **Price:** $67.5M  
• **Units:** 298  
• **Price/Unit:** $226,510  
• **Cap Rate:** 5.4%  
• **Buyer:** Greystar  
• **Submarket:** Uptown  

📍 **Park West Apartments**
• **Price:** $43.2M  
• **Units:** 240  
• **Price/Unit:** $180,000  
• **Cap Rate:** 5.8%  
• **Buyer:** Local syndicate  
• **Submarket:** North Dallas  

📍 **Legacy Commons**
• **Price:** $38.7M  
• **Units:** 186  
• **Price/Unit:** $208,065  
• **Cap Rate:** 5.6%  
• **Buyer:** Berkshire Group  
• **Submarket:** Plano  

**Market Trends:**
📈 **Pricing:** $195,000/unit average (↑ 3.2% QoQ)
📊 **Cap Rates:** 5.6% average (compressed 20 bps)
🏗️ **Inventory:** 4,200 units traded last quarter
💰 **Volume:** $820M in transactions YTD

**Key Insights:**
• Class A properties trading at premium (4.8-5.2% caps)
• Value-add opportunities in Class B (5.8-6.2% caps)
• Suburban markets outperforming urban core
• Strong buyer demand from institutional investors

**Your Position:**
Your deals are well-positioned with competitive cap rates compared to these recent trades.`
      }
    ]
  },
  {
    id: 'om-generation',
    prompt: "Generate an OM for Riverside Plaza",
    messages: [
      {
        type: 'thinking',
        content: "Accessing Riverside Plaza property information...",
        duration: 1000
      },
      {
        type: 'source_search',
        content: "Gathering property data, photos, and financial information...",
        sources: ["Property Database", "Marketing Materials", "Financial Records"],
        duration: 2000
      },
      {
        type: 'thinking',
        content: "Analyzing property strengths and market positioning...",
        duration: 1200
      },
      {
        type: 'source_search',
        content: "Incorporating market research and comparable properties...",
        sources: ["Market Research", "Demographic Data", "Competition Analysis"],
        duration: 1500
      },
      {
        type: 'thinking',
        content: "Generating comprehensive offering memorandum...",
        duration: 1500
      },
      {
        type: 'response',
        content: `**Offering Memorandum Generated**

📄 **Riverside Plaza - Investment Opportunity**

✅ **OM Status:** Complete (32 pages)
📊 **Format:** Interactive PDF with financial models

**Document Sections Created:**

**1. Executive Summary**
• Investment highlights
• Property overview  
• Transaction structure
• Key metrics dashboard

**2. Property Overview**
• Location analysis & aerials
• Property photos (24 images)
• Site plan & floor plans
• Unit mix analysis

**3. Market Analysis**
• Dallas MSA overview
• Submarket dynamics
• Demographic analysis
• Competition survey

**4. Financial Analysis**
• 3-year operating history
• Current rent roll
• T-12 operating statement
• 5-year pro forma
• Value-add opportunities

**5. Investment Highlights**
✨ 94% occupancy with below-market rents
✨ $2.3M in recent renovations
✨ Strong demographic trends (3.2% population growth)
✨ Multiple exit strategies

**Key Metrics:**
• **Asking Price:** $31,500,000
• **Cap Rate:** 6.2% (current) / 7.1% (stabilized)
• **Price/Unit:** $157,500
• **IRR Target:** 15.3% (5-year hold)

**Distribution Ready:**
• Email campaign to 450+ investors drafted
• Confidentiality agreement prepared
• Virtual data room configured

Launch marketing campaign now?`
      }
    ]
  },
  {
    id: 'portfolio-summary',
    prompt: "Give me a portfolio summary",
    messages: [
      {
        type: 'thinking',
        content: "Aggregating all active deals and portfolio metrics...",
        duration: 1200
      },
      {
        type: 'source_search',
        content: "Analyzing portfolio performance and risk metrics...",
        sources: ["Portfolio Dashboard", "Deal Pipeline", "Financial Analytics"],
        duration: 1800
      },
      {
        type: 'thinking',
        content: "Calculating portfolio-wide statistics and trends...",
        duration: 1000
      },
      {
        type: 'response',
        content: `**Portfolio Summary - Q1 2025**

**Active Deals:** 8 transactions
**Total Volume:** $186.5M
**Weighted Avg Cap Rate:** 6.4%

**By Stage:**
🟢 **Closing (2):** $43.5M
• 19 Danforth Street - Closing Thursday
• Midland County RV - Closing next week

🔵 **Due Diligence (3):** $78.2M  
• East End Offices - 15 days remaining
• Riverside Plaza - 22 days remaining
• Park West Apartments - Just started

🟡 **Under Contract (2):** $45.3M
• Middlepoint Business - Awaiting PSA
• Cedar Springs Tower - Negotiating terms

⚪ **Lead Stage (1):** $19.5M
• North Dallas Industrial - Initial discussions

**Asset Mix:**
• **Multifamily:** 45% ($83.9M)
• **Office:** 30% ($55.9M)
• **Specialty/MHP:** 15% ($28M)
• **Industrial:** 10% ($18.7M)

**Geographic Distribution:**
• **Texas:** 75% (Dallas 45%, Houston 30%)
• **Southeast:** 15%
• **Southwest:** 10%

**Performance Metrics:**
📈 **YTD Closed:** 12 deals / $142M
💰 **Avg Deal Size:** $23.3M
⏱️ **Avg Close Time:** 47 days
🎯 **Success Rate:** 78%

**Action Items:**
🔴 Focus on Danforth closing (Thursday)
🟡 3 deals need lender selection this week
🟢 Strong pipeline with $65M in leads

Need details on any specific deal?`
      }
    ]
  }
];

// Helper function to get a demo scenario by ID
export function getDemoScenario(id: string): DemoScenario | undefined {
  return demoScenarios.find(scenario => scenario.id === id);
}

// Helper function to get a demo scenario by prompt text
export function getDemoScenarioByPrompt(prompt: string): DemoScenario | undefined {
  return demoScenarios.find(scenario => 
    scenario.prompt.toLowerCase() === prompt.toLowerCase()
  );
}