# EPK Builder Application

## Overview

This is a full-stack Electronic Press Kit (EPK) builder application that allows users to create professional press kits for various types of artists and professionals. The application provides a drag-and-drop interface for building customizable EPKs with different sections, themes, and media uploads.

**Migration Status**: ✅ **COMPLETE** - Successfully migrated from Replit Agent to Replit environment on August 14, 2025. All core functionality is working:
- Phone number authentication with OTP verification  
- Full CRUD operations for EPKs with PostgreSQL persistence
- Real-time theme customization with CSS custom properties
- Responsive layouts (mobile, tablet, desktop) with multiple presets  
- Drag-and-drop section management with cross-artist components
- Media upload and file management system
- Published EPK viewing with analytics tracking

**Recent Fixes (August 14, 2025):**
- Fixed database connection issues and session management
- Enhanced theme system with real-time CSS variable updates and debounced API calls
- Improved responsive design with mobile-first approach
- Fixed TypeScript compatibility issues across components
- Added comprehensive layout presets (single, two-column, three-column, asymmetric, masonry, grid)
- Enhanced section editing with nested component support
- Removed demo content from discography and portfolio sections - now shows user data only
- Fixed theme customization controls (colors, fonts, spacing) to work properly
- Implemented proper data persistence for all section content

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

This is a monolithic full-stack application using a modern TypeScript stack with separate client and server directories, connected by a shared schema layer.

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **Styling**: TailwindCSS with shadcn/ui component library
- **Drag & Drop**: React DnD with HTML5 backend
- **Build Tool**: Vite for development and production builds

### Backend Architecture
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js for REST API
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: Phone number with OTP verification
- **File Storage**: Local filesystem for media uploads
- **Session Management**: Express sessions with PostgreSQL store

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema**: Shared TypeScript schemas between client and server
- **Migrations**: Drizzle Kit for database migrations

## Key Components

### Authentication System
- **Phone Number Authentication**: Users authenticate using phone numbers with OTP verification
- **User Management**: Complete user account system with profile management
- **Session Security**: PostgreSQL-backed session storage with secure cookies
- **Protected Routes**: All EPK management requires authentication

### EPK Builder System
- **Artist Types**: Pre-configured templates for different artist categories (musical, performance, fine arts, etc.)
- **Drag & Drop Interface**: Users can drag sections from sidebar to canvas area
- **Theme Customization**: Color schemes, fonts, spacing, and border radius options
- **Responsive Preview**: Desktop, tablet, and mobile preview modes

### Section Management
- **Dynamic Sections**: Different section types based on artist category
- **Content Editing**: In-place editing of section content, images, and styling
- **Reordering**: Drag and drop reordering of sections within EPK

### Media Management
- **File Upload**: Multer-based file upload with type and size validation
- **Image Processing**: Support for common image formats (JPEG, PNG, GIF, WebP, SVG)
- **Storage**: Local filesystem storage with organized directory structure

### Publication System
- **Slug Generation**: Unique URL slug generation for published EPKs
- **SEO Optimization**: Meta tags, Open Graph tags for published EPKs
- **Analytics**: View tracking and analytics for published EPKs

## Data Flow

1. **EPK Creation**: User selects artist type → Default sections are created → User customizes content and theme
2. **Content Management**: User drags sections → Sections are added to EPK → Content is edited in-place → Changes are saved to database
3. **Media Upload**: User uploads images → Files are stored locally → URLs are saved to database → Images are displayed in EPK
4. **Publication**: User publishes EPK → Slug is generated → SEO metadata is created → EPK becomes publicly accessible

## External Dependencies

### Frontend Dependencies
- **UI Framework**: Radix UI primitives for accessible components
- **Styling**: TailwindCSS for utility-first styling
- **Icons**: Lucide React for iconography
- **Forms**: React Hook Form with Zod validation
- **Date Handling**: date-fns for date utilities

### Backend Dependencies
- **Database**: @neondatabase/serverless for PostgreSQL connection
- **File Upload**: Multer for handling multipart/form-data
- **Session Store**: connect-pg-simple for PostgreSQL session storage
- **Validation**: Zod for schema validation

### Development Dependencies
- **Build**: Vite with React plugin
- **Type Checking**: TypeScript with strict mode
- **Linting**: Built-in TypeScript checking
- **Development**: tsx for TypeScript execution

## Deployment Strategy

### Build Process
1. **Client Build**: Vite builds React app to `dist/public`
2. **Server Build**: esbuild bundles server code to `dist/index.js`
3. **Assets**: Static assets are served from build output

### Environment Configuration
- **Development**: Uses tsx for server execution with hot reload
- **Production**: Compiled JavaScript execution with static file serving
- **Database**: PostgreSQL connection via DATABASE_URL environment variable

### File Structure
```
/client          # React frontend application
/server          # Express backend application  
/shared          # Shared TypeScript schemas and types
/uploads         # Local file storage directory
/migrations      # Database migration files
```

### Key Features
- **Real-time Preview**: Changes are reflected immediately in preview
- **Responsive Design**: Mobile-first responsive layout
- **Type Safety**: End-to-end TypeScript for type safety
- **Modern Stack**: Latest versions of React, Node.js, and supporting libraries
- **Accessibility**: shadcn/ui components provide accessible defaults