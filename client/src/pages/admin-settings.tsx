import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

export default function AdminSettings() {
  const { toast } = useToast();
  const [isTesting, setIsTesting] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);

  const handleTestEmail = async () => {
    setIsTesting(true);

    try {
      const response = await fetch('/api/test-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'jaggi13js@gmail.com' })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        toast({
          title: "Test Email Sent!",
          description: `Successfully sent test email to jaggi13js@gmail.com`
        });
      } else {
        toast({
          title: "Test Failed",
          description: result.message || "Email test failed",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Test Failed",
        description: "Could not send test email",
        variant: "destructive"
      });
    } finally {
      setIsTesting(false);
    }
  };

  const checkEmailStatus = async () => {
    setIsCheckingStatus(true);
    try {
      const response = await fetch('/api/email-status');
      const result = await response.json();
      
      toast({
        title: "Email Configuration Status",
        description: result.message,
        variant: result.configured ? "default" : "destructive"
      });
    } catch (error) {
      toast({
        title: "Status Check Failed",
        description: "Could not check email configuration",
        variant: "destructive"
      });
    } finally {
      setIsCheckingStatus(false);
    }
  };

  return (
    <div className="container mx-auto py-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Admin Settings</h1>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>AWS SES Email Configuration</CardTitle>
            <CardDescription>
              Email credentials are managed through environment variables for security
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-semibold mb-2">Configuration Status:</h4>
                <p className="text-sm text-muted-foreground mb-4">
                  AWS SES credentials are configured via environment variables. Contact your system administrator to update credentials.
                </p>
                
                <Button 
                  onClick={checkEmailStatus}
                  disabled={isCheckingStatus}
                  variant="outline"
                  data-testid="button-check-status"
                >
                  {isCheckingStatus ? 'Checking...' : 'Check Configuration Status'}
                </Button>
              </div>

              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <h4 className="font-semibold mb-2 text-amber-800">AWS SES Setup Requirements:</h4>
                <ul className="text-sm space-y-1 text-amber-700">
                  <li>1. Verify domain: jitoyouth.org in AWS SES console</li>
                  <li>2. Generate SMTP credentials (not IAM keys)</li>
                  <li>3. Configure environment variables with correct values</li>
                  <li>4. Remove any leading/trailing spaces from credentials</li>
                  <li>5. If in sandbox mode, verify recipient emails</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Test Email</CardTitle>
            <CardDescription>
              Send a test email to verify the configuration
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={handleTestEmail} 
              disabled={isTesting}
              data-testid="button-test-email"
            >
              {isTesting ? 'Sending...' : 'Send Test Email to jaggi13js@gmail.com'}
            </Button>

            <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-semibold mb-2 text-blue-800">How to Fix Email Issues:</h4>
              <ul className="text-sm space-y-1 text-blue-700">
                <li>1. Update secrets in Replit - remove leading spaces from credentials</li>
                <li>2. Use proper SES SMTP credentials (not IAM access keys)</li>
                <li>3. Verify domain jitoyouth.org in AWS SES console</li>
                <li>4. If in sandbox mode, verify recipient email addresses</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}