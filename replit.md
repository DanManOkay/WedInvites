# Wedding RSVP Application

## Overview

This is a full-stack wedding RSVP management system built with React, Express, and PostgreSQL. The application provides a beautiful, responsive interface for guests to submit RSVPs and includes an administrative dashboard for managing guest lists and viewing responses. The system features elegant wedding-themed styling using Tailwind CSS and shadcn/ui components, automated email notifications, and comprehensive RSVP tracking capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript in Vite development environment
- **Routing**: Wouter for lightweight client-side routing with three main routes (home, admin, 404)
- **UI Components**: shadcn/ui component library with Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with custom wedding theme colors (sage green, blush pink, gold accents)
- **State Management**: TanStack Query for server state management and caching
- **Form Handling**: React Hook Form with Zod validation for type-safe form validation
- **Build System**: Vite with path aliases for clean imports (@/, @shared/)

### Backend Architecture  
- **Runtime**: Node.js with Express.js REST API server
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema management via drizzle.config.ts
- **Data Storage**: Dual storage implementation - MemStorage for development/demo and full PostgreSQL integration
- **API Design**: RESTful endpoints for RSVP operations (/api/rsvp, /api/rsvps, /api/rsvp-stats)
- **Request Logging**: Custom middleware for API request logging with response capture
- **Error Handling**: Centralized error handling with proper HTTP status codes

### Database Design
- **Guests Table**: Guest management with invitation tracking (id, name, email, isInvited, timestamps)
- **RSVPs Table**: Comprehensive RSVP data capture including attendance status, guest count, dietary restrictions, and personal messages
- **Schema Validation**: Zod schemas for runtime type checking and API validation
- **UUID Primary Keys**: Using PostgreSQL's gen_random_uuid() for secure primary key generation

### Email Integration
- **Service**: Nodemailer with SMTP configuration for automated email notifications
- **Dual Notifications**: Automated admin notifications and guest confirmation emails
- **Template System**: HTML email templates with wedding-themed styling and responsive design
- **Configuration**: Environment-based SMTP settings supporting Gmail and custom providers

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Hook Form with Zod resolver
- **Build Tools**: Vite with TypeScript support, PostCSS, Autoprefixer
- **Database**: Drizzle ORM with PostgreSQL dialect, Neon Database serverless connector
- **Server**: Express.js with standard middleware (body parsing, CORS handling)

### UI and Styling
- **Component Library**: Complete shadcn/ui component suite with Radix UI primitives
- **Styling**: Tailwind CSS with custom theme configuration
- **Icons**: Lucide React for consistent iconography
- **Utilities**: clsx and tailwind-merge for conditional styling, class-variance-authority for component variants

### Development and Deployment
- **Type Checking**: TypeScript with strict mode enabled
- **Development**: tsx for TypeScript execution, esbuild for production bundling
- **Replit Integration**: Vite plugins for Replit environment (cartographer, runtime error overlay)
- **Email Service**: Nodemailer with environment-based SMTP configuration

### Database Integration
- **ORM**: Drizzle ORM with PostgreSQL adapter and Zod integration
- **Connection**: Neon Database serverless for cloud PostgreSQL hosting
- **Schema**: Centralized schema definition in /shared directory for type safety across frontend and backend