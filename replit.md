# Overview

This is a mobile-first web application for MakeSantaFe, a makerspace management system. The app enables members to check into spaces using QR codes, reserve tools, and manage their activities. Built as a Progressive Web App (PWA), it provides offline capabilities and a native mobile experience for makerspace operations.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React + TypeScript**: Modern component-based UI with type safety
- **Vite**: Fast development server and build tool optimized for modern web development
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **shadcn/ui**: Pre-built, accessible component library built on Radix UI primitives
- **Wouter**: Lightweight client-side routing solution
- **TanStack Query**: Server state management with caching, synchronization, and optimistic updates

## Backend Architecture
- **Express.js**: RESTful API server with middleware support
- **TypeScript**: Type-safe server-side development
- **In-memory storage**: Mock data layer using Map-based storage (designed for easy database migration)
- **Drizzle ORM**: Type-safe database operations with PostgreSQL dialect
- **Zod**: Runtime type validation for API requests and responses

## Data Storage Design
- **PostgreSQL**: Production database with Drizzle schema definitions
- **Neon Database**: Serverless PostgreSQL provider for cloud deployment
- **Shared schema**: Common type definitions between client and server using Drizzle-Zod
- **Session management**: PostgreSQL-backed sessions with connect-pg-simple

## Mobile-First Features
- **PWA capabilities**: Service worker, manifest, and offline support
- **QR code scanning**: Camera integration for space check-ins (simulated in demo)
- **Responsive design**: Mobile-optimized UI with touch-friendly interactions
- **Safe area handling**: iOS notch and Android navigation bar support

## Authentication & Authorization
- **Mock authentication**: Demo implementation with hardcoded user data
- **Session-based**: Server-side session management for production readiness
- **User management**: Complete user profile and activity tracking

## API Design
- **RESTful endpoints**: Consistent resource-based URL structure
- **Type-safe validation**: Zod schemas for request/response validation
- **Error handling**: Centralized error middleware with proper HTTP status codes
- **Request logging**: Comprehensive API request/response logging

## Development Environment
- **Replit integration**: Cloud development with hot reload and deployment
- **Environment variables**: Secure configuration management
- **TypeScript compilation**: Strict type checking across the entire stack
- **Path mapping**: Clean import aliases for better code organization

# External Dependencies

## Core Technologies
- **React ecosystem**: React 18, React DOM, React Router alternative (Wouter)
- **Vite toolchain**: Development server, build tool, and plugin ecosystem
- **Tailwind CSS**: Styling framework with PostCSS and Autoprefixer
- **TypeScript**: Language and type system

## UI Components
- **Radix UI**: Headless, accessible component primitives
- **Lucide React**: Icon library with consistent design
- **Class Variance Authority**: Type-safe component styling variants
- **CMDK**: Command palette and search interface

## Backend Infrastructure
- **Express.js**: Web framework with middleware support
- **Drizzle ORM**: Database toolkit with migrations and type generation
- **Neon Database**: Serverless PostgreSQL hosting
- **Connect PG Simple**: PostgreSQL session store

## Development Tools
- **ESBuild**: Fast JavaScript bundler for production builds
- **TSX**: TypeScript execution for development
- **Replit plugins**: Development environment integration

## Mobile & PWA
- **Service Worker**: Background sync and caching strategies
- **Web APIs**: Camera access, notifications, and device capabilities
- **Manifest**: App installation and native-like behavior

## Date & Time
- **date-fns**: Lightweight date manipulation and formatting library

## State Management
- **TanStack Query**: Server state with intelligent caching
- **React Hook Form**: Form state management with validation
- **Hookform Resolvers**: Integration with Zod validation schemas