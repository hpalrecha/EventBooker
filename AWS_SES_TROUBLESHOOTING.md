# AWS SES Troubleshooting Guide

## Current Issue: SignatureDoesNotMatch - Updated Analysis

### Problem Identified
1. **Environment secret mismatch**: Environment has 43 chars, provided secret is 44 chars
2. **Replit secret not updated**: The new secret key may not be loaded in environment
3. **Credential type issue**: Using IAM Access Key instead of SES SMTP credentials
4. **Domain verification**: Domain jitoyouth.org may not be verified in AWS SES

### New Secret Key Provided
- Access Key: AKIA4JRGW6DN2QOBPEL6  
- Secret Key: BEwUA46mkkW7zyRShKIWQBRSenj0+fZ1S95zel/C/7UD (44 chars)
- Environment shows: 43 chars (mismatch indicates Replit secret needs manual update)

### Required AWS SES Setup Steps

#### 1. Verify Domain and Email
- Go to AWS SES Console → Verified identities
- Verify the domain: `jitoyouth.org`
- If in sandbox mode, also verify the email: `Ignite@jitoyouth.org`

#### 2. Generate Proper SMTP Credentials
- Go to AWS SES Console → SMTP settings
- Click "Create SMTP credentials"
- This generates specific SMTP username/password (different from IAM credentials)
- Download and use these credentials

#### 3. Check Sandbox Mode
- If AWS SES is in sandbox mode:
  - Can only send TO verified email addresses
  - Can only send FROM verified email addresses/domains
- To send to any email (like jaggi13js@gmail.com), request production access

#### 4. Regional Configuration
- Current region: ap-south-1 (Mumbai)
- SMTP endpoint: email-smtp.ap-south-1.amazonaws.com
- Ensure all SES resources are in the same region

### Next Steps
1. Clean up the leading space in AWS_SES_SMTP_USER secret
2. Verify that credentials are SMTP-specific (not IAM user credentials)  
3. Verify domain and email in AWS SES console
4. Test with a verified email address first

### Testing
Once fixed, test with:
```bash
curl -X POST http://localhost:5000/api/test-email \
  -H "Content-Type: application/json" \
  -d '{"email":"verified-email@jitoyouth.org"}'
```