# Forrest Del Artist Portfolio - Full Stack Application

## Overview

This is a single-page React application for artist Forrest Del's portfolio website replicating Adele.com's design. The application showcases music albums, videos, and photo galleries with an immersive, dark-themed user interface. The backend is minimal Express.js server for development only.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized builds
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom dark theme and translucent backgrounds
- **State Management**: React Query (@tanstack/react-query) for server state
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js (minimal, development only)
- **Language**: TypeScript with ES modules  
- **Purpose**: Static file serving and Vite development integration

### Data Structure
The application uses static data arrays for:
- **Albums**: Music album information (hardcoded with images and titles)
- **Videos**: Video content (hardcoded with background images and titles)
- **Shows**: Upcoming concert information (hardcoded venue and date data)
- **Gallery**: Photo gallery images (hardcoded image URLs)

## Key Components

### Frontend Components
- **Hero Section**: Full-screen landing with parallax background effects
- **Album Section**: Interactive album grid with Spotify integration
- **Video Section**: Full-screen video showcases with background imagery
- **Horizontal Gallery**: Custom scroll-based photo gallery
- **Fixed Navigation**: Persistent top navigation with smooth scrolling
- **Contact Dropdown**: Slide-up contact form interface

### Backend Structure
- **Storage Interface**: Abstracted storage layer supporting both in-memory and database implementations
- **Route Registration**: Centralized route management system
- **Middleware**: Request logging, JSON parsing, and error handling
- **Development Tools**: Vite integration for hot reloading in development

## Data Flow

1. **Static Content**: All content is hardcoded in component arrays for albums, videos, shows, and gallery
2. **User Interactions**: React state handles menu toggles, gallery scrolling, and hover effects
3. **Scroll Behavior**: Custom event handlers manage horizontal gallery scrolling based on mouse position

## External Dependencies

### UI/UX Libraries
- **Styling**: Tailwind CSS for all visual design
- **Animations**: CSS transitions and transforms for smooth interactions
- **Routing**: Wouter for lightweight client-side routing

### Development Tools
- **Replit Integration**: Custom Vite plugins for Replit development environment
- **TypeScript**: Full type safety across frontend and backend
- **ESBuild**: Fast production bundling for the backend

## Deployment Strategy

### Development Mode
- Vite dev server with hot module replacement
- Express server with automatic TypeScript compilation
- Database schema push for rapid development iterations

### Production Build
- Frontend: Vite builds optimized React bundle to `dist/public`
- Backend: ESBuild bundles Express server to `dist/index.js`
- Database: Drizzle migrations ensure schema consistency

### Environment Configuration
- Environment variables for database connection strings
- Separate development and production configurations
- Session management with secure cookie settings

The application is designed to be deployed as a static website on platforms supporting Node.js, with specific optimizations for Replit's hosting environment.

## Recent Updates (July 26, 2025)

### Code Optimization
- **Removed ~200 lines of repetitive code** by converting album, video, shows, and gallery sections to use array mapping
- **Eliminated all unused dependencies**: Removed entire UI component library, database schema, storage interfaces, and toast system  
- **Simplified architecture**: Converted from complex full-stack app to streamlined single-page application
- **Cleaned up project structure**: Removed unused directories (components/ui, shared), configuration files (components.json, drizzle.config.ts), and development scaffolding
- **Maintained full functionality**: All user interactions, hover effects, and visual features work exactly as before

### YouTube Video Integration
- **Implemented YouTube embed system**: Replaced static background videos with live YouTube videos
- **Added autoplay functionality**: Videos automatically play (muted) when entering viewport and pause when exiting
- **Intersection Observer**: Used for precise viewport detection with 30% threshold for smooth transitions
- **YouTube API integration**: Embedded videos with optimized parameters for seamless playback
- **Direct YouTube navigation**: "Watch Here" buttons open full videos in new YouTube tabs
- **Added 4th video**: Extended from 3 to 4 video sections to match provided YouTube URLs
- **Enhanced styling**: Improved typography with drop shadows and backdrop blur effects
- **YouTube UI elimination**: Successfully implemented iframe scaling with 200px buffer and comprehensive URL parameters to hide all YouTube interface elements while maintaining video quality
- **Enhanced video looping**: Implemented robust looping mechanism using YouTube iframe API with automatic restart on video completion for seamless continuous playback

### Background Image System
- **Fixed hero background**: Implemented hero image as fixed background that stays behind all content throughout scroll
- **Section opacity backgrounds**: All sections except hero have 85% opacity black backgrounds for optimal text readability
- **Visual continuity**: Hero image subtly shows through all sections while maintaining excellent content legibility

### UI Polish
- **Centered video text**: Fixed video section text positioning to be perfectly centered
- **Album navigation**: Added right-side navigation arrow for album scrolling
- **Responsive scaling**: Videos display full-screen without black bars using proper viewport calculations

