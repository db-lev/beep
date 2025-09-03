import { db } from './db';
import { emails, emailReferences } from '../shared/schema';
import { eq, and } from 'drizzle-orm';

async function seedEverwiseEmails() {
  const placementId = '57340';
  const dealId = '14981';
  const userId = 'f16aed57-3e58-4788-a1e4-3358eb01845e';
  
  // Clear existing emails for this placement
  const existingRefs = await db.select()
    .from(emailReferences)
    .where(and(
      eq(emailReferences.entityType, 'placement'),
      eq(emailReferences.entityId, placementId)
    ));
  
  if (existingRefs.length > 0) {
    const emailIds = existingRefs.map(ref => ref.emailId);
    
    // First delete all references for these emails (not just for this placement)
    for (const emailId of emailIds) {
      await db.delete(emailReferences).where(eq(emailReferences.emailId, emailId));
    }
    
    // Then delete the emails themselves
    for (const emailId of emailIds) {
      await db.delete(emails).where(eq(emails.id, emailId));
    }
  }
  
  console.log('Creating Everwise Credit Union email thread...');
  
  // Thread ID for all related emails
  const threadId = `thread-everwise-${Date.now()}`;
  
  // Email 1: Initial placement launch
  const email1 = await db.insert(emails).values({
    id: `everwise-001-${Date.now()}`,
    sender: 'bkarolitzky@aandar.com',
    senderName: 'Ben Karolitzky',
    recipients: ['rbolivar@everwisecu.com'],
    subject: 'Heim Storage - Cleveland, OH - Self-Storage Acquisition',
    body: `Rafael,

Please see attached the transaction summary and underwriting for Heim Storage which is 296-unit self-storage and 23 outdoor parking space facility located at 11600 Berea Rd, Cleveland, OH 44102.

The Property features a mix of drive up storage unit sizes and 23 outdoor parking spaces across 3.50-acres with approvals for a 10,800 SF expansion. The Property features electronic gated access with 24-hour kiosk service, onsite office, fenced and well-lit premises, and video surveillance. The Sponsors are a Top 25 owner and operator in self-storage in the country with approximately 70 facilities including one approximately 0.5 miles from the subject Property which was acquired in 2019. Since acquisition, NOI at that facility has grown by 55%, with achieved rental rates 10% higher than those at the subject property. Operating both facilities from a single office will allow for shared payroll, marketing, and management resources, further enhancing efficiency and profitability. Excellently located, the Property offers convenient access from Interstate 90 and is minutes from downtown Cleveland.

The Sponsors are Michael Pogoda and Daniel Pogoda of Pogoda Companies and National Storage. Since its inception, the Pogoda family has created a nationally known company that has brokered over 90 self-storage properties representing more than $325 million in sales; managed and/or owned 68 facilities with over 4,275,000 square feet of storage; and built or renovated 18 storage properties. See https://storenational.com/ and https://pogodaco.com/ for more information.

The Sponsors are purchasing the Property for $3,700,000. The Sponsors are seeking a loan amount of $2,775,000 to purchase the Property which is 75% of the purchase price.

Please review and let's discuss.

Thanks,

Ben Karolitzky
Vice President
AANDAR Real Estate Capital
150 Airport Road | Lakewood, NJ 08701
O: (973) 447-1724| C: (732) 644-1630
bkarolitzky@AANDAR.COM
WWW.AANDAR.COM`,
    threadId,
    receivedAt: new Date('2025-08-14T10:28:00'),
    isRead: true,
    importance: 'high',
    ownerId: userId,
    createdAt: new Date(),
    updatedAt: new Date()
  }).returning();
  
  await db.insert(emailReferences).values({
    emailId: email1[0].id,
    entityType: 'placement',
    entityId: placementId,
    createdAt: new Date(),
    createdBy: userId
  });
  
  // Email 2: Ben's follow-up
  const email2 = await db.insert(emails).values({
    id: `everwise-002-${Date.now()}`,
    sender: 'bkarolitzky@aandar.com',
    senderName: 'Ben Karolitzky',
    recipients: ['rbolivar@everwisecu.com'],
    subject: 'Re: Heim Storage - Cleveland, OH - Self-Storage Acquisition',
    body: `Let's win this one together!

Ben Karolitzky
Vice President
AANDAR Real Estate Capital
150 Airport Road | Suite 970 | Lakewood, NJ 08701
T: (973) 447-1724 | M: (732) 644-1630
bkarolitzky@AANDAR.COM
WWW.AANDAR.COM`,
    threadId,
    receivedAt: new Date('2025-08-14T11:34:00'),
    isRead: true,
    importance: 'normal',
    ownerId: userId,
    createdAt: new Date(),
    updatedAt: new Date()
  }).returning();
  
  await db.insert(emailReferences).values({
    emailId: email2[0].id,
    entityType: 'placement',
    entityId: placementId,
    createdAt: new Date(),
    createdBy: userId
  });
  
  // Email 3: Rafael's positive response
  const email3 = await db.insert(emails).values({
    id: `everwise-003-${Date.now()}`,
    sender: 'rbolivar@everwisecu.com',
    senderName: 'Rafael Bolivar',
    recipients: ['bkarolitzky@aandar.com'],
    subject: 'Re: Heim Storage - Cleveland, OH - Self-Storage Acquisition',
    body: `Hi Ben,

This looks great. We love the Pogoda family! I'll get working on this right away.


Rafael Bolivar he/him/his
Commercial Relationship Manager

D: 317-564-3516
M: 765-680-1480

everwisecu.com`,
    threadId,
    receivedAt: new Date('2025-08-14T11:34:30'),
    isRead: true,
    importance: 'normal',
    ownerId: userId,
    createdAt: new Date(),
    updatedAt: new Date()
  }).returning();
  
  await db.insert(emailReferences).values({
    emailId: email3[0].id,
    entityType: 'placement',
    entityId: placementId,
    createdAt: new Date(),
    createdBy: userId
  });
  
  // Email 4: Ben asks about terms
  const email4 = await db.insert(emails).values({
    id: `everwise-004-${Date.now()}`,
    sender: 'bkarolitzky@aandar.com',
    senderName: 'Ben Karolitzky',
    recipients: ['rbolivar@everwisecu.com'],
    subject: 'Re: Heim Storage - Cleveland, OH - Self-Storage Acquisition',
    body: `Rafael - do you think you can send over terms for this deal today?`,
    threadId,
    receivedAt: new Date('2025-08-18T10:51:00'),
    isRead: true,
    importance: 'normal',
    ownerId: userId,
    createdAt: new Date(),
    updatedAt: new Date()
  }).returning();
  
  await db.insert(emailReferences).values({
    emailId: email4[0].id,
    entityType: 'placement',
    entityId: placementId,
    createdAt: new Date(),
    createdBy: userId
  });
  
  // Email 5: Rafael sends soft quote
  const email5 = await db.insert(emails).values({
    id: `everwise-005-${Date.now()}`,
    sender: 'rbolivar@everwisecu.com',
    senderName: 'Rafael Bolivar',
    recipients: ['bkarolitzky@aandar.com'],
    subject: 'Re: Heim Storage - Cleveland, OH - Self-Storage Acquisition',
    body: `Hi Ben,

This still needs to be presented at Credit Committee on Thursday but I can send you a "soft quote" of what we are proposing:


Request # 1:                                            Term loan

Borrower:                                               To be formed entity (Pogoda Group affiliate)

Facility Type:                                          Commercial real estate (self storage)

Purpose:                                                Finance acquisition of a self-storage facility located in Cleveland, OH

Amount n/t/e:                                           Up to $2,775,000 or the lower of 75% LTC or 75% LTV based on stabilized appraisal value.

Terms:                                                  5 Years

Amortization:                                           25 Years (First 24 months Interest Only)`,
    threadId,
    receivedAt: new Date('2025-08-18T10:55:00'),
    isRead: true,
    importance: 'high',
    ownerId: userId,
    createdAt: new Date(),
    updatedAt: new Date()
  }).returning();
  
  await db.insert(emailReferences).values({
    emailId: email5[0].id,
    entityType: 'placement',
    entityId: placementId,
    createdAt: new Date(),
    createdBy: userId
  });
  
  // Email 6: Ben asks about ROA
  const email6 = await db.insert(emails).values({
    id: `everwise-006-${Date.now()}`,
    sender: 'bkarolitzky@aandar.com',
    senderName: 'Ben Karolitzky',
    recipients: ['rbolivar@everwisecu.com'],
    subject: 'Re: Heim Storage - Cleveland, OH - Self-Storage Acquisition',
    body: `Thanks. What is "ROA"?

Ben Karolitzky
Vice President
AANDAR Real Estate Capital
150 Airport Road | Suite 970 | Lakewood, NJ 08701
T: (973) 447-1724 | M: (732) 644-1630
bkarolitzky@AANDAR.COM
WWW.AANDAR.COM`,
    threadId,
    receivedAt: new Date('2025-08-18T10:58:00'),
    isRead: true,
    importance: 'normal',
    ownerId: userId,
    createdAt: new Date(),
    updatedAt: new Date()
  }).returning();
  
  await db.insert(emailReferences).values({
    emailId: email6[0].id,
    entityType: 'placement',
    entityId: placementId,
    createdAt: new Date(),
    createdBy: userId
  });
  
  // Email 7: Rafael explains ROA
  const email7 = await db.insert(emails).values({
    id: `everwise-007-${Date.now()}`,
    sender: 'rbolivar@everwisecu.com',
    senderName: 'Rafael Bolivar',
    recipients: ['bkarolitzky@aandar.com'],
    subject: 'Re: Heim Storage - Cleveland, OH - Self-Storage Acquisition',
    body: `Oops, please erase that if you don't mind. That is our own internal Return on Asset calculation on the loan 😊


Rafael Bolivar he/him/his
Commercial Relationship Manager`,
    threadId,
    receivedAt: new Date('2025-08-18T10:59:00'),
    isRead: true,
    importance: 'normal',
    ownerId: userId,
    createdAt: new Date(),
    updatedAt: new Date()
  }).returning();
  
  await db.insert(emailReferences).values({
    emailId: email7[0].id,
    entityType: 'placement',
    entityId: placementId,
    createdAt: new Date(),
    createdBy: userId
  });
  
  // Email 8: Ben acknowledges
  const email8 = await db.insert(emails).values({
    id: `everwise-008-${Date.now()}`,
    sender: 'bkarolitzky@aandar.com',
    senderName: 'Ben Karolitzky',
    recipients: ['rbolivar@everwisecu.com'],
    subject: 'Re: Heim Storage - Cleveland, OH - Self-Storage Acquisition',
    body: `Sure!

Ben Karolitzky
Vice President
AANDAR Real Estate Capital
150 Airport Road | Suite 970 | Lakewood, NJ 08701
T: (973) 447-1724 | M: (732) 644-1630
bkarolitzky@AANDAR.COM
WWW.AANDAR.COM`,
    threadId,
    receivedAt: new Date('2025-08-18T11:00:00'),
    isRead: true,
    importance: 'normal',
    ownerId: userId,
    createdAt: new Date(),
    updatedAt: new Date()
  }).returning();
  
  await db.insert(emailReferences).values({
    emailId: email8[0].id,
    entityType: 'placement',
    entityId: placementId,
    createdAt: new Date(),
    createdBy: userId
  });
  
  // Email 9: Rafael sends formal term sheet
  const email9 = await db.insert(emails).values({
    id: `everwise-009-${Date.now()}`,
    sender: 'rbolivar@everwisecu.com',
    senderName: 'Rafael Bolivar',
    recipients: ['bkarolitzky@aandar.com'],
    subject: 'Re: Heim Storage - Cleveland, OH - Self-Storage Acquisition',
    body: `Hi Ben,

It is our pleasure to send you a term sheet for the Heim Storage acquisition. Please feel free to reach out with any questions.


Best,`,
    threadId,
    receivedAt: new Date('2025-08-21T16:23:00'),
    isRead: true,
    importance: 'high',
    ownerId: userId,
    createdAt: new Date(),
    updatedAt: new Date()
  }).returning();
  
  await db.insert(emailReferences).values({
    emailId: email9[0].id,
    entityType: 'placement',
    entityId: placementId,
    createdAt: new Date(),
    createdBy: userId
  });
  
  // Email 10: Ben asks about Yield Maintenance
  const email10 = await db.insert(emails).values({
    id: `everwise-010-${Date.now()}`,
    sender: 'bkarolitzky@aandar.com',
    senderName: 'Ben Karolitzky',
    recipients: ['rbolivar@everwisecu.com'],
    subject: 'Re: Heim Storage - Cleveland, OH - Self-Storage Acquisition',
    body: `Thanks – can you explain this:

    Yield Maintenance
    Fee:         Prepayments made from other sources other than internally generated funds will be
                 subject to a Yield Maintenance Fee on the prepaid principal equal to the level set forth each
                 year as follows:
                                    Year                Penalty
                                    1                   3%
                                    2                   2%
                                    3                   1%
                                    4                   0%
                                    5                   0%
                 
                 There is no Yield Maintenance Fee if the property is sold to an unrelated third party.


Ben Karolitzky
Vice President
AANDAR Real Estate Capital
150 Airport Road | Suite 970 | Lakewood, NJ 08701
T: (973) 447-1724 | M: (732) 644-1630
bkarolitzky@AANDAR.COM
WWW.AANDAR.COM`,
    threadId,
    receivedAt: new Date('2025-08-21T16:34:00'),
    isRead: true,
    importance: 'normal',
    ownerId: userId,
    createdAt: new Date(),
    updatedAt: new Date()
  }).returning();
  
  await db.insert(emailReferences).values({
    emailId: email10[0].id,
    entityType: 'placement',
    entityId: placementId,
    createdAt: new Date(),
    createdBy: userId
  });
  
  // Email 11: Rafael explains Prepayment Penalty
  const email11 = await db.insert(emails).values({
    id: `everwise-011-${Date.now()}`,
    sender: 'rbolivar@everwisecu.com',
    senderName: 'Rafael Bolivar',
    recipients: ['bkarolitzky@aandar.com'],
    subject: 'Re: Heim Storage - Cleveland, OH - Self-Storage Acquisition',
    body: `This is what the management team wants us to call the Prepayment Penalty from now on.


Rafael Bolivar he/him/his
Commercial Relationship Manager

D: 317-564-3516
M: 765-680-1480

everwisecu.com`,
    threadId,
    receivedAt: new Date('2025-08-21T16:51:00'),
    isRead: true,
    importance: 'normal',
    ownerId: userId,
    createdAt: new Date(),
    updatedAt: new Date()
  }).returning();
  
  await db.insert(emailReferences).values({
    emailId: email11[0].id,
    entityType: 'placement',
    entityId: placementId,
    createdAt: new Date(),
    createdBy: userId
  });
  
  // Email 12: Ben asks about standard prepay
  const email12 = await db.insert(emails).values({
    id: `everwise-012-${Date.now()}`,
    sender: 'bkarolitzky@aandar.com',
    senderName: 'Ben Karolitzky',
    recipients: ['rbolivar@everwisecu.com'],
    subject: 'Re: Heim Storage - Cleveland, OH - Self-Storage Acquisition',
    body: `But it's the standard 3-2-1 prepay, correct?

Ben Karolitzky
Vice President
AANDAR Real Estate Capital
150 Airport Road | Suite 970 | Lakewood, NJ 08701
T: (973) 447-1724 | M: (732) 644-1630
bkarolitzky@AANDAR.COM
WWW.AANDAR.COM`,
    threadId,
    receivedAt: new Date('2025-08-21T16:58:00'),
    isRead: true,
    importance: 'normal',
    ownerId: userId,
    createdAt: new Date(),
    updatedAt: new Date()
  }).returning();
  
  await db.insert(emailReferences).values({
    emailId: email12[0].id,
    entityType: 'placement',
    entityId: placementId,
    createdAt: new Date(),
    createdBy: userId
  });
  
  // Email 13: Rafael confirms prepay structure
  const email13 = await db.insert(emails).values({
    id: `everwise-013-${Date.now()}`,
    sender: 'rbolivar@everwisecu.com',
    senderName: 'Rafael Bolivar',
    recipients: ['bkarolitzky@aandar.com'],
    subject: 'Re: Heim Storage - Cleveland, OH - Self-Storage Acquisition',
    body: `Yes, that's right: 3-2-1-0-0


Rafael Bolivar he/him/his
Commercial Relationship Manager

D: 317-564-3516
M: 765-680-1480

everwisecu.com`,
    threadId,
    receivedAt: new Date('2025-08-21T17:00:00'),
    isRead: true,
    importance: 'normal',
    ownerId: userId,
    createdAt: new Date(),
    updatedAt: new Date()
  }).returning();
  
  await db.insert(emailReferences).values({
    emailId: email13[0].id,
    entityType: 'placement',
    entityId: placementId,
    createdAt: new Date(),
    createdBy: userId
  });
  
  console.log('✅ Created 13 emails for Everwise Credit Union thread');
}

seedEverwiseEmails()
  .then(() => {
    console.log('✅ Everwise email thread seeded successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error seeding emails:', error);
    process.exit(1);
  });