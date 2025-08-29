# Overview

SocialGen AI is a web application that transforms single images into optimized formats for multiple social media platforms. The application uses Google Gemini AI to analyze uploaded images and automatically generates platform-specific versions (Instagram, Facebook, LinkedIn, Twitter, WhatsApp) with appropriate aspect ratios and optional visual enhancements. Users can upload an image, select enhancement options like gradient overlays or drop shadows, and receive AI-powered analysis along with downloadable versions optimized for each social platform.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on top of Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation
- **File Uploads**: React Dropzone for drag-and-drop file uploads

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **File Processing**: Sharp library for image manipulation and resizing
- **File Upload**: Multer middleware with memory storage and file validation
- **Development**: Vite middleware integration for hot module replacement

## Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Connection**: Neon Database serverless PostgreSQL
- **Schema Management**: Drizzle Kit for migrations and schema management
- **File Storage**: Local filesystem storage for uploaded and processed images
- **In-Memory Fallback**: MemStorage class for development/testing without database

## Authentication and Authorization
- **Session Management**: Express sessions with connect-pg-simple for PostgreSQL session storage
- **User Management**: Basic username/password authentication system
- **Security**: Built-in validation and sanitization for file uploads and user input

## External Service Integrations
- **AI Analysis**: Google Gemini AI for intelligent image analysis and enhancement suggestions
- **Image Processing**: Sharp library for high-performance image transformations
- **Social Media Formats**: Predefined aspect ratios and dimensions for major platforms
- **File Management**: Archiver library for creating downloadable ZIP files of processed images

The application follows a monorepo structure with shared TypeScript schemas between client and server, ensuring type safety across the full stack. The architecture supports both development and production environments with appropriate build processes and error handling.