// Email service matching P91 project AWS SES configuration
import * as nodemailer from 'nodemailer';
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import * as QRCode from 'qrcode';

// Primary method: AWS SES SDK using Access Keys (like P91)
const createSESClient = () => {
  const accessKey = process.env.AWS_SES_SMTP_USER?.trim(); // Using as AWS Access Key
  const secretKey = process.env.AWS_SES_SMTP_PASSWORD?.trim(); // Using as AWS Secret Key
  const region = 'ap-south-1';

  if (!accessKey || !secretKey) {
    console.warn('AWS SES credentials not configured, emails will be logged only');
    return null;
  }

  console.log('Email service running in PRODUCTION mode (Using AWS SES SDK)');
  console.log('AWS SES SDK Configuration:');
  console.log('Access Key:', accessKey);
  console.log('Region:', region);
  console.log('Secret Key length:', secretKey.length);

  return new SESClient({
    region: region,
    credentials: {
      accessKeyId: accessKey,
      secretAccessKey: secretKey
    }
  });
};

// Send email using AWS SES SDK (primary method)
async function sendEmailWithSDK(to: string, subject: string, htmlContent: string): Promise<boolean> {
  try {
    const sesClient = createSESClient();
    
    if (!sesClient) {
      console.log('📧 Email to:', to);
      console.log('📋 Subject:', subject);
      console.log('📄 Content length:', htmlContent.length, 'characters');
      console.log('⚠️ AWS SES not configured - email logged only');
      return false;
    }

    const fromEmail = process.env.AWS_SES_FROM_EMAIL || 'noreply@jitoyouth.org';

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

    console.log('📧 Sending email via AWS SES SDK to:', to);
    console.log('📋 Subject:', subject);
    
    const result = await sesClient.send(command);
    console.log('✅ Email sent successfully via AWS SDK:', result.MessageId);
    return true;
    
  } catch (error) {
    console.error('❌ AWS SES SDK email failed:', error);
    console.log('📧 Failed email to:', to);
    console.log('📋 Subject:', subject);
    console.log('📄 Content length:', htmlContent.length, 'characters');
    
    // Check for common SES errors
    if ((error as any).Code === 'MessageRejected') {
      console.log('🚫 Email rejected - check domain verification or sandbox mode');
    } else if ((error as any).Code === 'SignatureDoesNotMatch') {
      console.log('🔐 Authentication failed - check AWS credentials');
    }
    
    return false;
  }
}

// Fallback: Nodemailer with SMTP (secondary method)
async function sendEmailWithSMTP(to: string, subject: string, htmlContent: string, attachments?: any[]): Promise<boolean> {
  try {
    const accessKey = process.env.AWS_SES_SMTP_USER?.trim();
    const secretKey = process.env.AWS_SES_SMTP_PASSWORD?.trim();

    if (!accessKey || !secretKey) {
      return false;
    }

    const transporter = nodemailer.createTransport({
      host: 'email-smtp.ap-south-1.amazonaws.com',
      port: 587,
      secure: false,
      auth: {
        user: accessKey,
        pass: secretKey,
      },
      tls: {
        rejectUnauthorized: false
      }
    });

    const fromEmail = process.env.AWS_SES_FROM_EMAIL || 'noreply@jitoyouth.org';
    
    const mailOptions = {
      from: fromEmail,
      to: to,
      subject: subject,
      html: htmlContent,
      attachments: attachments || []
    };

    console.log('🔄 Trying SMTP fallback...');
    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Email sent via SMTP fallback:', result.messageId);
    return true;
    
  } catch (error) {
    console.error('❌ SMTP fallback also failed:', error);
    return false;
  }
}

// Main email function (matches P91 approach)
export async function sendEmail(to: string, subject: string, htmlContent: string, attachments?: any[]): Promise<boolean> {
  // Try AWS SES SDK first (primary method like P91)
  const sdkResult = await sendEmailWithSDK(to, subject, htmlContent);
  
  if (sdkResult) {
    return true;
  }
  
  // Try SMTP fallback
  console.log('🔄 Primary AWS SDK failed, trying SMTP fallback...');
  const smtpResult = await sendEmailWithSMTP(to, subject, htmlContent, attachments);
  
  return smtpResult;
}

