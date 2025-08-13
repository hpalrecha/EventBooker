// Email service for sending notifications using AWS SES SMTP and SDK
import * as nodemailer from 'nodemailer';
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';

// Create reusable transporter object using AWS SES SMTP
const createTransporter = () => {
  const host = process.env.AWS_SES_SMTP_HOST?.trim();
  const user = process.env.AWS_SES_SMTP_USER?.trim();
  const pass = process.env.AWS_SES_SMTP_PASSWORD?.trim();

  if (!host || !user || !pass) {
    console.warn('AWS SES SMTP credentials not configured, emails will be logged only');
    return null;
  }

  console.log('AWS SES Configuration:');
  console.log('Host:', host);
  console.log('User:', user);
  console.log('Password length:', pass.length);

  return nodemailer.createTransport({
    host: host,
    port: 587,
    secure: false,
    requireTLS: true,
    auth: {
      user: user,
      pass: pass,
    },
    authMethod: 'LOGIN', // Try LOGIN instead of default PLAIN
    tls: {
      rejectUnauthorized: false
    },
    debug: true,
    logger: true
  });
};

// Try AWS SES SDK as fallback if SMTP fails
async function sendEmailWithSDK(to: string, subject: string, htmlContent: string): Promise<boolean> {
  try {
    // Check if we have IAM credentials (Access Key starting with AKIA)
    const user = process.env.AWS_SES_SMTP_USER?.trim();
    const pass = process.env.AWS_SES_SMTP_PASSWORD?.trim();
    
    if (!user || !pass || !user.startsWith('AKIA')) {
      return false;
    }

    const sesClient = new SESClient({
      region: 'ap-south-1',
      credentials: {
        accessKeyId: user,
        secretAccessKey: pass
      }
    });

    const fromEmail = process.env.AWS_SES_FROM_EMAIL || 'noreply@ignite-event.com';

    const command = new SendEmailCommand({
      Source: fromEmail,
      Destination: {
        ToAddresses: [to],
      },
      Message: {
        Subject: {
          Data: subject,
          Charset: 'UTF-8'
        },
        Body: {
          Html: {
            Data: htmlContent,
            Charset: 'UTF-8'
          }
        }
      }
    });

    console.log('📧 Trying AWS SES SDK instead of SMTP...');
    const result = await sesClient.send(command);
    console.log('✅ Email sent via AWS SDK:', result.MessageId);
    return true;
  } catch (error) {
    console.error('❌ AWS SDK email failed:', error);
    return false;
  }
}

export async function sendEmail(to: string, subject: string, htmlContent: string): Promise<boolean> {
  try {
    const transporter = createTransporter();
    
    if (!transporter) {
      console.log('📧 Email to:', to);
      console.log('📋 Subject:', subject);
      console.log('📄 Content length:', htmlContent.length, 'characters');
      console.log('⚠️ AWS SES not configured - email logged only');
      return false;
    }

    const fromEmail = process.env.AWS_SES_FROM_EMAIL || 'noreply@ignite-event.com';
    
    const mailOptions = {
      from: fromEmail,
      to: to,
      subject: subject,
      html: htmlContent,
    };

    console.log('📧 Sending email via AWS SES SMTP to:', to);
    console.log('📋 Subject:', subject);
    
    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent successfully via SMTP:', result.messageId);
    
    return true;
  } catch (error) {
    console.error('❌ SMTP email failed:', error);
    
    // Try AWS SDK as fallback
    console.log('🔄 Trying AWS SES SDK as fallback...');
    const sdkResult = await sendEmailWithSDK(to, subject, htmlContent);
    
    if (sdkResult) {
      return true;
    }
    
    // Log the email details for debugging
    console.log('📧 Failed email to:', to);
    console.log('📋 Subject:', subject);
    console.log('📄 Content length:', htmlContent.length, 'characters');
    
    return false;
  }
}

export async function sendEventReminderEmail(to: string, fullName: string, reminderType: 'dayBefore' | 'sameDay'): Promise<boolean> {
  let subject = '';
  let htmlContent = '';
  
  if (reminderType === 'dayBefore') {
    subject = 'IGNITE Tomorrow - Final Reminder!';
    htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #ff0080, #00f5ff); padding: 30px; text-align: center; color: white; }
    .content { padding: 30px; background: #f9f9f9; }
    .reminder-box { background: white; padding: 20px; border-left: 5px solid #ff0080; margin: 20px 0; }
    .checklist { background: #e8f4f8; padding: 15px; border-radius: 8px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>IGNITE TOMORROW!</h1>
      <h2>Final Reminder</h2>
    </div>
    
    <div class="content">
      <h3>Hi ${fullName},</h3>
      
      <div class="reminder-box">
        <h4>IGNITE – Youth Conclave is TOMORROW!</h4>
        <p><strong>Date:</strong> Tomorrow, March 15, 2025</p>
        <p><strong>Time:</strong> 9:00 AM - 6:00 PM</p>
        <p><strong>Venue:</strong> Tripura Vasini, Palace Grounds, Bangalore</p>
      </div>
      
      <div class="checklist">
        <h4>Pre-Event Checklist:</h4>
        <ul>
          <li>Your ticket code (save this email)</li>
          <li>Valid ID for verification</li>
          <li>Comfortable clothing</li>
          <li>Notebook for taking notes</li>
          <li>Business cards (for networking)</li>
          <li>Charged phone with this email</li>
        </ul>
      </div>
      
      <p><strong>Travel:</strong> Plan your travel in advance. Registration starts at 8:30 AM.</p>
      
      <p><strong>Need help?</strong> Save our contact details for any last-minute queries.</p>
      
      <p>We're excited to see you tomorrow for an amazing day of learning and networking!</p>
    </div>
    
    <div style="padding: 20px; text-align: center; color: #666;">
      <p><strong>Team JITO Bangalore North</strong></p>
    </div>
  </div>
</body>
</html>`;
  } else {
    subject = 'IGNITE Today - Event Starting Soon!';
    htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #00f5ff, #ffff00); padding: 30px; text-align: center; color: black; }
    .content { padding: 30px; background: #f9f9f9; }
    .urgent-box { background: #fff3cd; padding: 20px; border: 2px solid #ffeaa7; border-radius: 8px; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>IGNITE TODAY!</h1>
      <h2>Event Starting Soon</h2>
    </div>
    
    <div class="content">
      <h3>Good morning ${fullName}!</h3>
      
      <div class="urgent-box">
        <h4>IGNITE – Youth Conclave starts TODAY!</h4>
        <p><strong>Date:</strong> TODAY, March 15, 2025</p>
        <p><strong>Time:</strong> 9:00 AM - 6:00 PM</p>
        <p><strong>Venue:</strong> Tripura Vasini, Palace Grounds, Bangalore</p>
        <p><strong>Registration:</strong> Starts 8:30 AM</p>
      </div>
      
      <p><strong>Quick Check-in:</strong> Have your ticket code ready for fast entry.</p>
      
      <p><strong>Today's Agenda:</strong></p>
      <ul>
        <li>10+ Expert speakers</li>
        <li>Interactive workshops</li>
        <li>Networking sessions</li>
        <li>Youth-focused content</li>
        <li>Prizes and surprises!</li>
      </ul>
      
      <p>Ready to IGNITE your potential? We can't wait to see you there!</p>
    </div>
    
    <div style="padding: 20px; text-align: center; color: #666;">
      <p><strong>Team JITO Bangalore North</strong></p>
    </div>
  </div>
</body>
</html>`;
  }
  
  return sendEmail(to, subject, htmlContent);
}