### Advanced Gallery Interactions (July 26, 2025)
- **Gallery hover effects**: Images rise 20px with adjacent images pushed aside (10px) to maintain spacing
- **Full-screen gallery viewer**: Click-through navigation with keyboard support (arrow keys, escape)
- **Mixed aspect ratios**: Gallery features varied image sizes (portraits, landscapes, squares) for visual interest
- **Black and white to color transitions**: Both gallery and album sections use sophisticated grayscale hover effects with 500ms smooth transitions
- **Enhanced album overlays**: Replaced muddy full-canvas exposure with clean bottom gradient (bottom third only) for perfect text contrast while keeping album art vibrant

### Interactive UI Enhancements (July 26, 2025)
- **Hero background interaction**: Fixed background starts grayscale, transitions to color on mouse/touch with 700ms smooth animation
- **Album carousel system**: Complete Forrest Del discography organized in 3 sets - Latest releases (4), Mid catalog (4), Sensations standalone (1)
- **Header text animation**: "FORREST DEL" features elegant letter wave effect with staggered delays, upward translation, and gradient underline
- **Authentic content integration**: All album data sourced directly from ForrestDel.com for accurate titles and artwork

### Complete Media Integration (July 28, 2025)
- **Full Cloudinary hosting**: Migrated all 17 gallery images and 9 album covers to secure Cloudinary hosting for complete independence from external sources
- **Expanded gallery collection**: Grew from 13 to 17 images with enhanced aspect ratio variety (7 landscape 16x9, 5 tall portraits 9x16, 2 squares 1x1, 2 standard portraits 3x4, 1 medium portrait 4x5)
- **Spotify integration**: Added authentic Spotify URLs from ForrestDel.com - "Listen Now" buttons open correct album pages (special case: Cellar Door opens YouTube for experimental beat tape)
- **Enhanced gallery viewer**: Fixed viewport constraints with proper padding and navigation positioning to prevent image cropping
- **Complete self-hosting**: Portfolio now entirely independent with hero background, gallery images, album covers, and streaming links all from verified sources

### Mobile Touch Optimization (August 09, 2025)
- **Video spacing optimization**: Reduced mobile video heights from 100vh to 60vh (small screens) and 70vh (tablets) for efficient stacking
- **Mobile album experience**: Touch devices show full-screen album overlay instead of accordion hover, with dedicated close button and optimized typography
- **Touch device detection**: Implemented hover/touch media queries to provide different interactions for touch vs mouse devices
- **Enhanced touch targets**: All interactive elements now meet 44px minimum touch target guidelines for optimal mobile usability
- **Mobile-responsive typography**: Scaled down video titles (text-8xl → text-4xl on mobile) and other text elements for mobile readability
- **Gallery touch support**: Added swipe/drag functionality for horizontal gallery navigation on mobile devices
- **Button optimization**: Contact section buttons and navigation elements properly sized and styled for touch interaction
- **Album navigation**: Mobile-optimized album carousel arrows with appropriate touch target sizing

### Netlify Deployment Ready (August 17, 2025)
- **Static conversion**: Removed Express backend and Google Calendar API for full static deployment compatibility
- **Clean build configuration**: Created `vite.config.netlify.ts` without Replit-specific plugins and dependencies
- **Production HTML optimization**: Added proper SEO meta tags, removed development scripts, enhanced social media sharing
- **Deployment files**: Added `netlify.toml` with correct build settings and SPA redirects
- **Asset consistency fix**: Resolved build hash mismatch causing complete site loading failure
- **Mobile viewport fix**: Removed maximum-scale restriction for proper mobile rendering
- **Root-level deployment**: Index.html outputs to repository root for Netlify compatibility
- **Security headers**: Implemented `_headers` file for production security best practices
- **Static shows integration**: Converted dynamic calendar to static array for easy manual updates
- **Responsive design verification**: Single codebase automatically adapts between mobile and desktop layouts

### Final Mobile & SSL Optimizations (August 18, 2025)
- **Ultra-responsive mobile gallery**: Implemented 8x touch sensitivity with Instagram/TikTok-style momentum scrolling and instant stop-on-touch
- **Mobile hero image fix**: Adjusted CSS for slight cropping on mobile to match desktop preview appearance
- **SSL certificate troubleshooting**: Applied Netlify best practices with separate `_redirects` file and clean header configuration
- **Mobile 404 routing fix**: Resolved SPA routing conflicts between `_redirects` and `netlify.toml` for proper mobile navigation
- **Gallery reordering**: Moved Show2 image from 6th to 1st position, relocated original first image (IMG_6657) to 20th position

### Image Hosting Migration (August 27, 2025)
- **Complete Cloudinary migration**: Successfully migrated all 44 images (hero background, 34 gallery images, 9 album covers) from Cloudinary to GitHub + JSDelivr CDN
- **Eliminated data cap issues**: Moved to unlimited bandwidth hosting solution using GitHub repositories with JSDelivr global CDN
- **Preserved all visual effects**: Maintained CSS color transitions, grayscale filters, hover animations, and all existing functionality
- **Performance improvements**: JSDelivr CDN provides global edge caching with potential speed improvements over Cloudinary
- **Cost optimization**: Removed monthly data usage concerns while maintaining professional image delivery quality