// Comprehensive email seeding script for Nutex deal
import { db } from "./db";
import { emails, emailReferences, files, fileDeals, placements } from "@shared/schema";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";

const DAVE_USER_ID = "f16aed57-3e58-4788-a1e4-3358eb01845e";
const NUTEX_DEAL_ID = "14981";

interface EmailThread {
  placementId: string;
  lenderId: string;
  lenderName: string;
  contactEmail: string;
  contactName: string;
  status: string;
  emails: any[];
}

async function createEmailThread(thread: EmailThread) {
  const threadId = randomUUID();
  const createdEmails = [];
  
  for (const emailData of thread.emails) {
    const email = await db.insert(emails).values({
      ...emailData,
      threadId,
      ownerId: DAVE_USER_ID,
    }).returning();
    
    createdEmails.push(email[0]);
    
    // Create references to placement and lender
    await db.insert(emailReferences).values([
      {
        emailId: email[0].id,
        entityType: "placement",
        entityId: thread.placementId,
        createdBy: DAVE_USER_ID
      },
      {
        emailId: email[0].id,
        entityType: "lender",
        entityId: thread.lenderId,
        createdBy: DAVE_USER_ID
      },
      {
        emailId: email[0].id,
        entityType: "deal",
        entityId: NUTEX_DEAL_ID,
        createdBy: DAVE_USER_ID
      }
    ]);
  }
  
  return createdEmails;
}

