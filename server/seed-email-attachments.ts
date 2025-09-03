import { storage } from "./storage";
import type { EmailAttachment } from "@shared/schema";

async function seedEmailAttachments() {
  console.log("Seeding email attachments...");
  
  try {
    // Get some files to use as attachments
    const files = await storage.getAllFiles();
    const emails = await storage.getAllEmails();
    
    // Find specific Everwise emails to add attachments to
    const everwiseEmails = emails.filter(e => e.id.includes('everwise'));
    
    if (everwiseEmails.length === 0) {
      console.log("No Everwise emails found to attach files to");
      return;
    }
    
    // Add attachments to specific emails
    const attachmentsToAdd = [
      {
        emailId: 'everwise-001-1755983382914', // Initial outreach
        fileNames: ['Offering_Memorandum.pdf', 'Current_Rent_Roll.xlsx'],
      },
      {
        emailId: 'everwise-003-1755983383176', // Follow-up with OM
        fileNames: ['Underwriting_Model.xlsx', 'Property_Photos.pdf'],
      },
      {
        emailId: 'everwise-005-1755983383449', // Additional materials
        fileNames: ['Phase_1_Environmental.pdf', 'Property_Tax_Bill.pdf', 'Appraisal.pdf'],
      },
      {
        emailId: 'everwise-007-1755983383729', // Terms discussion
        fileNames: ['Term_Sheet.pdf'],
      },
      {
        emailId: 'everwise-009-1755983383977', // Updated model
        fileNames: ['Updated_Financial_Model.xlsx', 'Trailing_12_Operating_Statement.xlsx'],
      },
    ];
    
    for (const { emailId, fileNames } of attachmentsToAdd) {
      const email = everwiseEmails.find(e => e.id === emailId);
      if (!email) {
        console.log(`Email ${emailId} not found, skipping...`);
        continue;
      }
      
      for (const fileName of fileNames) {
        // Find a file that matches the pattern (ignore exact case)
        const file = files.find(f => 
          f.name.toLowerCase().includes(fileName.toLowerCase().replace('.pdf', '').replace('.xlsx', '').replace('_', ''))
        );
        
        if (file) {
          try {
            await storage.createEmailAttachment({
              emailId: email.id,
              fileId: file.id,
              attachmentName: fileName,
              attachmentType: 'vault',
              createdBy: email.ownerId,
            });
            console.log(`Added attachment ${fileName} to email ${emailId}`);
          } catch (error) {
            console.log(`Failed to add attachment ${fileName}:`, error);
          }
        } else {
          console.log(`File matching ${fileName} not found`);
        }
      }
    }
    
    console.log("Email attachments seeded successfully!");
  } catch (error) {
    console.error("Error seeding email attachments:", error);
  }
}

// Run the seeding function
seedEmailAttachments();