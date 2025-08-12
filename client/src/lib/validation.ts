import { z } from "zod";

// Phone number validation for Indian and international numbers
export const phoneSchema = z.string()
  .regex(/^\+[1-9]\d{1,14}$/, "Please enter a valid phone number in international format (e.g., +91 9xxxxxxxxx)")
  .min(10, "Phone number must be at least 10 digits")
  .max(15, "Phone number cannot exceed 15 digits");

// Email validation with additional checks
export const emailSchema = z.string()
  .email("Please enter a valid email address")
  .min(5, "Email must be at least 5 characters")
  .max(254, "Email cannot exceed 254 characters")
  .refine(
    (email) => {
      // Additional validation for common email issues
      const parts = email.split('@');
      if (parts.length !== 2) return false;
      const [local, domain] = parts;
      
      // Check local part (before @)
      if (local.length === 0 || local.length > 64) return false;
      if (local.startsWith('.') || local.endsWith('.')) return false;
      if (local.includes('..')) return false;
      
      // Check domain part (after @)
      if (domain.length === 0 || domain.length > 253) return false;
      if (!domain.includes('.')) return false;
      
      return true;
    },
    "Please enter a valid email address"
  );

// Age validation for the event
export const ageSchema = z.number()
  .min(13, "Participants must be at least 13 years old")
  .max(35, "This event is for participants aged 13-35 years")
  .int("Age must be a whole number");

// Name validation
export const nameSchema = z.string()
  .min(2, "Name must be at least 2 characters")
  .max(100, "Name cannot exceed 100 characters")
  .regex(/^[a-zA-Z\s\-'\.]+$/, "Name can only contain letters, spaces, hyphens, apostrophes, and periods")
  .refine(
    (name) => name.trim().length >= 2,
    "Name must contain at least 2 non-whitespace characters"
  );

// Motivations validation
export const motivationsSchema = z.array(z.string())
  .min(1, "Please select at least one motivation")
  .max(5, "Cannot select more than 5 motivations");

// JITO member status validation
export const jitoMemberStatusSchema = z.enum([
  "Member of JITO Bangalore North",
  "Member of JITO Bangalore South", 
  "Any other chapter",
  "Not a JITO member - want to become one"
], {
  errorMap: () => ({ message: "Please select your JITO membership status" })
});

// Gender validation
export const genderSchema = z.enum(["Male", "Female", "Other"], {
  errorMap: () => ({ message: "Please select your gender" })
});

// Occupation validation
export const occupationSchema = z.enum([
  "Student",
  "Entrepreneur",
  "Professional", 
  "Home Maker",
  "Others"
], {
  errorMap: () => ({ message: "Please select your occupation" })
});

// Utility function to format phone number
export const formatPhoneNumber = (phone: string): string => {
  // Remove all non-digit characters except +
  const cleaned = phone.replace(/[^\d+]/g, '');
  
  // If it starts with + already, return as is
  if (cleaned.startsWith('+')) {
    return cleaned;
  }
  
  // If it starts with 91 (India), add +
  if (cleaned.startsWith('91') && cleaned.length === 12) {
    return `+${cleaned}`;
  }
  
  // If it's a 10-digit Indian number, add +91
  if (cleaned.length === 10 && !cleaned.startsWith('0')) {
    return `+91${cleaned}`;
  }
  
  // Otherwise, assume it needs a + prefix
  return `+${cleaned}`;
};

// Utility function to validate and format email
export const normalizeEmail = (email: string): string => {
  return email.toLowerCase().trim();
};

// Utility function to validate motivations array
export const validateMotivations = (motivations: string[]): boolean => {
  const validMotivations = [
    "Networking",
    "Entrepreneurship", 
    "Personal Growth",
    "Community Service",
    "Mentorship"
  ];
  
  return motivations.every(motivation => 
    validMotivations.includes(motivation)
  ) && motivations.length > 0;
};

// Form-specific validation schemas that can be reused
export const registrationValidationSchemas = {
  fullName: nameSchema,
  age: ageSchema,
  gender: genderSchema,
  whatsapp: phoneSchema,
  email: emailSchema,
  jitoMemberStatus: jitoMemberStatusSchema,
  occupation: occupationSchema,
  motivations: motivationsSchema,
};

// Rate limiting utilities
export class RateLimiter {
  private attempts: Map<string, number[]> = new Map();
  
  constructor(
    private maxAttempts: number = 5,
    private windowMs: number = 15 * 60 * 1000 // 15 minutes
  ) {}
  
  canAttempt(identifier: string): boolean {
    const now = Date.now();
    const attempts = this.attempts.get(identifier) || [];
    
    // Remove old attempts outside the window
    const recentAttempts = attempts.filter(timestamp => 
      now - timestamp < this.windowMs
    );
    
    this.attempts.set(identifier, recentAttempts);
    
    return recentAttempts.length < this.maxAttempts;
  }
  
  recordAttempt(identifier: string): void {
    const now = Date.now();
    const attempts = this.attempts.get(identifier) || [];
    attempts.push(now);
    this.attempts.set(identifier, attempts);
  }
  
  getRemainingAttempts(identifier: string): number {
    const attempts = this.attempts.get(identifier) || [];
    const now = Date.now();
    const recentAttempts = attempts.filter(timestamp => 
      now - timestamp < this.windowMs
    );
    
    return Math.max(0, this.maxAttempts - recentAttempts.length);
  }
  
  getTimeUntilReset(identifier: string): number {
    const attempts = this.attempts.get(identifier) || [];
    if (attempts.length === 0) return 0;
    
    const oldestAttempt = Math.min(...attempts);
    const timeUntilReset = this.windowMs - (Date.now() - oldestAttempt);
    
    return Math.max(0, timeUntilReset);
  }
}
