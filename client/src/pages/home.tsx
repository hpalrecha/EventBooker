import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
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
  Phone,
  Menu,
  X
} from "lucide-react";
import RegistrationForm from "@/components/registration-form";
import { Confetti } from "@/components/confetti";
import { PosterWall } from "@/components/PosterWall";
import { apiRequest } from "@/lib/queryClient";
import jitoYouthLogo from "@assets/JITO Youth_1755247556128.jpg";
import jitoBengaluruNorthLogo from "@assets/JITO Bengaluru North_1755247556127.jpg";
import jitoKkgLogo from "@assets/JITO KKG_1755247556128.jpg";
import igniteLogo from "@assets/Ignite revised_ PNG_1755248292275.png";
import jitoFavicon from "@assets/jito_favicon_new.png";
import shrenikImage from "@assets/shrenik_godawat.jpg";
import divyaImage from "@assets/divya_rao.jpg";
import priyankImage from "@assets/priyank_kharge.jpg";
import sarthakImage from "@assets/WhatsApp Image 2025-08-26 at 17.44.04_1756211401042.jpeg";
import ankushImage from "@assets/Ankush_Sabharwal_1756975788418.webp";
import ashishImage from "@assets/Ashish Solanki_1756975788420.png";
import harshitImage from "@assets/Harshit_Chajjed_1756975788421.jpg";
import jinalImage from "@assets/Jinal Modi_1756975788421.jpg";
import comicArvindImage from "@assets/Comic Arvind_1756975788420.jpg";

interface PricingSettings {
  earlyBirdEnabled: boolean;
  earlyBirdPrice: number;
  regularPrice: number;
}

