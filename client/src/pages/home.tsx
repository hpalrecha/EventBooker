import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  Zap, 
  Network, 
  PartyPopper,
  Car,
  TrainFront,
  Wifi,
  ExternalLink,
  ChevronDown,
  Instagram,
  Linkedin,
  Twitter,
  Facebook,
  Mail,
  Phone
} from "lucide-react";
import RegistrationForm from "@/components/registration-form";
import { Confetti } from "@/components/confetti";

export default function Home() {
  const [showConfetti, setShowConfetti] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const scrollToRegister = () => {
    document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' });
  };

  const toggleFaq = (index: number) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  const faqs = [
    {
      question: "What is included in the registration fee?",
      answer: "Registration includes access to all sessions, networking breaks, lunch, conference materials, and the gala evening. Accommodation is available separately for those who need it."
    },
    {
      question: "Is there an age limit for participants?",
      answer: "Yes, this youth conclave is designed for participants aged 13-35 years. This ensures relevant content and networking opportunities for young entrepreneurs and professionals."
    },
    {
      question: "Can I get a refund if I can't attend?",
      answer: "Refund policy: Full refund available until 7 days before the event. 50% refund between 3-7 days before. No refunds within 3 days of the event due to catering and logistics commitments."
    },
    {
      question: "Will there be networking opportunities?",
      answer: "Absolutely! We have dedicated networking breaks, interactive sessions, and a gala evening designed specifically for participants to connect and build meaningful relationships."
    },
    {
      question: "Do I need to be a JITO member to attend?",
      answer: "No, the event is open to all young individuals aged 13-35. However, JITO members may receive special networking opportunities and information about joining the community."
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      {showConfetti && <Confetti />}
      
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/90 backdrop-blur-md z-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="text-2xl font-black text-bright-blue relative">
                IGNITE
                <div className="color-strip absolute -bottom-1 left-0 right-0"></div>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#about" className="text-gray-700 hover:text-bright-blue transition-colors font-bold" data-testid="nav-about">About</a>
              <a href="#speakers" className="text-gray-700 hover:text-bright-pink transition-colors font-bold" data-testid="nav-speakers">Speakers</a>
              <a href="#venue" className="text-gray-700 hover:text-bright-green transition-colors font-bold" data-testid="nav-venue">Venue</a>
              <a href="#faq" className="text-gray-700 hover:text-bright-orange transition-colors font-bold" data-testid="nav-faq">FAQ</a>
              <a href="/admin" className="text-gray-500 hover:text-gray-700 transition-colors text-sm font-medium" data-testid="nav-admin">Admin</a>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        {/* Geometric Background Elements */}
        <div className="geometric-bg w-96 h-96 top-10 -right-20 animate-float"></div>
        <div className="geometric-bg w-64 h-64 bottom-20 -left-10 animate-pulse-slow" style={{borderRadius: '20px'}}></div>
        <div className="geometric-bg w-48 h-48 top-1/3 left-1/4 animate-float" style={{animationDelay: '-2s', borderRadius: '30% 70% 70% 30% / 30% 30% 70% 70%'}}></div>
        
        <div className="relative z-10 text-center max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Main Title */}
          <h1 className="text-6xl sm:text-7xl md:text-8xl lg:text-9xl text-display mb-6" data-testid="hero-title">
            <span className="block text-bright-blue relative">
              IGNITE
              <div className="color-strip absolute -bottom-2 left-0 right-0 rounded-full"></div>
            </span>
            <span className="block text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-gray-800 text-bold mt-2">
              Youth Conclave
            </span>
          </h1>
          
          {/* Subtitle */}
          <div className="mb-8">
            <p className="text-xl md:text-2xl text-gray-600 font-semibold mb-2" data-testid="hero-organizer">
              Organized by JITO Bangalore North
            </p>
            <p className="text-2xl md:text-3xl font-bold text-bright-pink" data-testid="hero-tagline">
              Learn. Network. Ignite your journey.
            </p>
          </div>
          
          {/* Event Details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 max-w-4xl mx-auto">
            <Card className="bg-white shadow-pop border border-bright-blue/20 card-hover transition-all duration-300">
              <CardContent className="p-6 text-center">
                <Calendar className="text-3xl text-bright-blue mb-3 mx-auto" />
                <h3 className="font-bold text-gray-800 mb-1" data-testid="event-date-label">Date</h3>
                <p className="text-gray-600" data-testid="event-date">March 15, 2025</p>
              </CardContent>
            </Card>
            <Card className="bg-white shadow-pop border border-bright-pink/20 card-hover transition-all duration-300">
              <CardContent className="p-6 text-center">
                <Clock className="text-3xl text-bright-pink mb-3 mx-auto" />
                <h3 className="font-bold text-gray-800 mb-1" data-testid="event-time-label">Time</h3>
                <p className="text-gray-600" data-testid="event-time">9:00 AM - 6:00 PM</p>
              </CardContent>
            </Card>
            <Card className="bg-white shadow-pop border border-bright-green/20 card-hover transition-all duration-300">
              <CardContent className="p-6 text-center">
                <MapPin className="text-3xl text-bright-green mb-3 mx-auto" />
                <h3 className="font-bold text-gray-800 mb-1" data-testid="event-venue-label">Venue</h3>
                <p className="text-gray-600" data-testid="event-venue">Tripura Vasini, Palace Grounds</p>
              </CardContent>
            </Card>
          </div>
          
          {/* CTA Button */}
          <div className="space-y-4">
            <Button 
              onClick={scrollToRegister}
              className="bg-bright-pink text-white px-12 py-4 rounded-2xl text-xl font-black hover:shadow-bold hover:scale-105 transition-all duration-300 h-auto relative overflow-hidden"
              data-testid="button-register-cta"
            >
              Register Now - ₹299
              <div className="color-strip absolute bottom-0 left-0 right-0"></div>
            </Button>
            <p className="text-sm text-gray-500" data-testid="text-limited-seats">Limited seats available • Early bird pricing</p>
          </div>
        </div>
      </section>

      {/* Why Attend Section */}
      <section id="about" className="py-20 bg-gray-50 relative">
        <div className="geometric-bg w-72 h-72 top-10 right-10 animate-pulse-slow" style={{borderRadius: '30% 70% 20% 80%'}}></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-5xl md:text-6xl text-display text-bright-blue mb-6 relative" data-testid="heading-why-attend">
              Why Attend?
              <div className="color-strip absolute -bottom-1 left-0 right-0 rounded-full"></div>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto" data-testid="text-why-attend-description">
              Join hundreds of young entrepreneurs and professionals for a day of learning, networking, and inspiration.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="group bg-white rounded-3xl shadow-bright hover:shadow-bold transition-all duration-500 border-2 border-bright-blue/20 card-hover relative overflow-hidden">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-bright-blue rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 mx-auto relative">
                  <Users className="text-white text-2xl" />
                  <div className="absolute -bottom-1 left-0 right-0 h-1 bg-bright-pink"></div>
                </div>
                <h3 className="text-2xl text-bold text-gray-800 mb-4" data-testid="card-speakers-title">10+ Speakers</h3>
                <p className="text-gray-600 leading-relaxed" data-testid="card-speakers-description">Industry leaders and successful entrepreneurs sharing their journey and insights.</p>
              </CardContent>
              <div className="color-strip absolute bottom-0 left-0 right-0"></div>
            </Card>
            
            <Card className="group bg-white rounded-3xl shadow-bright hover:shadow-bold transition-all duration-500 border-2 border-bright-pink/20 card-hover relative overflow-hidden">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-bright-pink rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 mx-auto relative">
                  <Zap className="text-white text-2xl" />
                  <div className="absolute -bottom-1 left-0 right-0 h-1 bg-bright-green"></div>
                </div>
                <h3 className="text-2xl text-bold text-gray-800 mb-4" data-testid="card-sessions-title">Power-Packed Sessions</h3>
                <p className="text-gray-600 leading-relaxed" data-testid="card-sessions-description">Interactive workshops and sessions designed to accelerate your personal and professional growth.</p>
              </CardContent>
              <div className="color-strip absolute bottom-0 left-0 right-0"></div>
            </Card>
            
            <Card className="group bg-white rounded-3xl shadow-bright hover:shadow-bold transition-all duration-500 border-2 border-bright-green/20 card-hover relative overflow-hidden">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-bright-green rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 mx-auto relative">
                  <Network className="text-white text-2xl" />
                  <div className="absolute -bottom-1 left-0 right-0 h-1 bg-bright-orange"></div>
                </div>
                <h3 className="text-2xl text-bold text-gray-800 mb-4" data-testid="card-network-title">Network with the Best</h3>
                <p className="text-gray-600 leading-relaxed" data-testid="card-network-description">Connect with like-minded individuals and build meaningful relationships that last.</p>
              </CardContent>
              <div className="color-strip absolute bottom-0 left-0 right-0"></div>
            </Card>
            
            <Card className="group bg-white rounded-3xl shadow-bright hover:shadow-bold transition-all duration-500 border-2 border-bright-orange/20 card-hover relative overflow-hidden">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-bright-orange rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 mx-auto relative">
                  <PartyPopper className="text-white text-2xl" />
                  <div className="absolute -bottom-1 left-0 right-0 h-1 bg-bright-purple"></div>
                </div>
                <h3 className="text-2xl text-bold text-gray-800 mb-4" data-testid="card-gala-title">Gala Evening</h3>
                <p className="text-gray-600 leading-relaxed" data-testid="card-gala-description">End the day with entertainment, dinner, and celebration with fellow attendees.</p>
              </CardContent>
              <div className="color-strip absolute bottom-0 left-0 right-0"></div>
            </Card>
          </div>
        </div>
      </section>

      {/* Speakers Section */}
      <section id="speakers" className="py-20 bg-white relative">
        <div className="geometric-bg w-96 h-96 bottom-10 left-10 animate-float" style={{borderRadius: '40% 60% 30% 70%'}}></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-5xl md:text-6xl text-display text-bright-green mb-6 relative" data-testid="heading-speakers">
              Featured Speakers
              <div className="color-strip absolute -bottom-1 left-0 right-0 rounded-full"></div>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto" data-testid="text-speakers-description">
              Learn from industry pioneers who have built successful ventures and transformed lives.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="group bg-gradient-to-br from-gray-50 to-gray-100 rounded-3xl hover:shadow-2xl transition-all duration-500 card-glow">
              <CardContent className="p-8 text-center">
                <div className="w-32 h-32 bg-gradient-to-br from-neon-blue to-neon-pink rounded-full mx-auto mb-6 flex items-center justify-center">
                  <Users className="text-white text-4xl" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2" data-testid="speaker-1-name">Speaker TBD</h3>
                <Badge className="mb-4 bg-neon-pink/10 text-neon-pink" data-testid="speaker-1-role">Entrepreneur & Investor</Badge>
                <p className="text-gray-600" data-testid="speaker-1-description">Industry expert with 15+ years of experience building successful startups.</p>
              </CardContent>
            </Card>
            
            <Card className="group bg-gradient-to-br from-gray-50 to-gray-100 rounded-3xl hover:shadow-2xl transition-all duration-500 card-glow">
              <CardContent className="p-8 text-center">
                <div className="w-32 h-32 bg-gradient-to-br from-neon-pink to-neon-green rounded-full mx-auto mb-6 flex items-center justify-center">
                  <Users className="text-white text-4xl" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2" data-testid="speaker-2-name">Speaker TBD</h3>
                <Badge className="mb-4 bg-neon-green/10 text-neon-green" data-testid="speaker-2-role">Tech Innovator</Badge>
                <p className="text-gray-600" data-testid="speaker-2-description">Leading technology transformation across multiple industries and sectors.</p>
              </CardContent>
            </Card>
            
            <Card className="group bg-gradient-to-br from-gray-50 to-gray-100 rounded-3xl hover:shadow-2xl transition-all duration-500 card-glow md:col-span-2 lg:col-span-1">
              <CardContent className="p-8 text-center">
                <div className="w-32 h-32 bg-gradient-to-br from-neon-green to-neon-orange rounded-full mx-auto mb-6 flex items-center justify-center">
                  <Users className="text-white text-4xl" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2" data-testid="speaker-3-name">Speaker TBD</h3>
                <Badge className="mb-4 bg-neon-orange/10 text-neon-orange" data-testid="speaker-3-role">Social Impact Leader</Badge>
                <p className="text-gray-600" data-testid="speaker-3-description">Driving positive change through innovative social entrepreneurship initiatives.</p>
              </CardContent>
            </Card>
          </div>
          
          <div className="text-center mt-12">
            <p className="text-lg text-gray-600" data-testid="text-more-speakers">And many more exciting speakers to be announced!</p>
          </div>
        </div>
      </section>

      {/* Registration Section */}
      <section id="register" className="py-20 bg-gray-50 relative">
        <div className="geometric-bg w-64 h-64 top-20 right-20 animate-pulse-slow" style={{borderRadius: '20px'}}></div>
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-5xl md:text-6xl text-display text-bright-pink mb-6 relative" data-testid="heading-register">
              Register Now
              <div className="color-strip absolute -bottom-1 left-0 right-0 rounded-full"></div>
            </h2>
            <p className="text-xl text-gray-600" data-testid="text-register-description">
              Secure your spot at Bangalore's most exciting youth event
            </p>
          </div>
          
          <RegistrationForm onSuccess={() => setShowConfetti(true)} />
        </div>
      </section>

      {/* Venue Section */}
      <section id="venue" className="py-20 bg-white relative">
        <div className="geometric-bg w-80 h-80 top-20 left-20 animate-float" style={{borderRadius: '60% 40% 30% 70%'}}></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-5xl md:text-6xl text-display text-bright-purple mb-6 relative" data-testid="heading-venue">
              Venue
              <div className="color-strip absolute -bottom-1 left-0 right-0 rounded-full"></div>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto" data-testid="text-venue-description">
              Join us at one of Bangalore's most prestigious venues
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-3xl font-bold text-gray-800 mb-6" data-testid="venue-name">Tripura Vasini, Palace Grounds</h3>
              <div className="space-y-4 mb-8">
                <div className="flex items-center">
                  <MapPin className="text-bright-pink text-xl mr-4" />
                  <span className="text-gray-700" data-testid="venue-address">Palace Grounds, Bengaluru, Karnataka 560080</span>
                </div>
                <div className="flex items-center">
                  <Car className="text-bright-blue text-xl mr-4" />
                  <span className="text-gray-700" data-testid="venue-parking">Ample parking available</span>
                </div>
                <div className="flex items-center">
                  <TrainFront className="text-bright-green text-xl mr-4" />
                  <span className="text-gray-700" data-testid="venue-metro">Easy metro connectivity</span>
                </div>
                <div className="flex items-center">
                  <Wifi className="text-bright-orange text-xl mr-4" />
                  <span className="text-gray-700" data-testid="venue-wifi">High-speed WiFi throughout</span>
                </div>
              </div>
              <Card className="bg-white border border-bright-blue/20 rounded-2xl shadow-pop">
                <CardContent className="p-6">
                  <h4 className="font-bold text-gray-800 mb-3" data-testid="venue-directions-title">Getting There</h4>
                  <p className="text-gray-600 mb-4" data-testid="venue-directions-description">Palace Grounds is easily accessible by metro, bus, and private transport. Detailed directions will be shared with registered participants.</p>
                  <Button variant="link" className="text-bright-blue font-semibold hover:text-bright-pink transition-colors p-0" data-testid="button-google-maps">
                    <ExternalLink className="mr-2 h-4 w-4" />
                    View on Google Maps
                  </Button>
                </CardContent>
              </Card>
            </div>
            
            <div>
              <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                <img 
                  src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=600" 
                  alt="Palace Grounds venue exterior showing modern event facilities" 
                  className="w-full h-96 object-cover"
                  data-testid="img-venue"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 bg-gray-50 relative">
        <div className="geometric-bg w-56 h-56 bottom-20 right-20 animate-pulse-slow" style={{borderRadius: '30% 70% 70% 30%'}}></div>
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-5xl md:text-6xl text-display text-bright-orange mb-6 relative" data-testid="heading-faq">
              FAQ
              <div className="color-strip absolute -bottom-1 left-0 right-0 rounded-full"></div>
            </h2>
            <p className="text-xl text-gray-600" data-testid="text-faq-description">
              Everything you need to know about the event
            </p>
          </div>
          
          <div className="space-y-6">
            {faqs.map((faq, index) => (
              <Card key={index} className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300">
                <CardContent className="p-0">
                  <button 
                    className="w-full p-6 text-left"
                    onClick={() => toggleFaq(index)}
                    data-testid={`button-faq-${index}`}
                  >
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-semibold text-gray-800" data-testid={`faq-question-${index}`}>{faq.question}</h3>
                      <ChevronDown 
                        className={`text-bright-blue transition-transform duration-300 ${
                          expandedFaq === index ? 'rotate-180' : ''
                        }`} 
                      />
                    </div>
                    {expandedFaq === index && (
                      <div className="mt-4 text-gray-600" data-testid={`faq-answer-${index}`}>
                        <p>{faq.answer}</p>
                      </div>
                    )}
                  </button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Organized By Section */}
      <section className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-black text-gray-800 mb-12" data-testid="heading-organized-by">Organized By</h2>
          <div className="flex flex-col items-center space-y-8">
            <Card className="bg-white border border-bright-blue/20 rounded-3xl max-w-2xl shadow-pop">
              <CardContent className="p-12">
                <div className="w-32 h-32 bg-bright-blue rounded-full mx-auto mb-6 flex items-center justify-center">
                  <span className="text-white font-black text-3xl" data-testid="jito-logo">JITO</span>
                </div>
                <h3 className="text-3xl font-bold text-gray-800 mb-4" data-testid="jito-chapter">JITO Bangalore North</h3>
                <p className="text-lg text-gray-600 leading-relaxed" data-testid="jito-description">
                  Jain International Trade Organisation (JITO) is a global network of successful Jain entrepreneurs and professionals committed to business excellence and community development. JITO Bangalore North chapter actively promotes entrepreneurship and provides mentorship to young business leaders.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="text-3xl font-black text-bright-blue mb-4 relative" data-testid="footer-logo">
                IGNITE
                <div className="color-strip absolute -bottom-1 left-0 right-0"></div>
              </div>
              <p className="text-gray-400 mb-6" data-testid="footer-tagline">
                Join Bangalore's most exciting youth conclave and ignite your entrepreneurial journey.
              </p>
              <div className="flex space-x-4">
                <Instagram className="text-bright-pink text-2xl hover:scale-110 transition-transform cursor-pointer" data-testid="social-instagram" />
                <Linkedin className="text-bright-blue text-2xl hover:scale-110 transition-transform cursor-pointer" data-testid="social-linkedin" />
                <Twitter className="text-bright-green text-2xl hover:scale-110 transition-transform cursor-pointer" data-testid="social-twitter" />
                <Facebook className="text-bright-orange text-2xl hover:scale-110 transition-transform cursor-pointer" data-testid="social-facebook" />
              </div>
            </div>
            
            <div>
              <h4 className="text-xl font-bold mb-4" data-testid="footer-contact-title">Contact Info</h4>
              <div className="space-y-3 text-gray-400">
                <p data-testid="footer-email"><Mail className="inline mr-3" />info@jitobangalorenorth.org</p>
                <p data-testid="footer-phone"><Phone className="inline mr-3" />+91 9876543210</p>
                <p data-testid="footer-location"><MapPin className="inline mr-3" />Bangalore, Karnataka</p>
              </div>
            </div>
            
            <div>
              <h4 className="text-xl font-bold mb-4" data-testid="footer-event-title">Event Details</h4>
              <div className="space-y-3 text-gray-400">
                <p data-testid="footer-event-date"><Calendar className="inline mr-3" />March 15, 2025</p>
                <p data-testid="footer-event-time"><Clock className="inline mr-3" />9:00 AM - 6:00 PM</p>
                <p data-testid="footer-event-venue"><MapPin className="inline mr-3" />Tripura Vasini, Palace Grounds</p>
                <p data-testid="footer-event-price"><span className="inline-block w-6 mr-3">₹</span>₹299 Early Bird</p>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
            <p data-testid="footer-copyright">&copy; 2024 JITO Bangalore North. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
