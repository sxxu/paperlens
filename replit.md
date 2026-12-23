# PaperLens - Research Intelligence Tool

## Overview

This is a web application designed to help researchers stay up-to-date on machine learning and software engineering research. It functions as a personal research analyst that ingests academic papers, summarizes them clearly, and translates technical novelty into practical business and product insights.

Key capabilities:
- **Paper Upload & Management**: Users can upload PDF research papers which are stored and parsed for later analysis
- **AI-Powered Analysis**: Uses OpenAI to extract metadata, generate plain-English summaries, identify technical novelty, and assess business impact
- **Curated News Feed**: Pre-populated feed of notable ML/research papers from top companies (Meta, Google, Netflix, Pinterest, etc.), organized by 16 research categories
- **Category Taxonomy**: Papers are classified into 16 categories: Recommendation Systems, ML Infrastructure, LLM & Agents, Computer Vision, NLP & Text, Search & Retrieval, Ads & Ranking, Data Engineering, ML Ops & Monitoring, Personalization, Embeddings & Representations, Reinforcement Learning, Graph ML, Time Series, Fraud & Trust, and Other
- **User Authentication**: Replit Auth integration for user management and personalized paper libraries

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack Query (React Query) for server state caching and synchronization
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style variant)
- **Build Tool**: Vite with React plugin
- **Fonts**: Inter (UI) and Playfair Display (headings)

The frontend follows a standard React SPA pattern with protected routes that redirect unauthenticated users to a landing page. Components are organized by feature with shared UI components in `client/src/components/ui/`.

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Runtime**: Node.js with tsx for TypeScript execution
- **API Pattern**: RESTful JSON APIs under `/api/*` prefix
- **Build**: esbuild for production bundling with selective dependency bundling for cold start optimization

The backend serves both the API and static frontend assets. In development, Vite middleware provides HMR. In production, pre-built static files are served directly.

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` with models split into `shared/models/`
- **Migrations**: Drizzle Kit with `drizzle-kit push` for schema synchronization
- **File Storage**: Google Cloud Storage (Replit Object Storage) for PDF uploads

Core tables:
- `users` / `sessions`: Authentication (required for Replit Auth)
- `papers`: User-uploaded research papers with processing status
- `summaries`: AI-generated analysis linked to papers
- `tags`: Categorization for papers
- `newsItems`: Curated research paper feed
- `conversations` / `messages`: Chat functionality

### Authentication
- **Provider**: Replit Auth (OpenID Connect)
- **Session Storage**: PostgreSQL-backed sessions via `connect-pg-simple`
- **Implementation**: Passport.js with custom OIDC strategy

### AI Integration
- **Provider**: OpenAI API (via Replit AI Integrations proxy)
- **Use Cases**: PDF text analysis, summary generation, metadata extraction
- **Batch Processing**: Rate-limited concurrent processing with automatic retries

## External Dependencies

### Third-Party Services
- **OpenAI API**: Paper analysis, summarization, and chat functionality (accessed via `AI_INTEGRATIONS_OPENAI_BASE_URL`)
- **Google Cloud Storage**: PDF file storage (via Replit Object Storage sidecar at `127.0.0.1:1106`)
- **Replit Auth**: User authentication via OpenID Connect

### Required Environment Variables
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Session encryption secret
- `AI_INTEGRATIONS_OPENAI_API_KEY`: OpenAI API key
- `AI_INTEGRATIONS_OPENAI_BASE_URL`: OpenAI API endpoint (Replit proxy)
- `ISSUER_URL`: Replit OIDC issuer (defaults to `https://replit.com/oidc`)
- `REPL_ID`: Replit environment identifier

### Key npm Dependencies
- **Database**: `drizzle-orm`, `pg`, `drizzle-kit`
- **Auth**: `passport`, `openid-client`, `express-session`, `connect-pg-simple`
- **AI**: `openai`
- **Storage**: `@google-cloud/storage`
- **File Upload**: `@uppy/core`, `@uppy/aws-s3`, `@uppy/dashboard`
- **UI**: Full shadcn/ui component set via Radix primitives