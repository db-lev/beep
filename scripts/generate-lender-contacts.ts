import { db } from '../server/db';
import { lenderContacts, lenders } from '../shared/schema';
import { sql } from 'drizzle-orm';

const firstNames = [
  'James', 'Mary', 'Robert', 'Patricia', 'John', 'Jennifer', 'Michael', 'Linda',
  'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica',
  'Thomas', 'Sarah', 'Charles', 'Karen', 'Christopher', 'Nancy', 'Daniel', 'Lisa',
  'Matthew', 'Betty', 'Anthony', 'Margaret', 'Mark', 'Sandra', 'Donald', 'Ashley',
  'Steven', 'Kimberly', 'Kenneth', 'Emily', 'Andrew', 'Donna', 'Joshua', 'Michelle',
  'Kevin', 'Dorothy', 'Brian', 'Carol', 'George', 'Amanda', 'Edward', 'Melissa',
  'Ronald', 'Deborah', 'Timothy', 'Stephanie', 'Jason', 'Rebecca', 'Jeffrey', 'Laura'
];

const lastNames = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas',
  'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White',
  'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young',
  'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
  'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell'
];

const titles = [
  'Managing Director', 'Vice President', 'Senior Associate', 'Associate', 'Analyst',
  'Director', 'Partner', 'Principal', 'Senior Vice President', 'Executive Director',
  'Portfolio Manager', 'Investment Officer', 'Credit Analyst', 'Underwriter',
  'Relationship Manager', 'Business Development', 'Originations', 'Asset Manager'
];

const cities = [
  'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia',
  'San Antonio', 'San Diego', 'Dallas', 'San Jose', 'Austin', 'Jacksonville',
  'San Francisco', 'Indianapolis', 'Columbus', 'Fort Worth', 'Charlotte', 'Seattle',
  'Denver', 'Boston', 'El Paso', 'Nashville', 'Detroit', 'Oklahoma City',
  'Portland', 'Las Vegas', 'Memphis', 'Louisville', 'Baltimore', 'Milwaukee',
  'Albuquerque', 'Tucson', 'Fresno', 'Mesa', 'Sacramento', 'Atlanta', 'Kansas City',
  'Colorado Springs', 'Omaha', 'Raleigh', 'Miami', 'Cleveland', 'Tulsa', 'Oakland'
];

const states = [
  'NY', 'CA', 'TX', 'FL', 'IL', 'PA', 'OH', 'GA', 'NC', 'MI',
  'NJ', 'VA', 'WA', 'AZ', 'MA', 'TN', 'IN', 'MO', 'MD', 'WI',
  'CO', 'MN', 'SC', 'AL', 'LA', 'KY', 'OR', 'OK', 'CT', 'UT'
];

function getRandomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateEmail(firstName: string, lastName: string, lenderName: string): string {
  const domain = lenderName.toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, '')
    .substring(0, 20) + '.com';
  
  const formats = [
    `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${domain}`,
    `${firstName.charAt(0).toLowerCase()}${lastName.toLowerCase()}@${domain}`,
    `${firstName.toLowerCase()}${lastName.charAt(0).toLowerCase()}@${domain}`,
    `${firstName.toLowerCase()}_${lastName.toLowerCase()}@${domain}`
  ];
  
  return getRandomElement(formats);
}


async function generateLenderContacts() {
  console.log('🚀 Starting lender contacts generation...');
  
  try {
    // Get all lenders
    const allLenders = await db.select().from(lenders);
    console.log(`Found ${allLenders.length} lenders`);
    
    // Get existing contacts to see which lenders already have contacts
    const existingContacts = await db.select().from(lenderContacts);
    const lendersWithContacts = new Map<string, number>();
    
    // Count existing contacts per lender
    for (const contact of existingContacts) {
      const count = lendersWithContacts.get(contact.lenderId) || 0;
      lendersWithContacts.set(contact.lenderId, count + 1);
    }
    
    let totalContactsCreated = 0;
    
    const lendersToAddContacts: Array<{ lender: typeof allLenders[0], existingCount: number }> = [];
    let lendersSkipped = 0;
    
    // Decide which lenders should get contacts (80% of those without enough)
    for (const lender of allLenders) {
      const existingCount = lendersWithContacts.get(lender.id) || 0;
      
      // Skip if already has 2+ contacts
      if (existingCount >= 2) {
        console.log(`⏭️  Skipping ${lender.name} (already has ${existingCount} contacts)`);
        lendersSkipped++;
        continue;
      }
      
      // 80% chance to have additional contacts if they don't have enough
      if (Math.random() < 0.8) {
        lendersToAddContacts.push({ lender, existingCount });
      } else {
        console.log(`⏭️  Skipping ${lender.name} (20% random skip)`);
        lendersSkipped++;
      }
    }
    
    // Now add contacts for selected lenders
    for (const { lender, existingCount } of lendersToAddContacts) {
      const maxNewContacts = 3 - existingCount; // Can have up to 3 total
      const numContacts = Math.min(Math.floor(Math.random() * 3) + 1, maxNewContacts); // 1-3 new contacts, but not exceeding 3 total
      
      for (let i = 0; i < numContacts; i++) {
          const firstName = getRandomElement(firstNames);
          const lastName = getRandomElement(lastNames);
          const city = getRandomElement(cities);
          const state = getRandomElement(states);
          
          // Use raw SQL to insert with UUID generation
          await db.execute(sql`
            INSERT INTO lender_contacts (
              id, lender_id, first_name, last_name, email, title, city, state,
              focus_areas_primary_contact, focus_areas_decision_maker
            ) VALUES (
              gen_random_uuid(),
              ${lender.id},
              ${firstName},
              ${lastName},
              ${generateEmail(firstName, lastName, lender.name)},
              ${getRandomElement(titles)},
              ${city},
              ${state},
              ${false},
              ${Math.random() > 0.7}
            )
          `);
          totalContactsCreated++;
        }
        
      console.log(`✅ Created ${numContacts} contacts for ${lender.name} (now has ${existingCount + numContacts} total)`);
    }
    
    console.log(`\n✨ Successfully created ${totalContactsCreated} new lender contacts!`);
    console.log(`📊 ${lendersToAddContacts.length} lenders got new contacts`);
    console.log(`📊 ${lendersSkipped} lenders were skipped (already had contacts or 20% random)`);
    
  } catch (error) {
    console.error('❌ Error generating lender contacts:', error);
    process.exit(1);
  }
  
  process.exit(0);
}

generateLenderContacts();