async function seedNutexEmails() {
  console.log("Starting Nutex email seed...");
  
  try {
    // Get all Nutex placements
    const nutexPlacements = await db.select().from(placements).where(eq(placements.dealId, NUTEX_DEAL_ID));
    console.log(`Found ${nutexPlacements.length} placements for Nutex deal`);
    
    // Create launch email for all placements first
    const launchDate = new Date("2025-08-20T10:00:00");
    const launchThreadId = randomUUID();
    
    for (const placement of nutexPlacements) {
      // Initial launch email
      const launchEmail = await db.insert(emails).values({
        sender: "dave@levfinance.com",
        senderName: "Dave Martinez",
        recipients: [`contact${placement.lenderId}@lender.com`],
        subject: "Nutex Petroleum - $28.5M Bridge Loan Opportunity",
        body: `Dear Lender Team,

I hope this email finds you well. I'm reaching out regarding an exciting bridge loan opportunity for one of our valued clients, Nutex Petroleum.

**Deal Highlights:**
- Property: 12-pump gas station portfolio in Texas
- Loan Amount: $28.5M
- Term: 24 months
- LTV: 65%
- Location: Premium locations across Dallas-Fort Worth

Nutex Petroleum is a well-established operator with 15+ years in the market. They're seeking bridge financing to acquire and renovate this portfolio, with a clear exit strategy through permanent CMBS financing.

Please find the full offering memorandum and financials in our secure vault. You can access all deal documents here: [Vault Link]

I'd appreciate if you could review and let me know your initial thoughts. Happy to schedule a call to discuss further.

Best regards,
Dave Martinez
Senior Vice President
Lev Finance`,
        threadId: launchThreadId,
        receivedAt: launchDate,
        isRead: true,
        importance: "high",
        ownerId: DAVE_USER_ID
      }).returning();
      
      // Create references
      await db.insert(emailReferences).values([
        {
          emailId: launchEmail[0].id,
          entityType: "placement",
          entityId: placement.id,
          createdBy: DAVE_USER_ID
        },
        {
          emailId: launchEmail[0].id,
          entityType: "lender",
          entityId: placement.lenderId,
          createdBy: DAVE_USER_ID
        },
        {
          emailId: launchEmail[0].id,
          entityType: "deal",
          entityId: NUTEX_DEAL_ID,
          createdBy: DAVE_USER_ID
        }
      ]);
    }
    
    // Now create specific response threads based on placement status
    // Sample responses for different lenders based on their current status
    
    // Lender 2197 - Reviewing with positive response
    const lender2197Placement = nutexPlacements.find(p => p.lenderId === "2197");
    if (lender2197Placement) {
      const thread2197: EmailThread = {
        placementId: lender2197Placement.id,
        lenderId: "2197",
        lenderName: "Park National Bank",
        contactEmail: "jordan.thompson@parknational.com",
        contactName: "Jordan Thompson",
        status: "lender_reviewing",
        emails: [
          {
            sender: "jordan.thompson@parknational.com",
            senderName: "Jordan Thompson",
            recipients: ["dave@levfinance.com"],
            subject: "RE: Nutex Petroleum - $28.5M Bridge Loan Opportunity",
            body: `Hi Dave,

Thanks for sending this over. The Nutex deal looks interesting and fits our Texas market focus.

I've shared with our credit committee for initial review. A few quick questions:
1. What's the current NOI on the portfolio?
2. Do you have environmental reports (Phase I) for all locations?
3. What's the sponsorship structure - any recap involved?

Also, we'd need to see 3 years of historical financials if available.

Best,
Jordan Thompson
VP, Commercial Real Estate
Park National Bank`,
            receivedAt: new Date("2025-08-20T14:30:00"),
            isRead: true,
            importance: "normal",
            hasAttachments: false
          },
          {
            sender: "dave@levfinance.com",
            senderName: "Dave Martinez",
            recipients: ["jordan.thompson@parknational.com"],
            subject: "RE: Nutex Petroleum - $28.5M Bridge Loan Opportunity",
            body: `Jordan,

Great to hear there's interest! Let me address your questions:

1. Current portfolio NOI is $2.4M with significant upside post-renovation
2. Yes, clean Phase I reports for all 12 locations are in the vault
3. No recap - this is a straight acquisition with 35% sponsor equity

I've just uploaded the 3-year historicals to the vault. You should see them in the "Financial Statements" folder.

Let me know if you need anything else for the committee.

Thanks,
Dave`,
            receivedAt: new Date("2025-08-20T16:45:00"),
            isRead: true,
            importance: "normal",
            hasAttachments: false
          },
          {
            sender: "jordan.thompson@parknational.com",
            senderName: "Jordan Thompson",
            recipients: ["dave@levfinance.com"],
            subject: "RE: Nutex Petroleum - $28.5M Bridge Loan Opportunity",
            body: `Dave,

Committee gave us the green light to proceed. We're interested at the following terms:
- Loan Amount: $28.5M
- Rate: SOFR + 425 bps
- Term: 24 months with one 6-month extension
- Origination: 1.5 points

I'll have our team prepare a formal term sheet. Should have it to you by Thursday.

Jordan`,
            receivedAt: new Date("2025-08-21T11:00:00"),
            isRead: true,
            importance: "high",
            hasAttachments: false
          }
        ]
      };
      
      await createEmailThread(thread2197);
    }
    
    // Lender 103 - Passed after review
    const lender103Placement = nutexPlacements.find(p => p.lenderId === "103");
    if (lender103Placement) {
      const thread103: EmailThread = {
        placementId: lender103Placement.id,
        lenderId: "103",
        lenderName: "SouthState Bank",
        contactEmail: "michael.chen@southstate.com",
        contactName: "Michael Chen",
        status: "lender_passed",
        emails: [
          {
            sender: "michael.chen@southstate.com",
            senderName: "Michael Chen",
            recipients: ["dave@levfinance.com"],
            subject: "RE: Nutex Petroleum - $28.5M Bridge Loan Opportunity",
            body: `Dave,

Thank you for thinking of SouthState for this opportunity.

After reviewing with our team, we're going to pass on this one. Gas stations are outside our current lending focus, and the bridge structure doesn't align with our portfolio strategy.

Please keep us in mind for multifamily or office deals in the Southeast.

Best regards,
Michael Chen
SouthState Bank`,
            receivedAt: new Date("2025-08-20T15:00:00"),
            isRead: true,
            importance: "normal",
            hasAttachments: false
          }
        ]
      };
      
      await createEmailThread(thread103);
    }
    
    // Lender 2198 - In active negotiation
    const lender2198Placement = nutexPlacements.find(p => p.lenderId === "2198");
    if (lender2198Placement) {
      const thread2198: EmailThread = {
        placementId: lender2198Placement.id,
        lenderId: "2198",
        lenderName: "Genisys Credit Union", 
        contactEmail: "sarah.williams@genisyscu.com",
        contactName: "Sarah Williams",
        status: "willing_to_negotiate",
        emails: [
          {
            sender: "sarah.williams@genisyscu.com",
            senderName: "Sarah Williams",
            recipients: ["dave@levfinance.com"],
            subject: "RE: Nutex Petroleum - $28.5M Bridge Loan Opportunity",
            body: `Hi Dave,

We've reviewed the Nutex opportunity. While interested, we have some concerns about the 65% LTV given the specialty nature of gas stations.

Would the sponsor consider:
- Reducing loan to $25M (57% LTV)
- OR providing additional collateral
- OR bringing in a mezzanine piece behind us at $20M senior

Let me know if any of these structures could work.

Sarah Williams
Genisys Credit Union`,
            receivedAt: new Date("2025-08-21T09:00:00"),
            isRead: true,
            importance: "normal",
            hasAttachments: false
          },
          {
            sender: "dave@levfinance.com",
            senderName: "Dave Martinez",
            recipients: ["sarah.williams@genisyscu.com"],
            subject: "RE: Nutex Petroleum - $28.5M Bridge Loan Opportunity",
            body: `Sarah,

I spoke with the sponsor about your feedback. They're willing to be flexible.

The preferred route would be the mezz structure. We have another lender interested in providing $8.5M mezz behind your $20M senior position.

This would put you at 47% LTV senior position. Does this work for your committee?

Dave`,
            receivedAt: new Date("2025-08-21T14:30:00"),
            isRead: true,
            importance: "normal",
            hasAttachments: false
          },
          {
            sender: "sarah.williams@genisyscu.com",
            senderName: "Sarah Williams",
            recipients: ["dave@levfinance.com"],
            subject: "RE: Nutex Petroleum - $28.5M Bridge Loan Opportunity",
            body: `Dave,

The 47% senior position works for us. We'll proceed with the $20M senior loan.

Our terms:
- $20M senior loan
- SOFR + 350 bps
- 18 months + 6 month extension
- 1 point origination

Please confirm and we'll issue the term sheet.

Sarah`,
            receivedAt: new Date("2025-08-21T16:00:00"),
            isRead: true,
            importance: "high",
            hasAttachments: false
          }
        ]
      };
      
      await createEmailThread(thread2198);
    }
    
    // Create a file attached from an email for testing
    const testFile = await db.insert(files).values({
      name: "Nutex_Environmental_Phase1_All_Sites.pdf",
      type: "pdf",
      size: 4500000,
      uploadedBy: DAVE_USER_ID,
      documentTypeId: 24, // Phase I Environmental
      source: "email",
      teamAccess: "shared",
      aiConfidenceScore: "0.95",
      isUnread: false
    }).returning();
    
    // Link file to Nutex deal
    await db.insert(fileDeals).values({
      fileId: testFile[0].id,
      dealId: NUTEX_DEAL_ID,
      addedBy: DAVE_USER_ID,
      addedByAI: true,
      aiReason: "Environmental report for Nutex Petroleum gas station portfolio referenced in email thread",
      aiConfidence: "0.92",
      userAction: "accepted"
    });
    
    console.log("✅ Nutex email seed completed successfully!");
    console.log(`- Created launch emails for ${nutexPlacements.length} placements`);
    console.log("- Created response threads for key lenders");
    console.log("- Added sample email attachment");
    
  } catch (error) {
    console.error("❌ Error seeding Nutex emails:", error);
    throw error;
  }
}

// Run the seed
seedNutexEmails()
  .then(() => {
    console.log("Email seed completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Email seed failed:", error);
    process.exit(1);
  });