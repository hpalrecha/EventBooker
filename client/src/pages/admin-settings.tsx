import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';

export default function AdminSettings() {
  const { toast } = useToast();
  const [isUpdating, setIsUpdating] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [credentials, setCredentials] = useState({
    host: '',
    user: '',
    password: '',
    fromEmail: ''
  });

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);

    try {
      const response = await fetch('/api/admin/update-email-credentials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials)
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "AWS SES credentials updated successfully"
        });
        // Clear form
        setCredentials({ host: '', user: '', password: '', fromEmail: '' });
      } else {
        throw new Error('Failed to update credentials');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update credentials",
        variant: "destructive"
      });
    } finally {
      setIsUpdating(false);
    }
  };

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

  return (
    <div className="container mx-auto py-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Admin Settings</h1>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>AWS SES Email Configuration</CardTitle>
            <CardDescription>
              Update AWS SES SMTP credentials for email notifications
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleUpdateCredentials} className="space-y-4">
              <div>
                <Label htmlFor="host">SMTP Host</Label>
                <Input
                  id="host"
                  type="text"
                  placeholder="email-smtp.ap-south-1.amazonaws.com"
                  value={credentials.host}
                  onChange={(e) => setCredentials({ ...credentials, host: e.target.value.trim() })}
                  data-testid="input-smtp-host"
                />
              </div>

              <div>
                <Label htmlFor="user">SMTP Username</Label>
                <Input
                  id="user"
                  type="text"
                  placeholder="AKIA..."
                  value={credentials.user}
                  onChange={(e) => setCredentials({ ...credentials, user: e.target.value.trim() })}
                  data-testid="input-smtp-user"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Use SMTP credentials from AWS SES (not IAM access keys)
                </p>
              </div>

              <div>
                <Label htmlFor="password">SMTP Password</Label>
                <Textarea
                  id="password"
                  placeholder="Generated SMTP password from AWS SES"
                  value={credentials.password}
                  onChange={(e) => setCredentials({ ...credentials, password: e.target.value.trim() })}
                  rows={3}
                  data-testid="input-smtp-password"
                />
              </div>

              <div>
                <Label htmlFor="fromEmail">From Email</Label>
                <Input
                  id="fromEmail"
                  type="email"
                  placeholder="Ignite@jitoyouth.org"
                  value={credentials.fromEmail}
                  onChange={(e) => setCredentials({ ...credentials, fromEmail: e.target.value.trim() })}
                  data-testid="input-from-email"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Must be verified in AWS SES console
                </p>
              </div>

              <Button 
                type="submit" 
                disabled={isUpdating}
                data-testid="button-update-credentials"
              >
                {isUpdating ? 'Updating...' : 'Update Credentials'}
              </Button>
            </form>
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

            <div className="mt-4 p-4 bg-muted rounded-lg">
              <h4 className="font-semibold mb-2">AWS SES Setup Requirements:</h4>
              <ul className="text-sm space-y-1">
                <li>1. Verify domain: jitoyouth.org in AWS SES console</li>
                <li>2. Generate SMTP credentials (not IAM keys)</li>
                <li>3. If in sandbox mode, verify recipient emails</li>
                <li>4. Ensure SES is in ap-south-1 region</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}