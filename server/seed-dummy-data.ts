import { storage } from "./storage";
import { nanoid } from "nanoid";
import crypto from "crypto";

const names = [
  "Aarav Sharma", "Vivaan Patel", "Aditya Kumar", "Vihaan Singh", "Arjun Gupta",
  "Reyansh Mehta", "Ayaan Shah", "Krishna Agarwal", "Ishaan Jain", "Shaurya Verma",
  "Atharv Reddy", "Rudra Yadav", "Aadhya Sharma", "Ananya Patel", "Aarohi Kumar",
  "Kavya Singh", "Diya Gupta", "Pihu Mehta", "Saanvi Shah", "Myra Agarwal",
  "Kiara Jain", "Riya Verma", "Isha Reddy", "Zara Yadav", "Avni Sharma",
  "Nisha Patel", "Priya Kumar", "Shreya Singh", "Anjali Gupta", "Pooja Mehta",
  "Raj Shah", "Amit Agarwal", "Rohit Jain", "Vikram Verma", "Suraj Reddy",
  "Karan Yadav", "Nikhil Sharma", "Rahul Patel", "Aryan Kumar", "Dev Singh",
  "Harsh Gupta", "Yash Mehta", "Ravi Shah", "Siddharth Agarwal", "Varun Jain",
  "Akash Verma", "Deepak Reddy", "Manish Yadav", "Gaurav Sharma", "Rishabh Patel"
];

const occupations = [
  "Student", "Entrepreneur", "Professional", "Business Owner", "Freelancer",
  "Software Engineer", "Marketing Manager", "Sales Executive", "CA", "Lawyer",
  "Doctor", "Teacher", "Consultant", "Designer", "Others"
];

const motivations = [
  ["Networking", "Learning"],
  ["Career Growth", "Skill Development"],
  ["Business Ideas", "Networking"],
  ["Inspiration", "Learning"],
  ["Career Growth", "Business Ideas"],
  ["Skill Development", "Inspiration"],
  ["Networking", "Career Growth"],
  ["Learning", "Business Ideas"]
];

const jitoStatuses = [
  "Member of JITO Bengaluru North",
  "Member of JITO Bengaluru South", 
  "Member of JITO Mumbai",
  "Member of JITO Delhi",
  "Any other chapter",
  "Not a member"
];

function generateTicketCode(): string {
  return `IGN25-${nanoid(4).toUpperCase()}`;
}

function generateQrToken(): string {
  return crypto.randomUUID();
}

function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

function getRandomPhone(): string {
  const numbers = ['98989', '99999', '88888', '77777', '90909', '91919', '92929'];
  const base = getRandomElement(numbers);
  const suffix = Math.floor(Math.random() * 90000) + 10000;
  return `+91${base}${suffix}`;
}

function getRandomEmail(name: string): string {
  const domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com'];
  const cleanName = name.toLowerCase().replace(' ', '.');
  const random = Math.floor(Math.random() * 999);
  return `${cleanName}${random}@${getRandomElement(domains)}`;
}

export async function seedDummyRegistrations() {
  console.log('🌱 Starting to seed dummy registrations...');
  
  const registrations = [];
  
  for (let i = 0; i < 120; i++) {
    const name = getRandomElement(names);
    const age = Math.floor(Math.random() * 19) + 18; // 18-36
    const gender = Math.random() > 0.6 ? 'Male' : Math.random() > 0.3 ? 'Female' : 'Other';
    const occupation = getRandomElement(occupations);
    const jitoStatus = getRandomElement(jitoStatuses);
    
    const registration = {
      fullName: name,
      age,
      gender,
      whatsapp: getRandomPhone(),
      email: getRandomEmail(name),
      jitoMemberStatus: jitoStatus,
      jitoChapter: jitoStatus === 'Any other chapter' ? 'JITO Pune' : undefined,
      occupation,
      occupationOther: occupation === 'Others' ? 'Startup Founder' : undefined,
      motivations: getRandomElement(motivations),
      accommodation: Math.random() > 0.7, // 30% need accommodation
      interestedEvents: [4] // Default event
    };
    
    registrations.push(registration);
  }
  
  console.log(`📝 Creating ${registrations.length} dummy registrations...`);
  
  let created = 0;
  for (const regData of registrations) {
    try {
      const registration = await storage.createRegistration(regData);
      
      // Random payment status distribution
      const statusRand = Math.random();
      let paymentStatus: string;
      if (statusRand < 0.6) {
        paymentStatus = "paid";
      } else if (statusRand < 0.8) {
        paymentStatus = "payment_confirmation_pending";
      } else if (statusRand < 0.9) {
        paymentStatus = "pending";
      } else {
        paymentStatus = "failed";
      }
      
      const updateData: any = {
        paymentStatus,
        ticketCode: generateTicketCode(),
        qrToken: generateQrToken()
      };
      
      if (paymentStatus === "paid") {
        updateData.paidAt = new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000); // Random date within last week
        updateData.paymentRef = `pay_${nanoid()}`;
        updateData.paymentGateway = "razorpay";
        
        // 40% chance of being checked in if paid
        if (Math.random() < 0.4) {
          updateData.checkedInAt = new Date(Date.now() - Math.random() * 2 * 24 * 60 * 60 * 1000);
        }
      }
      
      await storage.updateRegistrationPayment(registration.id, updateData);
      created++;
      
      if (created % 20 === 0) {
        console.log(`✨ Created ${created} registrations...`);
      }
    } catch (error) {
      console.error(`❌ Failed to create registration for ${regData.fullName}:`, error);
    }
  }
  
  console.log(`🎉 Successfully created ${created} dummy registrations!`);
  
  // Print stats
  const stats = await storage.getRegistrationStats();
  console.log('📊 Database Statistics:');
  console.log(`   Total Registrations: ${stats.totalRegistrations}`);
  console.log(`   Paid: ${stats.paidRegistrations}`);
  console.log(`   Checked In: ${stats.checkedIn}`);
  console.log(`   Revenue: ₹${stats.revenue}`);
}

// Run if called directly
if (require.main === module) {
  seedDummyRegistrations().catch(console.error);
}