# HEARTBROKEN

## Overview

HEARTBROKEN is a melancholic web application for sharing anonymous confessions and video memories. The project features a dark, emotionally-charged aesthetic with a focus on anonymity and digital yearning. Users can browse video memories, submit anonymous confessions, and admins can manage content through a protected dashboard.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state and caching
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Animations**: Framer Motion for slow, melancholic page transitions
- **Forms**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ESM modules
- **API Design**: RESTful endpoints defined in shared/routes.ts with Zod schemas for validation
- **File Uploads**: Multer for handling MP4 video uploads stored in /uploads directory
- **Session Management**: Express-session for admin authentication

### Data Storage
- **Primary Storage**: In-memory storage (MemStorage class in server/storage.ts)
- **Schema Definition**: Zod schemas in shared/schema.ts for type-safe data structures
- **Database Config**: Drizzle ORM configured for PostgreSQL (available but currently using in-memory)
- **Data Models**: Videos (id, title, filename, createdAt) and Confessions (id, content, createdAt)

### Authentication
- Simple password-based admin authentication
- Session-based auth using express-session
- Admin password configured in config.json
- Protected routes for video uploads and content deletion

### Build System
- **Development**: tsx for TypeScript execution with Vite dev server
- **Production**: Custom build script using esbuild for server, Vite for client
- **Output**: Server bundle to dist/index.cjs, client to dist/public

## External Dependencies

### Frontend Libraries
- @tanstack/react-query - Server state management
- framer-motion - Animation library for melancholic transitions
- react-hook-form + @hookform/resolvers - Form handling with Zod validation
- wouter - Lightweight routing
- lucide-react - Icon library
- Radix UI primitives - Accessible component foundations for shadcn/ui

### Backend Libraries
- express + express-session - Web server and session handling
- multer - File upload handling for videos
- drizzle-orm + drizzle-zod - ORM configured for PostgreSQL (database can be provisioned)
- zod - Schema validation shared between client and server

### Development Tools
- Vite with @vitejs/plugin-react
- Replit-specific plugins for dev experience (cartographer, dev-banner, runtime-error-modal)
- esbuild for production server bundling
- drizzle-kit for database migrations

### Configuration Files
- config.json - Runtime configuration (Redis URL, admin password, session secret)
- Environment variable DATABASE_URL required for PostgreSQL when provisioned