export default function Home() {
  const [showConfetti, setShowConfetti] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Get pricing settings
  const { data: pricingSettings } = useQuery<PricingSettings>({
    queryKey: ['pricing-settings'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/pricing');
      return response.json();
    }
  });

  const scrollToRegister = () => {
    document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' });
  };

  const toggleFaq = (index: number) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  // Scroll animation observer
  useEffect(() => {
    const animateOnScroll = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate');
        }
      });
    };

    const observer = new IntersectionObserver(animateOnScroll, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    // Observe all animation elements
    const elements = document.querySelectorAll('.fade-in-up, .fade-in-left, .fade-in-right');
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const faqs = [
    {
      question: "What is included in the registration fee?",
      answer: "Registration includes access to all sessions, networking breaks, breakfast, conference materials, and the gala evening. Accommodation is available separately for those who need it."
    },
    {
      question: "Is there an age limit for participants?",
      answer: "Yes, this youth conclave is designed for participants aged 18-36 years. This ensures relevant content and networking opportunities for young entrepreneurs and professionals."
    },
    {
      question: "Do I need to be a JITO member to attend?",
      answer: "Open to all Jain youth."
    },
    {
      question: "Can I register on the day of the event?",
      answer: "Yes, we have limited on-the-spot registrations, but we recommend registering in advance to secure your spot."
    },
    {
      question: "Can I re-enter the event after stepping out?",
      answer: "Yes, re-entry is allowed. Just make sure to keep your event badge with you at all times."
    },
    {
      question: "Will there be parking available at the venue?",
      answer: "Yes, there is designated parking at Palace Grounds — first-come, first-served basis."
    },
    {
      question: "Will there be opportunities to network with other attendees?",
      answer: "Absolutely. Networking is at the heart of JITO Ignite, and you'll have dedicated networking breaks plus our Gala Evening."
    },
    {
      question: "What's the dress code for the event?",
      answer: "Business or smart casuals — we encourage a professional yet comfortable look."
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      {showConfetti && <Confetti />}
      
      {/* Modern Navigation */}
      <nav className="fixed top-0 w-full bg-white border-b-4 border-black z-50">
        <div className="accent-bar"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center">
              <div className="text-3xl font-black text-black text-display">
                IGNITE 2025
              </div>
              <div className="ml-2 w-2 h-2 bg-electric-blue"></div>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#about" className="text-black hover:text-electric-blue transition-colors font-bold text-mono uppercase text-sm" data-testid="nav-about">About</a>
              <a href="#speakers" className="text-black hover:text-hot-pink transition-colors font-bold text-mono uppercase text-sm" data-testid="nav-speakers">Speakers</a>
              <a href="#venue" className="text-black hover:text-neon-green transition-colors font-bold text-mono uppercase text-sm" data-testid="nav-venue">Venue</a>
              <a href="#faq" className="text-black hover:text-cyber-yellow transition-colors font-bold text-mono uppercase text-sm" data-testid="nav-faq">FAQ</a>
              <Button 
                onClick={scrollToRegister}
                className="bg-electric-blue text-black hover:bg-electric-blue/90 font-bold px-6 py-2"
                data-testid="nav-register-button"
              >
                REGISTER NOW
              </Button>
            </div>
            
            {/* Mobile menu button */}
            <div className="md:hidden">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-black"
                data-testid="mobile-menu-button"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </Button>
            </div>
          </div>
        </div>
        
        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t-4 border-black">
            <div className="px-4 py-6 space-y-4">
              <a 
                href="#about" 
                className="block text-black hover:text-electric-blue font-bold text-mono uppercase text-sm py-2"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="mobile-nav-about"
              >
                About
              </a>
              <a 
                href="#speakers" 
                className="block text-black hover:text-hot-pink font-bold text-mono uppercase text-sm py-2"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="mobile-nav-speakers"
              >
                Speakers
              </a>
              <a 
                href="#venue" 
                className="block text-black hover:text-neon-green font-bold text-mono uppercase text-sm py-2"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="mobile-nav-venue"
              >
                Venue
              </a>
              <a 
                href="#faq" 
                className="block text-black hover:text-cyber-yellow font-bold text-mono uppercase text-sm py-2"
                onClick={() => setMobileMenuOpen(false)}
                data-testid="mobile-nav-faq"
              >
                FAQ
              </a>
              <Button 
                onClick={() => {
                  scrollToRegister();
                  setMobileMenuOpen(false);
                }}
                className="bg-electric-blue text-black hover:bg-electric-blue/90 font-bold px-6 py-3 w-full"
                data-testid="mobile-nav-register-button"
              >
                REGISTER NOW
              </Button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section - Brutalist Modern */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20 bg-white">
        <PosterWall variant="hero" />
        
        {/* Enhanced Decorative Elements */}
        {/* Left side elements */}
        <div className="absolute top-1/4 left-4 md:left-8 w-20 h-20 border-4 border-electric-blue opacity-30 animate-pulse"></div>
        <div className="absolute top-1/3 left-16 md:left-32 w-8 h-8 bg-hot-pink opacity-40 rotate-45 animate-bounce"></div>
        <div className="absolute top-1/2 left-8 md:left-16 w-6 h-24 bg-neon-green opacity-25"></div>
        <div className="absolute bottom-1/3 left-12 md:left-24 w-12 h-12 bg-neon-green opacity-20 rotate-45"></div>
        <div className="absolute bottom-1/4 left-2 md:left-6 w-16 h-4 bg-cyber-yellow opacity-30"></div>
        <div className="absolute bottom-1/5 left-20 md:left-40 w-10 h-10 border-2 border-deep-purple opacity-25 rounded-full animate-pulse"></div>
        
        {/* Right side elements */}
        <div className="absolute top-1/2 right-8 md:right-16 w-16 h-16 border-4 border-hot-pink opacity-40 animate-bounce"></div>
        <div className="absolute top-1/4 right-12 md:right-24 w-6 h-20 bg-electric-blue opacity-30 rotate-12"></div>
        <div className="absolute top-1/3 right-4 md:right-8 w-14 h-14 border-3 border-neon-green opacity-20 rotate-45"></div>
        <div className="absolute bottom-1/4 right-12 md:right-24 w-24 h-24 border-4 border-cyber-yellow opacity-30 rounded-full"></div>
        <div className="absolute bottom-1/3 right-6 md:right-12 w-8 h-8 bg-deep-purple opacity-35 rotate-45 animate-pulse"></div>
        <div className="absolute bottom-1/5 right-20 md:right-40 w-4 h-16 bg-hot-pink opacity-25 rotate-12"></div>
        
        {/* Top scattered elements */}
        <div className="absolute top-16 left-1/4 w-6 h-6 bg-electric-blue opacity-20 rotate-45"></div>
        <div className="absolute top-20 right-1/3 w-8 h-8 border-2 border-hot-pink opacity-25 rounded-full"></div>
        <div className="absolute top-24 left-1/3 w-4 h-12 bg-neon-green opacity-20"></div>
        <div className="absolute top-32 right-1/4 w-10 h-2 bg-cyber-yellow opacity-30"></div>
        
        {/* Bottom scattered elements */}
        <div className="absolute bottom-16 left-1/4 w-12 h-12 border-2 border-deep-purple opacity-20 rotate-45"></div>
        <div className="absolute bottom-20 right-1/3 w-6 h-16 bg-electric-blue opacity-25 rotate-12"></div>
        <div className="absolute bottom-24 left-1/3 w-8 h-8 bg-hot-pink opacity-20 rounded-full animate-pulse"></div>
        <div className="absolute bottom-32 right-1/4 w-14 h-4 bg-neon-green opacity-25 rotate-45"></div>
        
        {/* Center background patterns */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 border border-gray-200 opacity-10 rotate-45"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 border border-gray-300 opacity-15 rotate-12"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 border border-gray-400 opacity-20 rounded-full"></div>
        
        {/* Additional floating elements */}
        <div className="absolute top-40 left-1/5 w-3 h-3 bg-electric-blue opacity-30 rounded-full animate-pulse"></div>
        <div className="absolute top-60 right-1/5 w-5 h-5 bg-hot-pink opacity-25 rotate-45"></div>
        <div className="absolute top-80 left-2/3 w-2 h-8 bg-neon-green opacity-20"></div>
        <div className="absolute top-96 right-2/5 w-6 h-2 bg-cyber-yellow opacity-35"></div>
        
        {/* Animated geometric lines */}
        <div className="absolute top-1/4 left-0 w-full h-px bg-gradient-to-r from-transparent via-electric-blue to-transparent opacity-20 animate-pulse"></div>
        <div className="absolute bottom-1/4 left-0 w-full h-px bg-gradient-to-r from-transparent via-hot-pink to-transparent opacity-15 animate-pulse"></div>
        
        {/* Corner accent elements */}
        <div className="absolute top-8 left-8 w-12 h-12 border-l-4 border-t-4 border-electric-blue opacity-25"></div>
        <div className="absolute top-8 right-8 w-12 h-12 border-r-4 border-t-4 border-hot-pink opacity-25"></div>
        <div className="absolute bottom-8 left-8 w-12 h-12 border-l-4 border-b-4 border-neon-green opacity-25"></div>
        <div className="absolute bottom-8 right-8 w-12 h-12 border-r-4 border-b-4 border-cyber-yellow opacity-25"></div>
        
        {/* Dynamic grid pattern */}
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <div className="grid grid-cols-12 grid-rows-12 h-full w-full">
            <div className="col-span-2 row-span-2 border border-gray-400"></div>
            <div className="col-start-4 col-span-2 row-span-3 border border-gray-300"></div>
            <div className="col-start-7 row-start-2 col-span-3 row-span-2 border border-gray-400"></div>
            <div className="col-start-2 row-start-5 col-span-2 row-span-2 border border-gray-300"></div>
            <div className="col-start-10 row-start-3 col-span-2 row-span-4 border border-gray-400"></div>
            <div className="col-start-5 row-start-8 col-span-3 row-span-2 border border-gray-300"></div>
            <div className="col-start-1 row-start-9 col-span-2 row-span-3 border border-gray-400"></div>
            <div className="col-start-8 row-start-9 col-span-2 row-span-2 border border-gray-300"></div>
          </div>
        </div>
        
        <div className="relative z-10 text-center max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 slide-up">
          {/* Main Title */}
          <div className="mb-8">
            <div className="flex justify-center mb-4">
              <img 
                src={igniteLogo} 
                alt="Ignite Youth Conclave 2025" 
                className="w-80 sm:w-96 md:w-[460px] h-auto object-contain"
                data-testid="hero-logo"
              />
            </div>
            <div className="text-sm md:text-lg text-mono text-black/70 uppercase tracking-wider">
              JITO YOUTH BENGALURU NORTH • 2025
            </div>
          </div>
          
          {/* Tagline */}
          <div className="mb-8">
            <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl text-bold text-black mb-2" data-testid="hero-tagline">
              IGNITE YOUR AMBITION
            </p>
            <p className="text-sm sm:text-base text-black/80 text-mono">
              WHERE YOUNG MINDS MEET LIMITLESS POSSIBILITIES
            </p>
          </div>
          
          {/* Event Details - Brutalist Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 mb-8 sm:mb-10 max-w-4xl mx-auto">
            <div className="brutal-card p-4 sm:p-6">
              <div className="flex items-center mb-3">
                <Calendar className="text-2xl sm:text-3xl text-electric-blue mr-3" />
                <div className="w-2 h-7 bg-electric-blue"></div>
              </div>
              <h3 className="text-mono text-xs sm:text-sm text-black/60 uppercase tracking-wide mb-2" data-testid="event-date-label">DATE</h3>
              <p className="text-lg sm:text-xl text-bold text-black" data-testid="event-date">SEPTEMBER 7, 2025</p>
            </div>
            
            <div className="brutal-card p-4 sm:p-6">
              <div className="flex items-center mb-3">
                <Clock className="text-2xl sm:text-3xl text-hot-pink mr-3" />
                <div className="w-2 h-7 bg-hot-pink"></div>
              </div>
              <h3 className="text-mono text-xs sm:text-sm text-black/60 uppercase tracking-wide mb-2" data-testid="event-time-label">TIME</h3>
              <p className="text-lg sm:text-xl text-bold text-black" data-testid="event-time">09:00 - 18:00</p>
            </div>
            
            <div className="brutal-card p-4 sm:p-6">
              <div className="flex items-center mb-3">
                <MapPin className="text-2xl sm:text-3xl text-neon-green mr-3" />
                <div className="w-2 h-7 bg-neon-green"></div>
              </div>
              <h3 className="text-mono text-xs sm:text-sm text-black/60 uppercase tracking-wide mb-2" data-testid="event-venue-label">VENUE</h3>
              <p className="text-sm sm:text-lg lg:text-xl text-bold text-black" data-testid="event-venue">TRIPURA VASINI, GATE 1, PALACE GROUNDS</p>
            </div>
          </div>
          
          {/* CTA Button - Brutalist Style */}
          <div className="space-y-6">
            <Button 
              onClick={scrollToRegister}
              className="brutal-button px-8 sm:px-12 md:px-16 py-4 sm:py-6 text-lg sm:text-xl md:text-2xl pulse-glow"
              data-testid="button-register-cta"
            >
              {pricingSettings?.earlyBirdEnabled ? (
                <>REGISTER NOW - <span className="text-sm sm:text-lg md:text-xl line-through opacity-70">₹{pricingSettings.regularPrice}</span> ₹{pricingSettings.earlyBirdPrice}</>
              ) : (
                <>REGISTER NOW - ₹{pricingSettings?.regularPrice || 2000}</>
              )}
            </Button>
            <div className="flex items-center justify-center gap-4">
              <div className="w-8 h-1 bg-cyber-yellow"></div>
              <p className="text-mono text-black/80 uppercase tracking-wider" data-testid="text-limited-seats">
                Limited Seats • {pricingSettings?.earlyBirdEnabled ? 'Early Bird Offer' : 'Regular Pricing'}
              </p>
              <div className="w-8 h-1 bg-cyber-yellow"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Attend Section - Brutalist */}
      <section id="about" className="py-16 bg-gray-100 relative">
        <PosterWall variant="section" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16 fade-in-up">
            <h2 className="text-6xl md:text-7xl text-display text-black mb-8" data-testid="heading-why-attend">
              WHY ATTEND?
            </h2>
            <div className="w-32 h-2 bg-electric-blue mx-auto mb-8"></div>
            <p className="text-xl text-black/80 max-w-4xl mx-auto text-mono" data-testid="text-why-attend-description">
              JOIN HUNDREDS OF YOUNG ENTREPRENEURS AND PROFESSIONALS FOR A DAY OF LEARNING, NETWORKING, AND INSPIRATION.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            <div className="brutal-card p-10 text-center fade-in-up stagger-animation">
              <div className="w-20 h-20 bg-electric-blue flex items-center justify-center mb-8 mx-auto">
                <Users className="text-white text-3xl" />
              </div>
              <h3 className="text-3xl text-bold text-black mb-6 text-display" data-testid="card-speakers-title">10+ SPEAKERS</h3>
              <p className="text-black/80 leading-relaxed text-mono" data-testid="card-speakers-description">Industry leaders and successful entrepreneurs sharing their journey and insights.</p>
            </div>
            
            <div className="brutal-card p-10 text-center fade-in-up stagger-animation">
              <div className="w-20 h-20 bg-hot-pink flex items-center justify-center mb-8 mx-auto">
                <Zap className="text-white text-3xl" />
              </div>
              <h3 className="text-3xl text-bold text-black mb-6 text-display" data-testid="card-sessions-title">POWER PACKED SESSIONS</h3>
              <p className="text-black/80 leading-relaxed text-mono" data-testid="card-sessions-description">Interactive workshops designed to accelerate your personal and professional growth.</p>
            </div>
            
            <div className="brutal-card p-10 text-center fade-in-up stagger-animation">
              <div className="w-20 h-20 bg-neon-green flex items-center justify-center mb-8 mx-auto">
                <Network className="text-black text-3xl" />
              </div>
              <h3 className="text-3xl text-bold text-black mb-6 text-display" data-testid="card-network-title">ELITE NETWORKING</h3>
              <p className="text-black/80 leading-relaxed text-mono" data-testid="card-network-description">Connect with like-minded individuals and build meaningful relationships that last.</p>
            </div>
          </div>
          
          {/* Centered Gala Evening Card */}
          <div className="flex justify-center">
            <div className="brutal-card p-10 text-center fade-in-up stagger-animation max-w-md">
              <div className="w-20 h-20 bg-cyber-yellow flex items-center justify-center mb-8 mx-auto">
                <PartyPopper className="text-black text-3xl" />
              </div>
              <h3 className="text-3xl text-bold text-black mb-6 text-display" data-testid="card-gala-title">GALA EVENING</h3>
              <p className="text-black/80 leading-relaxed text-mono" data-testid="card-gala-description">End the day with entertainment, dinner, and celebration with fellow attendees.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Speakers Section */}
      <section id="speakers" className="py-16 bg-white relative">
        <PosterWall variant="section" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16 fade-in-up">
            <h2 className="text-6xl md:text-7xl text-display text-black mb-8" data-testid="heading-speakers">
              SPEAKERS
            </h2>
            <div className="w-32 h-2 bg-hot-pink mx-auto mb-8"></div>
            <p className="text-xl text-black/80 max-w-4xl mx-auto text-mono" data-testid="text-speakers-description">
              LEARN FROM INDUSTRY PIONEERS WHO HAVE BUILT SUCCESSFUL VENTURES AND TRANSFORMED LIVES.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Priyank Kharge - First */}
            <div className="speaker-card-container group perspective-1000 h-96">
              <div className="speaker-card w-full h-full relative preserve-3d group-hover:rotate-y-180 transition-transform duration-700">
                {/* Front of card */}
                <div className="speaker-card-face speaker-card-front brutal-card p-6 text-center fade-in-up stagger-animation">
                  <div className="w-40 h-40 mx-auto mb-6 overflow-hidden rounded-full border-4 border-electric-blue">
                    <img 
                      src={priyankImage} 
                      alt="Priyank Kharge" 
                      className="w-full h-full object-cover"
                      data-testid="speaker-1-image"
                    />
                  </div>
                  <h3 className="text-2xl text-bold text-black text-display mb-2" data-testid="speaker-1-name">SHRI PRIYANK KHARGE JI</h3>
                  <div className="text-mono text-sm text-black/60 mb-4 uppercase tracking-wide font-bold" data-testid="speaker-1-role">Cabinet Minister in Karnataka</div>
                </div>
                {/* Back of card */}
                <div className="speaker-card-face speaker-card-back brutal-card p-6 text-center">
                  <h3 className="text-xl text-bold text-black text-display mb-4">SHRI PRIYANK KHARGE JI</h3>
                  <div className="text-mono text-sm text-black/60 mb-4 uppercase tracking-wide font-bold">Cabinet Minister & three-term MLA from Chittapur</div>
                  <p className="text-black/80 text-mono text-sm leading-relaxed" data-testid="speaker-1-description">
                    Priyank Kharge blends grassroots insight with a progressive vision. One of the state's youngest ministers, he has driven technology-led governance, rural development, and startup growth through initiatives like ELEVATE 100.
                  </p>
                </div>
              </div>
            </div>
            
            {/* Divya Rao */}
            <div className="speaker-card-container group perspective-1000 h-96">
              <div className="speaker-card w-full h-full relative preserve-3d group-hover:rotate-y-180 transition-transform duration-700">
                {/* Front of card */}
                <div className="speaker-card-face speaker-card-front brutal-card p-6 text-center fade-in-up stagger-animation">
                  <div className="w-40 h-40 mx-auto mb-6 overflow-hidden rounded-full border-4 border-hot-pink">
                    <img 
                      src={divyaImage} 
                      alt="Divya Raghavendra Rao" 
                      className="w-full h-full object-cover"
                      data-testid="speaker-2-image"
                    />
                  </div>
                  <h3 className="text-2xl text-bold text-black text-display mb-2" data-testid="speaker-2-name">CA DIVYA RAGHAVENDRA RAO JI</h3>
                  <div className="text-mono text-sm text-black/60 mb-4 uppercase tracking-wide font-bold" data-testid="speaker-2-role">Co-Founder & MD of The Rameshwaram Café</div>
                </div>
                {/* Back of card */}
                <div className="speaker-card-face speaker-card-back brutal-card p-6 text-center">
                  <h3 className="text-xl text-bold text-black text-display mb-4">CA DIVYA RAGHAVENDRA RAO JI</h3>
                  <div className="text-mono text-sm text-black/60 mb-4 uppercase tracking-wide font-bold">Co-Founder & MD of The Rameshwaram Café</div>
                  <p className="text-black/80 text-mono text-sm leading-relaxed" data-testid="speaker-2-description">
                    Divya Raghavendra Rao has turned a passion for authentic South Indian cuisine into one of India's fastest-growing QSR brands. A Chartered Accountant and IIM Ahmedabad alumna, she leads the brand's operations, expansion, and strategic growth.
                  </p>
                </div>
              </div>
            </div>
            
            {/* Shrenik Ghodawat */}
            <div className="speaker-card-container group perspective-1000 h-96">
              <div className="speaker-card w-full h-full relative preserve-3d group-hover:rotate-y-180 transition-transform duration-700">
                {/* Front of card */}
                <div className="speaker-card-face speaker-card-front brutal-card p-6 text-center fade-in-up stagger-animation">
                  <div className="w-40 h-40 mx-auto mb-6 overflow-hidden rounded-full border-4 border-neon-green">
                    <img 
                      src={shrenikImage} 
                      alt="Shrenik Ghodawat" 
                      className="w-full h-full object-cover"
                      data-testid="speaker-3-image"
                    />
                  </div>
                  <h3 className="text-2xl text-bold text-black text-display mb-2" data-testid="speaker-3-name">SHRI SHRENIK GHODAWAT JI</h3>
                  <div className="text-mono text-sm text-black/60 mb-4 uppercase tracking-wide font-bold" data-testid="speaker-3-role">MD, Star Airlines</div>
                </div>
                {/* Back of card */}
                <div className="speaker-card-face speaker-card-back brutal-card p-6 text-center">
                  <h3 className="text-xl text-bold text-black text-display mb-4">SHRI SHRENIK GHODAWAT JI</h3>
                  <div className="text-mono text-sm text-black/60 mb-4 uppercase tracking-wide font-bold">MD, Star Airlines</div>
                  <p className="text-black/80 text-mono text-sm leading-relaxed" data-testid="speaker-3-description">
                    Shrenik Ghodawat is reshaping India's FMCG and retail landscape. Named among India's "40 Under 40," he drives growth across consumer goods, rural retail, renewable energy, and aviation.
                  </p>
                </div>
              </div>
            </div>
            
            {/* CA Sarthak Ahuja - New Speaker */}
            <div className="speaker-card-container group perspective-1000 h-96">
              <div className="speaker-card w-full h-full relative preserve-3d group-hover:rotate-y-180 transition-transform duration-700">
                {/* Front of card */}
                <div className="speaker-card-face speaker-card-front brutal-card p-6 text-center fade-in-up stagger-animation">
                  <div className="w-40 h-40 mx-auto mb-6 overflow-hidden rounded-full border-4 border-cyber-yellow">
                    <img 
                      src={sarthakImage} 
                      alt="CA Sarthak Ahuja" 
                      className="w-full h-full object-cover"
                      data-testid="speaker-4-image"
                    />
                  </div>
                  <h3 className="text-2xl text-bold text-black text-display mb-2" data-testid="speaker-4-name">CA SARTHAK AHUJA JI</h3>
                  <div className="text-mono text-sm text-black/60 mb-4 uppercase tracking-wide font-bold" data-testid="speaker-4-role">Chartered Accountant, Author & Startup Advisor</div>
                </div>
                {/* Back of card */}
                <div className="speaker-card-face speaker-card-back brutal-card p-6 text-center">
                  <h3 className="text-xl text-bold text-black text-display mb-4">CA SARTHAK AHUJA JI</h3>
                  <div className="text-mono text-sm text-black/60 mb-4 uppercase tracking-wide font-bold">Chartered Accountant, Author & Startup Advisor</div>
                  <p className="text-black/80 text-mono text-sm leading-relaxed" data-testid="speaker-4-description">
                    Chartered Accountant, author, and startup advisor, Sarthak Ahuja is known for simplifying finance and strategy for entrepreneurs. A gold medalist across multiple disciplines, he has guided countless businesses through fundraising, growth, and financial clarity, while also inspiring millions through his books and digital presence.
                  </p>
                </div>
              </div>
            </div>
            
            {/* Ankush Sabharwal - BharatGPT */}
            <div className="speaker-card-container group perspective-1000 h-96">
              <div className="speaker-card w-full h-full relative preserve-3d group-hover:rotate-y-180 transition-transform duration-700">
                {/* Front of card */}
                <div className="speaker-card-face speaker-card-front brutal-card p-6 text-center fade-in-up stagger-animation">
                  <div className="w-40 h-40 mx-auto mb-6 overflow-hidden rounded-full border-4 border-deep-purple">
                    <img 
                      src={ankushImage} 
                      alt="Ankush Sabharwal" 
                      className="w-full h-full object-cover"
                      data-testid="speaker-5-image"
                    />
                  </div>
                  <h3 className="text-2xl text-bold text-black text-display mb-2" data-testid="speaker-5-name">ANKUSH SABHARWAL JI</h3>
                  <div className="text-mono text-sm text-black/60 mb-4 uppercase tracking-wide font-bold" data-testid="speaker-5-role">BharatGPT (CoRover) - CEO & CTO</div>
                </div>
                {/* Back of card */}
                <div className="speaker-card-face speaker-card-back brutal-card p-6 text-center">
                  <h3 className="text-xl text-bold text-black text-display mb-4">ANKUSH SABHARWAL JI</h3>
                  <div className="text-mono text-sm text-black/60 mb-4 uppercase tracking-wide font-bold">BharatGPT (CoRover) - CEO & CTO</div>
                  <p className="text-black/80 text-mono text-sm leading-relaxed" data-testid="speaker-5-description">
                    Founder, CEO & CTO of CoRover, Ankush is the visionary behind BharatGPT—an enterprise-grade conversational AI platform serving over a billion users across 100+ languages. Recognized as Innovator of the Year 2024 and a top global AI influencer.
                  </p>
                </div>
              </div>
            </div>
            
            {/* Ashish Solanki - Comedian */}
            <div className="speaker-card-container group perspective-1000 h-96">
              <div className="speaker-card w-full h-full relative preserve-3d group-hover:rotate-y-180 transition-transform duration-700">
                {/* Front of card */}
                <div className="speaker-card-face speaker-card-front brutal-card p-6 text-center fade-in-up stagger-animation">
                  <div className="w-40 h-40 mx-auto mb-6 overflow-hidden rounded-full border-4 border-electric-blue">
                    <img 
                      src={ashishImage} 
                      alt="Ashish Solanki" 
                      className="w-full h-full object-cover"
                      data-testid="speaker-6-image"
                    />
                  </div>
                  <h3 className="text-2xl text-bold text-black text-display mb-2" data-testid="speaker-6-name">ASHISH SOLANKI JI</h3>
                  <div className="text-mono text-sm text-black/60 mb-4 uppercase tracking-wide font-bold" data-testid="speaker-6-role">Comedian - Comicstaan Winner</div>
                </div>
                {/* Back of card */}
                <div className="speaker-card-face speaker-card-back brutal-card p-6 text-center">
                  <h3 className="text-xl text-bold text-black text-display mb-4">ASHISH SOLANKI JI</h3>
                  <div className="text-mono text-sm text-black/60 mb-4 uppercase tracking-wide font-bold">Comedian - Comicstaan Winner</div>
                  <p className="text-black/80 text-mono text-sm leading-relaxed" data-testid="speaker-6-description">
                    Winner of Comicstaan Season 3, Ashish Solanki is a Delhi-based stand-up comedian known for his clean, observational humor and relatable storytelling. His sharp wit and lighthearted roasts have made him a favorite across India's comedy circuit.
                  </p>
                </div>
              </div>
            </div>
            
            {/* Harshit Chajjed - Influencer */}
            <div className="speaker-card-container group perspective-1000 h-96">
              <div className="speaker-card w-full h-full relative preserve-3d group-hover:rotate-y-180 transition-transform duration-700">
                {/* Front of card */}
                <div className="speaker-card-face speaker-card-front brutal-card p-6 text-center fade-in-up stagger-animation">
                  <div className="w-40 h-40 mx-auto mb-6 overflow-hidden rounded-full border-4 border-hot-pink">
                    <img 
                      src={harshitImage} 
                      alt="Harshit Chajjed" 
                      className="w-full h-full object-cover"
                      data-testid="speaker-7-image"
                    />
                  </div>
                  <h3 className="text-2xl text-bold text-black text-display mb-2" data-testid="speaker-7-name">HARSHIT CHAJJED JI</h3>
                  <div className="text-mono text-sm text-black/60 mb-4 uppercase tracking-wide font-bold" data-testid="speaker-7-role">Digital Influencer & Emcee</div>
                </div>
                {/* Back of card */}
                <div className="speaker-card-face speaker-card-back brutal-card p-6 text-center">
                  <h3 className="text-xl text-bold text-black text-display mb-4">HARSHIT CHAJJED JI</h3>
                  <div className="text-mono text-sm text-black/60 mb-4 uppercase tracking-wide font-bold">Digital Influencer & Emcee</div>
                  <p className="text-black/80 text-mono text-sm leading-relaxed" data-testid="speaker-7-description">
                    Harshit Chajjed is a digital influencer and popular on-ground emcee known for creating meme-worthy, shareable content at live activations and brand campaigns.
                  </p>
                </div>
              </div>
            </div>
            
            {/* Jinal Modi - Influencer */}
            <div className="speaker-card-container group perspective-1000 h-96">
              <div className="speaker-card w-full h-full relative preserve-3d group-hover:rotate-y-180 transition-transform duration-700">
                {/* Front of card */}
                <div className="speaker-card-face speaker-card-front brutal-card p-6 text-center fade-in-up stagger-animation">
                  <div className="w-40 h-40 mx-auto mb-6 overflow-hidden rounded-full border-4 border-neon-green">
                    <img 
                      src={jinalImage} 
                      alt="Jinal Modi" 
                      className="w-full h-full object-cover"
                      data-testid="speaker-8-image"
                    />
                  </div>
                  <h3 className="text-2xl text-bold text-black text-display mb-2" data-testid="speaker-8-name">JINAL MODI JI</h3>
                  <div className="text-mono text-sm text-black/60 mb-4 uppercase tracking-wide font-bold" data-testid="speaker-8-role">Digital Creator & Influencer</div>
                </div>
                {/* Back of card */}
                <div className="speaker-card-face speaker-card-back brutal-card p-6 text-center">
                  <h3 className="text-xl text-bold text-black text-display mb-4">JINAL MODI JI</h3>
                  <div className="text-mono text-sm text-black/60 mb-4 uppercase tracking-wide font-bold">Digital Creator & Influencer</div>
                  <p className="text-black/80 text-mono text-sm leading-relaxed" data-testid="speaker-8-description">
                    Jinal Modi is a digital creator with a strong social media presence—embracing lifestyle and relatable content. She boasts tens of thousands of followers and is sought after for brand partnerships and creative campaigns.
                  </p>
                </div>
              </div>
            </div>
            
            {/* Comic Arvind - Stand-up Comedian */}
            <div className="speaker-card-container group perspective-1000 h-96">
              <div className="speaker-card w-full h-full relative preserve-3d group-hover:rotate-y-180 transition-transform duration-700">
                {/* Front of card */}
                <div className="speaker-card-face speaker-card-front brutal-card p-6 text-center fade-in-up stagger-animation">
                  <div className="w-40 h-40 mx-auto mb-6 overflow-hidden rounded-full border-4 border-cyber-yellow">
                    <img 
                      src={comicArvindImage} 
                      alt="Comic Arvind" 
                      className="w-full h-full object-cover"
                      data-testid="speaker-9-image"
                    />
                  </div>
                  <h3 className="text-2xl text-bold text-black text-display mb-2" data-testid="speaker-9-name">ARVIND SUNDER</h3>
                  <div className="text-mono text-sm text-black/60 mb-4 uppercase tracking-wide font-bold" data-testid="speaker-9-role">Stand-up Comedian</div>
                </div>
                {/* Back of card */}
                <div className="speaker-card-face speaker-card-back brutal-card p-6 text-center">
                  <h3 className="text-xl text-bold text-black text-display mb-4">ARVIND SUNDER</h3>
                  <div className="text-mono text-sm text-black/60 mb-4 uppercase tracking-wide font-bold">Stand-up Comedian</div>
                  <p className="text-black/80 text-mono text-sm leading-relaxed" data-testid="speaker-9-description">
                    Bengaluru-based stand-up comedian Arvind Sunder, known online as Comicarvind, serves up observational humor that connects—whether poking fun at city quirks or navigating everyday situations.
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="text-center mt-12 fade-in-up">
            <div className="flex items-center justify-center gap-4">
              <div className="w-8 h-1 bg-cyber-yellow"></div>
              <p className="text-mono text-black/80 uppercase tracking-wider" data-testid="text-more-speakers">More Exciting Speakers Coming Soon</p>
              <div className="w-8 h-1 bg-cyber-yellow"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Registration Section */}
      <section id="register" className="py-16 bg-gray-100 relative">
        <PosterWall variant="section" />
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-8 fade-in-up">
            <h2 className="text-6xl md:text-7xl text-display text-black mb-8" data-testid="heading-register">
              REGISTER
            </h2>
            <div className="w-32 h-2 bg-deep-purple mx-auto mb-8"></div>
            <p className="text-xl text-gray-600" data-testid="text-register-description">
              Secure your spot at Bengaluru's most exciting youth event
            </p>
          </div>
          
          <div className="fade-in-up">
            <RegistrationForm onSuccess={() => setShowConfetti(true)} />
          </div>
        </div>
      </section>

      {/* Venue Section */}
      <section id="venue" className="pt-16 pb-16 bg-white relative">
        <div className="geometric-bg w-80 h-80 top-20 left-20 animate-float" style={{borderRadius: '60% 40% 30% 70%'}}></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-8">
            <h2 className="text-5xl md:text-6xl text-display text-bright-purple mb-6 relative" data-testid="heading-venue">
              Venue
              <div className="color-strip absolute -bottom-1 left-0 right-0 rounded-full"></div>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto" data-testid="text-venue-description">
              Join us at one of Bengaluru's most prestigious venues
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-3xl font-bold text-gray-800 mb-6" data-testid="venue-name">
                <a href="https://maps.google.com/maps?q=Tripura+Vasini+Palace+Grounds+Bengaluru" target="_blank" rel="noopener noreferrer" className="text-bright-blue hover:text-bright-pink transition-colors underline">
                  Gate No 1, Palace Grounds
                </a>
              </h3>
              <div className="space-y-4 mb-8">
                <div className="flex items-center">
                  <MapPin className="text-bright-pink text-xl mr-4" />
                  <span className="text-gray-700" data-testid="venue-address">Palace Grounds, Bengaluru, Karnataka 560080</span>
                </div>
                <div className="flex items-center">
                  <Car className="text-bright-blue text-xl mr-4" />
                  <span className="text-gray-700" data-testid="venue-parking">Ample parking available</span>
                </div>
              </div>
              <Card className="bg-white border border-bright-blue/20 rounded-2xl shadow-pop">
                <CardContent className="p-6">
                  <h4 className="font-bold text-gray-800 mb-3" data-testid="venue-directions-title">Getting There</h4>
                  <p className="text-gray-600 mb-4" data-testid="venue-directions-description">Palace Grounds is easily accessible by bus and private transport. Detailed directions will be shared with registered participants.</p>
                  <a 
                    href="https://maps.app.goo.gl/4XmBdELUdVijmdRv7" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-bright-blue font-semibold hover:text-bright-pink transition-colors inline-flex items-center"
                    data-testid="button-google-maps"
                  >
                    <ExternalLink className="mr-2 h-4 w-4" />
                    View on Google Maps
                  </a>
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
      <section id="faq" className="py-16 bg-gray-50 relative">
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center justify-center max-w-4xl mx-auto">
            <div className="flex justify-center">
              <img 
                src={jitoYouthLogo} 
                alt="JITO Youth" 
                className="h-20 object-contain"
                data-testid="logo-jito-youth"
              />
            </div>
            <div className="flex justify-center">
              <img 
                src={jitoBengaluruNorthLogo} 
                alt="JITO Bengaluru North" 
                className="h-20 object-contain"
                data-testid="logo-jito-bengaluru-north"
              />
            </div>
            <div className="flex justify-center">
              <img 
                src={jitoKkgLogo} 
                alt="JITO KKG Zone" 
                className="h-20 object-contain"
                data-testid="logo-jito-kkg"
              />
            </div>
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
                Join Bengaluru's most exciting youth conclave and ignite your entrepreneurial journey.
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
                <p data-testid="footer-email"><Mail className="inline mr-3" />jyw.bangalorenorth@jito.org</p>
                <p data-testid="footer-phone"><Phone className="inline mr-3" />+91 9205252464</p>
                <p data-testid="footer-location"><MapPin className="inline mr-3" />Bengaluru, Karnataka</p>
              </div>
            </div>
            
            <div>
              <h4 className="text-xl font-bold mb-4" data-testid="footer-event-title">Event Details</h4>
              <div className="space-y-3 text-gray-400">
                <p data-testid="footer-event-date"><Calendar className="inline mr-3" />September 7, 2025</p>
                <p data-testid="footer-event-time"><Clock className="inline mr-3" />9:00 AM - 6:00 PM</p>
                <p data-testid="footer-event-venue"><MapPin className="inline mr-3" />Gate #1, Tripura Vasini, Palace Grounds</p>
                <p data-testid="footer-event-price">
                  <span className="inline-block w-6 mr-3">₹</span>
                  {pricingSettings?.earlyBirdEnabled ? (
                    <>₹{pricingSettings.earlyBirdPrice} Early Bird</>
                  ) : (
                    <>₹{pricingSettings?.regularPrice || 2000} Registration</>
                  )}
                </p>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
            <p data-testid="footer-copyright">&copy; 2025 JITO Bengaluru North. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