export async function sendEventReminderEmail(to: string, fullName: string, reminderType: 'dayBefore' | 'sameDay', qrToken?: string): Promise<boolean> {
  let subject = '';
  let htmlContent = '';
  
  // Generate QR code if token provided
  let qrCodeSection = '';
  if (qrToken) {
    try {
      const qrCodeData = await QRCode.toDataURL(qrToken, {
        width: 200,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
      qrCodeSection = `
      <div style="text-align: center; background: white; padding: 20px; border-left: 5px solid #00f5ff; margin: 20px 0; border-radius: 8px;">
        <h4>🎫 Your Event Ticket</h4>
        <p>Bring this QR code for quick check-in:</p>
        <img src="${qrCodeData}" alt="Event Ticket QR Code" style="margin: 15px 0; border: 2px solid #ddd; border-radius: 8px; max-width: 200px; height: auto; display: block; margin-left: auto; margin-right: auto;" />
        <p style="font-size: 12px; color: #666;">Show this at the registration desk</p>
      </div>`;
    } catch (error) {
      console.error('QR code generation failed for reminder email:', error);
    }
  }
  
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
      <img src="cid:ignitelogo" alt="IGNITE Logo" style="max-width: 150px; height: auto; margin-bottom: 15px;" />
      <h1>🔥 IGNITE - Youth Conclave</h1>
      <p>Tomorrow is the BIG DAY!</p>
    </div>
    <div class="content">
      <h2>Hi ${fullName}!</h2>
      
      <div class="reminder-box">
        <h3>⏰ IGNITE is TOMORROW!</h3>
        <p>Get ready for an incredible day of networking, learning, and inspiration with fellow young entrepreneurs!</p>
      </div>

      <div class="checklist">
        <h4>✅ Final Checklist:</h4>
        <ul>
          <li>Print your ticket/QR code</li>
          <li>Arrive by 9:00 AM for registration</li>
          <li>Bring business cards for networking</li>
          <li>Charge your phone for the event app</li>
          <li>Dress professionally</li>
        </ul>
      </div>

      <p><strong>Venue:</strong> Tripura Vasini, Palace Grounds, Bangalore</p>
      <p><strong>Time:</strong> 9:00 AM - 6:00 PM</p>
      <p><strong>Date:</strong> September 7, 2025</p>
      <p><strong>Parking:</strong> Available on-site</p>

      ${qrCodeSection}

      <p>We can't wait to see you tomorrow! 🚀</p>
      
      <p>Best regards,<br>
      IGNITE Team<br>
      JITO Bangalore North</p>
    </div>
  </div>
</body>
</html>`;
  } else {
    subject = 'IGNITE TODAY - See You There!';
    htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #ff0080, #00f5ff); padding: 30px; text-align: center; color: white; }
    .content { padding: 30px; background: #f9f9f9; }
    .reminder-box { background: white; padding: 20px; border-left: 5px solid #00f5ff; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <img src="cid:ignitelogo" alt="IGNITE Logo" style="max-width: 150px; height: auto; margin-bottom: 15px;" />
      <h1>🔥 IGNITE - TODAY!</h1>
      <p>The day is HERE!</p>
    </div>
    <div class="content">
      <h2>Hi ${fullName}!</h2>
      
      <div class="reminder-box">
        <h3>🎉 IGNITE is TODAY!</h3>
        <p>The moment you've been waiting for is here! Join us for an amazing day of learning, networking, and inspiration.</p>
      </div>

      <p><strong>⏰ Starting in a few hours!</strong></p>
      <p><strong>📍 Venue:</strong> Tripura Vasini, Palace Grounds, Bangalore</p>
      <p><strong>🚪 Registration:</strong> Starts at 9:00 AM</p>
      <p><strong>🎯 Don't forget:</strong> Your QR code</p>

      ${qrCodeSection}

      <p>Looking forward to an incredible day together! 🌟</p>
      
      <p>See you soon,<br>
      IGNITE Team<br>
      JITO Bangalore North</p>
    </div>
  </div>
</body>
</html>`;
  }

  // Read Ignite logo file for attachment
  try {
    const fs = await import('fs').then(m => m.promises);
    const path = await import('path');
    const logoPath = path.join(process.cwd(), 'attached_assets', 'Ignite revised_ PNG_1755248292275.png');
    const logoBuffer = await fs.readFile(logoPath);
    const logoAttachment = {
      filename: 'ignite-logo.png',
      content: logoBuffer,
      cid: 'ignitelogo' // content id for embedding
    };
    
    return sendEmail(to, subject, htmlContent, [logoAttachment]);
  } catch (error) {
    console.error('Failed to attach logo to reminder email:', error);
    return sendEmail(to, subject, htmlContent);
  }
}