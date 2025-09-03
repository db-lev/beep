// Demo data generator for creating realistic demo deals

const streets = [
  'Main Street', 'Park Avenue', 'Broadway', 'Market Street', 'Oak Street',
  'Maple Avenue', 'Washington Boulevard', 'First Avenue', 'Second Street',
  'Elm Street', 'Cedar Road', 'Pine Street', 'Lake Shore Drive', 'River Road',
  'Commerce Street', 'Industrial Boulevard', 'Tech Parkway', 'Innovation Drive'
];

const cities = [
  { city: 'New York', state: 'NY', zip: '10001' },
  { city: 'Los Angeles', state: 'CA', zip: '90001' },
  { city: 'Chicago', state: 'IL', zip: '60601' },
  { city: 'Houston', state: 'TX', zip: '77001' },
  { city: 'Phoenix', state: 'AZ', zip: '85001' },
  { city: 'Philadelphia', state: 'PA', zip: '19101' },
  { city: 'San Antonio', state: 'TX', zip: '78201' },
  { city: 'San Diego', state: 'CA', zip: '92101' },
  { city: 'Dallas', state: 'TX', zip: '75201' },
  { city: 'Miami', state: 'FL', zip: '33101' },
  { city: 'Austin', state: 'TX', zip: '78701' },
  { city: 'Boston', state: 'MA', zip: '02101' },
  { city: 'Seattle', state: 'WA', zip: '98101' },
  { city: 'Denver', state: 'CO', zip: '80201' },
  { city: 'Atlanta', state: 'GA', zip: '30301' },
  { city: 'Nashville', state: 'TN', zip: '37201' },
  { city: 'Portland', state: 'OR', zip: '97201' },
  { city: 'Charlotte', state: 'NC', zip: '28201' }
];

const propertyTypes = [
  'Plaza', 'Tower', 'Center', 'Commons', 'Square', 
  'Building', 'Complex', 'Park', 'Lofts', 'Residences'
];

const propertyNames = [
  'Riverside', 'Sunset', 'Parkview', 'Downtown', 'Midtown',
  'Uptown', 'Westside', 'Eastside', 'Central', 'Metro',
  'City', 'Urban', 'Gateway', 'Heritage', 'Modern'
];

export function generateDemoDealData() {
  // Random number between min and max
  const random = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
  
  // Generate address
  const streetNumber = random(100, 9999);
  const street = streets[random(0, streets.length - 1)];
  const cityData = cities[random(0, cities.length - 1)];
  
  // Generate property name
  const propertyName = propertyNames[random(0, propertyNames.length - 1)];
  const propertyType = propertyTypes[random(0, propertyTypes.length - 1)];
  const name = `${propertyName} ${propertyType}`;
  
  // Full address
  const addressStreet = `${streetNumber} ${street}`;
  const address = `${addressStreet}, ${cityData.city}, ${cityData.state} ${cityData.zip}`;
  
  // Generate loan details
  const loanAmount = String(random(5, 50) * 1000000); // $5M to $50M
  const loanTypes = ["Permanent", "Bridge", "Construction"] as const;
  const loanType = loanTypes[random(0, loanTypes.length - 1)];
  
  const transactionTypes = ["Refinance", "Acquisition"] as const;
  const transactionType = transactionTypes[random(0, transactionTypes.length - 1)];
  
  const assetTypes = ["Office", "Retail", "Multifamily", "Industrial", "Hospitality"] as const;
  const assetType = assetTypes[random(0, assetTypes.length - 1)];
  
  return {
    name,
    address,
    addressStreet,
    addressCity: cityData.city,
    addressState: cityData.state,
    addressZip: cityData.zip,
    status: "Lead" as const,
    loanAmount,
    loanType,
    transactionType,
    assetType,
    // Use a default commercial property image
    imageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&h=600&fit=crop',
    // Use the fake demo user and sponsor for demo deals
    createdBy: '3c08aba6-b653-429e-8d9b-168c2527c9d4', // Lev Demo user
    sponsorId: 'e06af788-00c4-4af8-bde6-78de9e0b0e88' // Default sponsor for demo
  };
}