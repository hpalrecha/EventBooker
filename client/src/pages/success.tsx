import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Download, Calendar, ArrowLeft } from "lucide-react";
import { Confetti } from "@/components/confetti";
import type { Registration } from "@shared/schema";

export default function Success() {
  const [, setLocation] = useLocation();
  const [showConfetti, setShowConfetti] = useState(true);
  
  // Get registration ID from URL params
  const urlParams = new URLSearchParams(window.location.search);
  const registrationId = urlParams.get('reg');

  const { data: registration, isLoading, error } = useQuery<Registration>({
    queryKey: ['/api/registration', registrationId],
    enabled: !!registrationId,
  });

  useEffect(() => {
    if (!registrationId) {
      setLocation('/');
    }
  }, [registrationId, setLocation]);

  useEffect(() => {
    // Hide confetti after 5 seconds
    const timer = setTimeout(() => setShowConfetti(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  const downloadBadge = () => {
    if (registration) {
      window.open(`/api/badge/${registration.id}`, '_blank');
    }
  };

  const addToCalendar = () => {
    // Generate ICS file content
    const event = {
      title: 'Ignite – Youth Conclave',
      description: 'Join us for an exciting day of learning, networking, and inspiration at JITO Bangalore North Youth Conclave.',
      location: 'Tripura Vasini, Palace Grounds, Bengaluru, Karnataka 560080',
      startDate: '20250315T033000Z', // March 15, 2025, 9:00 AM IST (UTC+5:30)
      endDate: '20250315T123000Z',   // March 15, 2025, 6:00 PM IST
    };

    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//JITO Bangalore North//Ignite Youth Conclave//EN
BEGIN:VEVENT
UID:ignite-youth-conclave-2025@jitobangalorenorth.org
DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z
DTSTART:${event.startDate}
DTEND:${event.endDate}
SUMMARY:${event.title}
DESCRIPTION:${event.description}
LOCATION:${event.location}
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ignite-youth-conclave.ics';
    link.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" data-testid="loading-success">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-neon-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your registration details...</p>
        </div>
      </div>
    );
  }

  if (error || !registration) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" data-testid="error-success">
        <Card className="max-w-md w-full mx-4">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-red-500 text-2xl">!</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Registration Not Found</h2>
            <p className="text-gray-600 mb-6">We couldn't find your registration details. Please try again or contact support.</p>
            <Button onClick={() => setLocation('/')} data-testid="button-back-home">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-16 px-4">
      {showConfetti && <Confetti />}
      
      <div className="max-w-4xl mx-auto">
        {/* Back to Home */}
        <Button 
          variant="ghost" 
          onClick={() => setLocation('/')} 
          className="mb-8"
          data-testid="button-back-home-success"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Button>

        {/* Success Card */}
        <Card className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          <CardContent className="p-12">
            <div className="text-center">
              {/* Success Icon */}
              <div className="w-24 h-24 bg-gradient-to-r from-neon-green to-neon-blue rounded-full mx-auto mb-8 flex items-center justify-center">
                <CheckCircle className="text-white text-4xl" />
              </div>

              {/* Title */}
              <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-neon-green to-neon-pink mb-6" data-testid="heading-success">
                Registration Successful!
              </h1>
              
              <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto" data-testid="text-success-message">
                Thank you for registering for Ignite – Youth Conclave. Your ticket has been generated successfully and payment has been confirmed.
              </p>

              {/* Registration Details */}
              <Card className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl mb-12 max-w-2xl mx-auto">
                <CardContent className="p-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                    <div>
                      <span className="text-sm text-gray-500">Name:</span>
                      <p className="font-semibold text-lg" data-testid="text-participant-name">{registration.fullName}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Ticket ID:</span>
                      <p className="font-semibold text-lg" data-testid="text-ticket-code">{registration.ticketCode}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Email:</span>
                      <p className="font-semibold text-lg" data-testid="text-participant-email">{registration.email}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Payment:</span>
                      <Badge className="bg-green-100 text-green-800" data-testid="status-payment">
                        ✓ Confirmed
                      </Badge>
                    </div>
                    <div className="md:col-span-2">
                      <span className="text-sm text-gray-500">JITO Status:</span>
                      <p className="font-semibold" data-testid="text-jito-status">{registration.jitoMemberStatus}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
                <Button 
                  onClick={downloadBadge}
                  className="bg-gradient-to-r from-neon-blue to-neon-pink text-white px-8 py-4 rounded-xl font-semibold hover:scale-105 transition-transform h-auto"
                  data-testid="button-download-badge"
                >
                  <Download className="mr-2 h-5 w-5" />
                  Download Badge (PDF)
                </Button>
                <Button 
                  onClick={addToCalendar}
                  className="bg-gradient-to-r from-neon-green to-neon-orange text-white px-8 py-4 rounded-xl font-semibold hover:scale-105 transition-transform h-auto"
                  data-testid="button-add-calendar"
                >
                  <Calendar className="mr-2 h-5 w-5" />
                  Add to Calendar
                </Button>
              </div>

              {/* Event Details Reminder */}
              <Card className="bg-gradient-to-r from-neon-blue/10 to-neon-pink/10 rounded-2xl max-w-3xl mx-auto">
                <CardContent className="p-6">
                  <h3 className="font-bold text-gray-800 mb-4" data-testid="heading-event-reminder">Event Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="text-center">
                      <p className="font-semibold text-gray-800">Date</p>
                      <p className="text-gray-600" data-testid="reminder-date">March 15, 2025</p>
                    </div>
                    <div className="text-center">
                      <p className="font-semibold text-gray-800">Time</p>
                      <p className="text-gray-600" data-testid="reminder-time">9:00 AM - 6:00 PM</p>
                    </div>
                    <div className="text-center">
                      <p className="font-semibold text-gray-800">Venue</p>
                      <p className="text-gray-600" data-testid="reminder-venue">Tripura Vasini, Palace Grounds</p>
                    </div>
                  </div>
                  <div className="mt-4 p-4 bg-white/50 rounded-xl">
                    <p className="text-sm text-gray-600" data-testid="text-next-steps">
                      <strong>Next Steps:</strong> Please download your badge and bring it (digital or printed) to the event for check-in. 
                      A confirmation email with detailed directions and event schedule has been sent to your registered email address.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
