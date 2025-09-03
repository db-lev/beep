// Seed script to create realistic email data with AI recommendations
import { db } from "./db";
import { emails, files, fileDeals, InsertEmail, InsertFile, InsertFileDeal } from "@shared/schema";
import { sql } from "drizzle-orm";

const DAVE_USER_ID = "f16aed57-3e58-4788-a1e4-3358eb01845e";
const DANFORTH_DEAL_ID = "005cc630-8957-48d9-bc51-db0978504a6f";

async function seedEmails() {
  console.log("Starting email seed with AI recommendations...");
  
  try {
    // Clear existing email-related data
    console.log("Clearing existing email data...");
    await db.delete(emails);
    
    // Email 1: From Michael Chen (Lender) with environmental and rent roll docs
    const email1: InsertEmail = {
      id: "email-001",
      sender: "michael.chen@levfinancial.com",
      recipients: ["dave@company.com"],
      subject: "Re: 19 Danforth Street - Environmental Docs & Current Rent Roll",
      body: `Hi Dave,

As requested, I'm attaching the Phase 1 Environmental report and the current rent roll for 19 Danforth Street.

The environmental report shows no issues - the property received a clean bill of health. The rent roll is current as of this month and shows 95% occupancy.

Let me know if you need anything else for the underwriting.

Best,
Michael Chen
Senior Loan Officer
Lev Financial`,
      receivedAt: new Date("2025-01-14T10:30:00"),
      ownerId: DAVE_USER_ID,
      isRead: false,
      hasAttachments: true,
      attachmentCount: 2
    };
    
    const [createdEmail1] = await db.insert(emails).values(email1).returning();
    
    // Create files from email 1
    const file1: InsertFile = {
      id: "file-env-001",
      name: "Phase_1_Environmental_19_Danforth.pdf",
      type: "pdf",
      size: 2500000,
      uploadedBy: DAVE_USER_ID,
      documentTypeId: 24, // Phase I Environmental
      source: "email",
      emailId: createdEmail1.id,
      teamAccess: "shared",
      aiConfidenceScore: "0.98", // AI was 98% confident this is a Phase I Environmental doc
      isUnread: true
    };
    
    const file2: InsertFile = {
      id: "file-rent-001", 
      name: "Current_Rent_Roll_Jan_2025.xlsx",
      type: "excel",
      size: 180000,
      uploadedBy: DAVE_USER_ID,
      documentTypeId: 9, // Current Rent Roll
      source: "email",
      emailId: createdEmail1.id,
      teamAccess: "shared",
      aiConfidenceScore: "0.95", // AI was 95% confident this is a Current Rent Roll
      isUnread: true
    };
    
    const [createdFile1, createdFile2] = await db.insert(files)
      .values([file1, file2])
      .returning();
    
    // AI recommends both files for Danforth deal (deal-specific confidence)
    const fileDeal1: InsertFileDeal = {
      fileId: createdFile1.id,
      dealId: DANFORTH_DEAL_ID,
      addedBy: DAVE_USER_ID,
      addedByAI: true,
      aiReason: "Document explicitly mentions '19 Danforth Street' in title and contains Phase 1 Environmental assessment requested for this property.",
      aiConfidence: "0.95", // 95% confident this file belongs to THIS deal
      userAction: "pending"
    };
    
    const fileDeal2: InsertFileDeal = {
      fileId: createdFile2.id,
      dealId: DANFORTH_DEAL_ID,
      addedBy: DAVE_USER_ID,
      addedByAI: true,
      aiReason: "Current rent roll for property at deal address. Contains occupancy data (95%) and rental income details crucial for underwriting.",
      aiConfidence: "0.92", // 92% confident this file belongs to THIS deal
      userAction: "pending"
    };
    
    await db.insert(fileDeals).values([fileDeal1, fileDeal2]);
    
    // Email 2: From Sarah Williams (Property Manager) with expense reports
    const email2: InsertEmail = {
      id: "email-002",
      sender: "sarah.williams@danforthproperties.com",
      recipients: ["dave@company.com"],
      subject: "Year to Date Expenses - 19 Danforth",
      body: `Dave,

Attached are the YTD expense reports you requested. I've included both the summary and detailed breakdowns.

Key highlights:
- Operating expenses are down 8% YOY
- Major repairs completed in Q4 2024
- All units now have updated HVAC systems

Sarah Williams
Property Manager
Danforth Properties LLC`,
      receivedAt: new Date("2025-01-14T14:15:00"),
      ownerId: DAVE_USER_ID,
      isRead: true,
      hasAttachments: true,
      attachmentCount: 2
    };
    
    const [createdEmail2] = await db.insert(emails).values(email2).returning();
    
    // Create files from email 2
    const file3: InsertFile = {
      id: "file-exp-001",
      name: "YTD_Expenses_Summary_2025.pdf",
      type: "pdf",
      size: 890000,
      uploadedBy: DAVE_USER_ID,
      documentTypeId: 227, // Business Financials
      source: "email",
      emailId: createdEmail2.id,
      teamAccess: "shared",
      aiConfidenceScore: "0.88",
      isUnread: false
    };
    
    const file4: InsertFile = {
      id: "file-exp-002",
      name: "Detailed_Expense_Report_Q1_2025.xlsx",
      type: "excel",
      size: 450000,
      uploadedBy: DAVE_USER_ID,
      documentTypeId: 227, // Business Financials
      source: "email",
      emailId: createdEmail2.id,
      teamAccess: "shared",
      aiConfidenceScore: "0.90",
      isUnread: false
    };
    
    const [createdFile3, createdFile4] = await db.insert(files)
      .values([file3, file4])
      .returning();
    
    // AI recommends these for Danforth deal
    const fileDeal3: InsertFileDeal = {
      fileId: createdFile3.id,
      dealId: DANFORTH_DEAL_ID,
      addedBy: DAVE_USER_ID,
      addedByAI: true,
      aiReason: "YTD expense summary from property manager at Danforth Properties. Shows 8% reduction in operating expenses relevant to deal valuation.",
      aiConfidence: "0.88",
      userAction: "accepted",
      actionAt: new Date("2025-01-14T14:30:00"),
      actionBy: DAVE_USER_ID
    };
    
    const fileDeal4: InsertFileDeal = {
      fileId: createdFile4.id,
      dealId: DANFORTH_DEAL_ID,
      addedBy: DAVE_USER_ID,
      addedByAI: true,
      aiReason: "Detailed Q1 expense breakdown including HVAC upgrades mentioned by property manager. Critical for CapEx analysis.",
      aiConfidence: "0.90",
      userAction: "pending"
    };
    
    await db.insert(fileDeals).values([fileDeal3, fileDeal4]);
    
    // Email 3: From appraiser with valuation report
    const email3: InsertEmail = {
      id: "email-003",
      sender: "james.porter@cushmanwakefield.com",
      recipients: ["dave@company.com", "team@company.com"],
      subject: "Appraisal Report - 19 Danforth Street",
      body: `Dave,

Please find attached the completed appraisal report for 19 Danforth Street.

Valuation Summary:
- Market Value: $8,750,000
- Cap Rate: 6.25%
- Comparable sales support the valuation

The property is in excellent condition with recent improvements adding significant value.

Best regards,
James Porter, MAI
Cushman & Wakefield`,
      receivedAt: new Date("2025-01-13T16:45:00"),
      ownerId: DAVE_USER_ID,
      isRead: true,
      hasAttachments: true,
      attachmentCount: 1
    };
    
    const [createdEmail3] = await db.insert(emails).values(email3).returning();
    
    // Create appraisal file
    const file5: InsertFile = {
      id: "file-appr-001",
      name: "Appraisal_Report_19_Danforth_Jan_2025.pdf",
      type: "pdf",
      size: 5200000,
      uploadedBy: DAVE_USER_ID,
      documentTypeId: 3, // Appraisal
      source: "email",
      emailId: createdEmail3.id,
      teamAccess: "shared",
      aiConfidenceScore: "0.98",
      isUnread: false
    };
    
    const [createdFile5] = await db.insert(files).values(file5).returning();
    
    // AI strongly recommends this for Danforth deal
    const fileDeal5: InsertFileDeal = {
      fileId: createdFile5.id,
      dealId: DANFORTH_DEAL_ID,
      addedBy: DAVE_USER_ID,
      addedByAI: true,
      aiReason: "Official appraisal report for 19 Danforth Street with $8.75M valuation. Essential document for loan underwriting and deal analysis.",
      aiConfidence: "0.98",
      userAction: "accepted",
      actionAt: new Date("2025-01-13T17:00:00"),
      actionBy: DAVE_USER_ID
    };
    
    await db.insert(fileDeals).values(fileDeal5);
    
    // Email 4: From legal with title report (not related to Danforth)
    const email4: InsertEmail = {
      id: "email-004",
      sender: "linda.ross@titlecompany.com",
      recipients: ["dave@company.com"],
      subject: "Title Report - 450 Madison Avenue",
      body: `Dave,

Title report for 450 Madison Avenue is attached. No liens or encumbrances found.

Linda Ross
Senior Title Officer`,
      receivedAt: new Date("2025-01-14T09:00:00"),
      ownerId: DAVE_USER_ID,
      isRead: false,
      hasAttachments: true,
      attachmentCount: 1
    };
    
    const [createdEmail4] = await db.insert(emails).values(email4).returning();
    
    // Create title file (NOT for Danforth deal)
    const file6: InsertFile = {
      id: "file-title-001",
      name: "Title_Report_450_Madison.pdf",
      type: "pdf",
      size: 1800000,
      uploadedBy: DAVE_USER_ID,
      documentTypeId: 84, // Title
      source: "email",
      emailId: createdEmail4.id,
      teamAccess: "shared",
      aiConfidenceScore: "0.95",
      isUnread: true
    };
    
    await db.insert(files).values(file6);
    // No fileDeal entry - this file is NOT related to Danforth
    
    console.log("✅ Email seed completed successfully!");
    console.log("Created:");
    console.log("- 4 emails");
    console.log("- 6 files (5 related to Danforth, 1 unrelated)");
    console.log("- 5 AI recommendations for Danforth deal");
    console.log("  - 2 accepted");
    console.log("  - 3 pending");
    
  } catch (error) {
    console.error("Error seeding emails:", error);
    throw error;
  }
}

// Run the seed function
seedEmails()
  .then(() => {
    console.log("Email seed completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Email seed failed:", error);
    process.exit(1);
  });

export { seedEmails };