import type { Registration } from '@shared/schema';
import * as QRCode from 'qrcode';

export interface NotificationConfig {
  whatsappEnabled: boolean;
  emailEnabled: boolean;
  eventDate: Date;
  eventName: string;
  venue: string;
}

const NOTIFICATION_CONFIG: NotificationConfig = {
  whatsappEnabled: true,
  emailEnabled: true,
  eventDate: new Date('2025-09-07T09:00:00+05:30'), // September 7, 2025 9:00 AM IST
  eventName: 'Ignite – Youth Conclave',
  venue: 'Tripura Vasini, Palace Grounds, Bangalore'
};

export async function sendRegistrationConfirmation(registration: Registration): Promise<{
  whatsappSent: boolean;
  emailSent: boolean;
}> {
  const results = { whatsappSent: false, emailSent: false };

  // Get selected events for user
  const { storage } = await import('./storage');
  const allEvents = await storage.getAllEvents();
  const selectedEvents = allEvents.filter(event => registration.interestedEvents.includes(event.id));

  // WhatsApp notification
  if (NOTIFICATION_CONFIG.whatsappEnabled) {
    try {
      let eventsText = '';
      if (selectedEvents.length > 0) {
        eventsText = `\n🎯 Your Selected Sessions:
${selectedEvents.map(event => `• ${event.title}`).join('\n')}`;
      }

      const whatsappMessage = `🎉 Registration Confirmed for ${NOTIFICATION_CONFIG.eventName}!

Hi ${registration.fullName},

Welcome to IGNITE! Your registration has been confirmed.

📅 Date: September 7, 2025
🕘 Time: 9:00 AM - 6:00 PM
📍 Venue: ${NOTIFICATION_CONFIG.venue}

🎫 Ticket Code: ${registration.ticketCode}${eventsText}

We're excited to see you there! Get ready for an amazing day of learning, networking, and inspiration.

Questions? Reply to this message.

Team JITO Bangalore North`;

      // Log WhatsApp message (would send in production)
      console.log('📱 WhatsApp Message to:', registration.whatsapp);
      console.log('📄 Message:', whatsappMessage);
      results.whatsappSent = true;
    } catch (error) {
      console.error('WhatsApp notification failed:', error);
    }
  }

  // Email notification
  if (NOTIFICATION_CONFIG.emailEnabled) {
    try {
      // Generate QR code as buffer for attachment
      const qrCodeBuffer = await QRCode.toBuffer(registration.qrToken || '', {
        width: 200,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });

      // Create attachment
      const qrAttachment = {
        filename: 'qr-code.png',
        content: qrCodeBuffer,
        cid: 'qrcode' // content id for embedding
      };

      // Read Ignite logo file
      const fs = await import('fs').then(m => m.promises);
      const path = await import('path');
      const logoPath = path.join(process.cwd(), 'attached_assets', 'Ignite revised_ PNG_1755248292275.png');
      const logoBuffer = await fs.readFile(logoPath);
      const logoAttachment = {
        filename: 'ignite-logo.png',
        content: logoBuffer,
        cid: 'ignitelogo' // content id for embedding
      };

      const emailSubject = `🎉 Welcome to ${NOTIFICATION_CONFIG.eventName} - Registration Confirmed!`;
      const emailBody = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #00f5ff, #ff0080); padding: 30px; text-align: center; color: white; }
    .content { padding: 30px; background: #f9f9f9; }
    .ticket-info { background: white; padding: 20px; border-left: 5px solid #00f5ff; margin: 20px 0; }
    .footer { padding: 20px; text-align: center; color: #666; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <img src="cid:ignitelogo" alt="IGNITE Logo" style="max-width: 150px; height: auto; margin-bottom: 15px;" />
      <h1>IGNITE 🔥</h1>
      <h2>Youth Conclave 2025</h2>
    </div>
    
    <div class="content">
      <h3>Hi ${registration.fullName},</h3>
      
      <p>🎉 <strong>Congratulations!</strong> Your registration for <strong>${NOTIFICATION_CONFIG.eventName}</strong> has been confirmed.</p>
      
      <div class="ticket-info">
        <h4>📋 Event Details:</h4>
        <p><strong>📅 Date:</strong> September 7, 2025</p>
        <p><strong>🕘 Time:</strong> 9:00 AM - 6:00 PM</p>
        <p><strong>📍 Venue:</strong> ${NOTIFICATION_CONFIG.venue}</p>
        <p><strong>🎫 Your Ticket Code:</strong> <code>${registration.ticketCode}</code></p>
      </div>

      ${selectedEvents.length > 0 ? `
      <div class="ticket-info" style="background: #e8f4fd; border-left: 5px solid #007acc;">
        <h4>🎯 Your Selected Sessions:</h4>
        <ul style="margin: 10px 0; padding-left: 20px;">
          ${selectedEvents.map(event => `<li style="margin: 8px 0;"><strong>${event.title}</strong><br><span style="color: #666; font-size: 14px;">${event.description}</span></li>`).join('')}
        </ul>
        <p style="color: #666; font-size: 13px; margin-top: 15px;"><em>Note: You can attend other sessions too! This list shows your initial interests.</em></p>
      </div>` : ''}

      <div class="ticket-info" style="text-align: center; background: white; padding: 30px; border-left: 5px solid #ff0080; margin: 20px 0;">
        <h4>🎫 Your Event Ticket</h4>
        <p>Bring this QR code for quick check-in:</p>
        <img src="cid:qrcode" alt="Event Ticket QR Code" style="margin: 15px 0; border: 2px solid #ddd; border-radius: 8px; max-width: 200px; height: auto;" />
        <p style="font-size: 12px; color: #666; margin-top: 10px;">
          Ticket Code: <strong>${registration.ticketCode}</strong><br>
          Show this at the registration desk
        </p>
      </div>
      
      <h4>🚀 What to Expect:</h4>
      <ul>
        <li>10+ Industry Expert Speakers</li>
        <li>Interactive Workshops & Power Sessions</li>
        <li>Networking Opportunities</li>
        <li>Youth-Focused Content</li>
        <li>Exciting Prizes & Giveaways</li>
      </ul>
      
      <p><strong>📱 Save this email</strong> - You'll need your ticket code for quick check-in at the event.</p>
      
      <p>We'll send you reminders as the event approaches. Get ready for an amazing day of learning and networking!</p>
    </div>
    
    <div class="footer">
      <p>Questions? Reply to this email or contact us.</p>
      <p><strong>Team JITO Bangalore North</strong></p>
    </div>
  </div>
</body>
</html>`;

      // Send actual email using AWS SES with QR attachment
      const { sendEmail } = await import('./emailService');
      results.emailSent = await sendEmail(registration.email, emailSubject, emailBody, [qrAttachment, logoAttachment]);
    } catch (error) {
      console.error('Email notification failed:', error);
    }
  }

  return results;
}

export async function sendAccommodationAllocationNotification(registration: Registration): Promise<{
  whatsappSent: boolean;
  emailSent: boolean;
}> {
  const results = { whatsappSent: false, emailSent: false };

  // WhatsApp notification for accommodation allocation
  if (NOTIFICATION_CONFIG.whatsappEnabled) {
    try {
      const whatsappMessage = `🏨 Accommodation Allocated for ${NOTIFICATION_CONFIG.eventName}!

Hi ${registration.fullName},

Great news! Your accommodation has been confirmed and allocated.

🏨 Accommodation Details: ${registration.accommodationDetails || 'Details will be shared soon'}
📅 Event Date: September 7, 2025
📍 Venue: ${NOTIFICATION_CONFIG.venue}
🎫 Ticket Code: ${registration.ticketCode}

You're all set for the event! We'll send you detailed accommodation information including check-in procedures and contact details closer to the event date.

Questions about your accommodation? Reply to this message.

Team JITO Bangalore North`;

      // Log WhatsApp message (would send in production)
      console.log('📱 WhatsApp Accommodation Message to:', registration.whatsapp);
      console.log('📄 Message:', whatsappMessage);
      results.whatsappSent = true;
    } catch (error) {
      console.error('WhatsApp accommodation notification failed:', error);
    }
  }

  // Email notification for accommodation allocation
  if (NOTIFICATION_CONFIG.emailEnabled) {
    try {
      const { sendEmail } = await import('./emailService');

      const emailSubject = `🏨 Accommodation Confirmed for ${NOTIFICATION_CONFIG.eventName}`;
      const emailBody = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f4f4; }
    .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 0; border-radius: 10px; box-shadow: 0 4px 10px rgba(0,0,0,0.1); overflow: hidden; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px 20px; text-align: center; }
    .header h1 { margin: 0; font-size: 28px; font-weight: bold; }
    .header p { margin: 10px 0 0 0; font-size: 16px; opacity: 0.9; }
    .content { padding: 30px 20px; }
    .highlight-box { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 20px 0; }
    .info-item { background: #f8f9ff; padding: 15px; border-radius: 8px; border-left: 4px solid #667eea; }
    .info-item strong { color: #4a5568; display: block; margin-bottom: 5px; }
    .footer { background: #2d3748; color: white; padding: 20px; text-align: center; font-size: 14px; }
    .btn { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 25px; text-decoration: none; border-radius: 6px; display: inline-block; margin: 15px 0; font-weight: bold; }
    @media (max-width: 600px) { .info-grid { grid-template-columns: 1fr; } }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🏨 Accommodation Confirmed!</h1>
      <p>Your stay is all set for ${NOTIFICATION_CONFIG.eventName}</p>
    </div>
    
    <div class="content">
      <p>Hi <strong>${registration.fullName}</strong>,</p>
      
      <p>Excellent news! Your accommodation for the ${NOTIFICATION_CONFIG.eventName} has been successfully allocated and confirmed.</p>
      
      <div class="highlight-box">
        <h3 style="margin: 0 0 10px 0;">🎫 Your Ticket: ${registration.ticketCode}</h3>
        <p style="margin: 0;">You're officially confirmed for both the event and accommodation!</p>
      </div>

      <div class="info-grid">
        <div class="info-item">
          <strong>📅 Event Date</strong>
          September 7, 2025
        </div>
        <div class="info-item">
          <strong>🕘 Event Time</strong>
          9:00 AM - 6:00 PM
        </div>
        <div class="info-item">
          <strong>📍 Venue</strong>
          ${NOTIFICATION_CONFIG.venue}
        </div>
        <div class="info-item">
          <strong>🏨 Accommodation</strong>
          ${registration.accommodationDetails || 'Details will be shared soon'}
        </div>
      </div>

      <div style="background: #e6fffa; border: 1px solid #38b2ac; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 0; color: #234e52;"><strong>📋 What's Next:</strong></p>
        <ul style="color: #234e52; margin: 10px 0 0 0;">
          <li>We'll send detailed accommodation information including check-in procedures and contact details closer to the event date</li>
          <li>Save your ticket code: <strong>${registration.ticketCode}</strong></li>
          <li>Prepare for an amazing experience at the Youth Conclave!</li>
        </ul>
      </div>

      <p>We're excited to host you and look forward to providing you with a comfortable stay during this exciting event!</p>
      
      <p>If you have any questions about your accommodation or the event, feel free to reach out to us.</p>
      
      <p>Best regards,<br><strong>Team JITO Bangalore North</strong></p>
    </div>
    
    <div class="footer">
      <p>© 2025 JITO Bangalore North | ${NOTIFICATION_CONFIG.eventName}</p>
      <p>This is an automated confirmation. Please do not reply to this email.</p>
    </div>
  </div>
</body>
</html>`;

      const emailSent = await sendEmail(registration.email, emailSubject, emailBody);
      results.emailSent = emailSent;
    } catch (error) {
      console.error('Email accommodation notification failed:', error);
    }
  }

  return results;
}

export async function sendEventReminders(): Promise<{
  dayBeforeCount: number;
  sameDayCount: number;
}> {
  const now = new Date();
  const eventDate = NOTIFICATION_CONFIG.eventDate;
  const dayBefore = new Date(eventDate);
  dayBefore.setDate(dayBefore.getDate() - 1);
  
  // This would be called by a cron job or scheduler
  // For now, we'll return a mock implementation
  
  console.log('Event reminder system ready');
  console.log('Event date:', eventDate);
  console.log('Day before reminder date:', dayBefore);
  
  return {
    dayBeforeCount: 0,
    sameDayCount: 0
  };
}

// Helper function to check if we should send day-before reminder
export function shouldSendDayBeforeReminder(): boolean {
  const now = new Date();
  const eventDate = NOTIFICATION_CONFIG.eventDate;
  const dayBefore = new Date(eventDate);
  dayBefore.setDate(dayBefore.getDate() - 1);
  
  // Check if it's the day before (within 24 hours before event day)
  const timeUntilEvent = eventDate.getTime() - now.getTime();
  const hoursUntilEvent = timeUntilEvent / (1000 * 60 * 60);
  
  return hoursUntilEvent > 0 && hoursUntilEvent <= 24;
}

// Helper function to check if we should send same-day reminder
export function shouldSendSameDayReminder(): boolean {
  const now = new Date();
  const eventDate = NOTIFICATION_CONFIG.eventDate;
  
  // Check if it's the same day and before event time
  return now.toDateString() === eventDate.toDateString() && now < eventDate;
}