# Overview

This is a production-ready full-stack event landing and booking application for "Ignite – Youth Conclave (JITO Bangalore North)". The app provides a modern, youth-focused landing page where users can register for the event, make payments, receive auto-generated tickets with QR codes, and includes admin functionality for managing registrations, bulk downloading badge PDFs, and scanning QR codes for check-ins.

The application features a vibrant, poster-style design with neon gradients and geometric elements targeting a youthful demographic. It includes comprehensive registration management, payment processing, PDF badge generation, QR code-based check-in functionality, dynamic event management, and personalized notifications.

**Latest Updates (August 19, 2025):**
- **PRODUCTION-READY RAZORPAY INTEGRATION**: Complete payment gateway implementation with approved account credentials
- **INSTANT SUCCESS MODAL**: Beautiful animated success modal appears immediately after payment (no delays)
- **OPTIMIZED USER EXPERIENCE**: Payment confirmation happens instantly, backend verification runs in background
- Direct Razorpay checkout integration - no intermediate payment pages
- Fixed Razorpay receipt length issue (under 40 characters) preventing order creation errors
- Confetti animation and prominent ticket display in success modal
- Secure payment order creation with proper signature verification following security best practices
- Real-time payment confirmation with webhook-style verification preventing fraud
- Production payment flow: Registration → Direct Razorpay Checkout → Instant Success Modal → Background Verification
- Payment Integration Component with error handling and loading states
- Updated mobile responsiveness with proper button scaling (0.75rem to 1.25rem across breakpoints)
- Fixed pricing display order: scratch price (₹499) first, then discounted price (₹299)
- Enhanced scratch price visibility with larger text size and better contrast
- Database schema updates to support payment order IDs and amounts
- Comprehensive payment error handling and user feedback
- All previous core features maintained: event management, admin interface, QR ticketing, notifications

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing (lightweight alternative to React Router)
- **State Management**: TanStack Query (React Query) for server state management
- **UI Components**: Radix UI primitives with shadcn/ui component library
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Forms**: React Hook Form with Zod validation for type-safe form handling

## Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM for type-safe database operations
- **API Design**: RESTful API with organized route handlers
- **Session Management**: Simple in-memory session store for admin authentication
- **File Generation**: PDFKit for badge PDF generation, qrcode library for QR code creation

## Database Design
- **Primary Entity**: `registrations` table containing user information, payment status, and event-specific data
- **Key Fields**: Personal details (name, age, gender), contact info (email, WhatsApp), JITO membership status, occupation, motivations, accommodation needs
- **Unique Identifiers**: `ticketCode` for human-readable tickets, `qrToken` for secure QR operations
- **Payment Tracking**: Status tracking (pending/paid/failed/refunded), gateway information, payment references
- **Event Management**: Check-in timestamps, creation and payment dates

## Authentication & Authorization
- **Admin Authentication**: Password-based authentication with session management
- **Security Model**: Simple admin/user distinction - no complex role-based access control
- **Session Storage**: In-memory session store (suitable for single-instance deployment)

## Payment Integration
- **Primary Gateway**: Razorpay (test mode) for Indian market
- **Fallback Option**: Stripe integration behind feature flag
- **Payment Flow**: Create order → redirect to gateway → webhook/callback verification → status update

## File Generation & QR Codes
- **PDF Generation**: PDFKit for creating event badges with embedded QR codes
- **QR Code Creation**: `qrcode` library generating PNG/SVG formats
- **QR Scanner**: HTML5 QR code scanning for browser-based check-ins
- **Badge Design**: Multi-page PDF support with vector text and embedded graphics

## Development & Build Setup
- **Development Server**: Vite dev server with hot module replacement
- **Build Process**: Vite for frontend bundling, esbuild for backend compilation
- **Type Safety**: Shared schema definitions between frontend and backend
- **Path Aliases**: Configured for clean imports (@/, @shared/, @assets/)

# External Dependencies

## Database
- **Neon Serverless PostgreSQL**: Cloud-hosted PostgreSQL with serverless scaling
- **Connection**: WebSocket-based connection pooling via @neondatabase/serverless

## Payment Gateways
- **Razorpay**: Primary payment processor for Indian market (test environment)
- **Stripe**: Alternative payment processor with feature flag control (test environment)

## UI Component Libraries
- **Radix UI**: Comprehensive set of unstyled, accessible UI primitives
- **shadcn/ui**: Pre-styled components built on Radix UI with Tailwind CSS
- **Lucide React**: Icon library for consistent iconography

## Development Tools
- **Replit Integration**: Development environment integration with runtime error overlay
- **Vite Plugins**: React plugin, runtime error modal, and Replit-specific tooling

## Font Services
- **Google Fonts**: Inter font family for modern typography
- **Font Loading**: Preconnect optimization for performance

## Email Integration
- **AWS SES SDK**: Production email service using AWS SDK (primary method, like P91 project)
- **SMTP Fallback**: Nodemailer SMTP transport as secondary method for reliability
- **HTML Templates**: Professional registration confirmations and event reminders
- **QR Code Integration**: QR codes embedded as PNG attachments using Content-ID (cid:qrcode)
- **Event Personalization**: User's selected events included in notifications with full descriptions
- **Status**: ✅ WORKING - Full email system with QR codes and event integration operational
- **Test Results**: Successfully sending emails with working QR codes and event selections
- **QR Method**: Buffer-based attachment (200x200px PNG) for maximum email client compatibility
- **Recent Updates**: 
  - August 13, 2025 - Fixed QR display issues by switching from base64 data URL to attachment method
  - August 13, 2025 - Enhanced notifications to include user's selected events in both WhatsApp and email