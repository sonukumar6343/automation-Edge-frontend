# Code Generation Copilot

A full-stack AI-powered code generation application using React, Node.js, PostgreSQL, and Google's Gemini API.

## Features

- **AI Code Generation**: Generate code in multiple programming languages using Gemini API
- **Multiple Languages**: Support for Python, JavaScript, C++, Java, and Go
- **Generation History**: View all past generations with pagination
- **Syntax Highlighting**: Clean code display with copy-to-clipboard functionality
- **Responsive Design**: Modern UI built with React and Tailwind CSS
- **Relational Database**: PostgreSQL with proper normalization and indexing

##  Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- Google Gemini API key

## Installation

### Backend Setup
```bash
cd backend
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your database credentials and Gemini API key

# Run migrations
psql -U postgres -d postgres -f src/migrations/001_create_users.sql
psql -U postgres -d code_copilot -f src/migrations/002_create_languages.sql
psql -U postgres -d code_copilot -f src/migrations/003_create_generations.sql
psql -U postgres -d code_copilot -f src/migrations/004_create_indexes.sql

# Start server
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your API URL

# Start development server
npm start
```

##  Database Schema

### ER Diagram
```
┌─────────────────┐
│     USERS       │
├─────────────────┤
│ id (PK)         │
│ username        │
│ email           │
│ created_at      │
└────────┬────────┘
         │
         │ 1:N
         │
┌────────┴────────┐       ┌─────────────────┐
│  GENERATIONS    │   N:1 │   LANGUAGES     │
├─────────────────┤───────├─────────────────┤
│ id (PK)         │       │ id (PK)         │
│ user_id (FK)    │       │ name            │
│ language_id (FK)│       │ code            │
│ prompt          │       │ extension       │
│ code            │       └─────────────────┘
│ created_at      │
└─────────────────┘
```

### Schema Explanation

**Normalization Decisions:**

1. **Users Table**: Separated user information to support future authentication
   - Prevents data duplication across generations
   - Allows for user-specific features (analytics, quotas)
   - Foreign key ensures referential integrity

2. **Languages Table**: Normalized language data into separate table
   - Eliminates redundancy (language name stored once)
   - Ensures data consistency (all Python generations use same language_id)
   - Easy to add new languages without schema changes
   - Foreign key with RESTRICT prevents deletion of languages in use

3. **Generations Table**: Core transaction table
   - Stores each code generation as a separate record
   - References both users and languages via foreign keys
   - TEXT type for prompt and code (no arbitrary length limits)
   - Timestamp for chronological ordering

**Constraint Decisions:**
- Primary keys on all tables (auto-incrementing integers)
- Foreign keys with CASCADE on user deletion (removes orphaned generations)
- Foreign keys with RESTRICT on language deletion (prevents data integrity issues)
- Email validation constraint on users table
- UNIQUE constraints on usernames, emails, and language codes

##  Performance & Complexity Analysis

### Time Complexity of Paginated Retrieval

**Query:**
```sql
SELECT * FROM generations 
WHERE user_id = ? 
ORDER BY created_at DESC 
LIMIT ? OFFSET ?
```

**Complexity: O(log n + k)**
- **O(log n)**: B-tree index lookup on composite index `(user_id, created_at)`
- **O(k)**: Retrieving k rows (page size)
- **Total**: Effectively constant time for reasonable page sizes

### Index Strategy

**Created Indexes:**

1. **idx_generations_user_created (user_id, created_at DESC)**
   - Composite index optimizes common query pattern
   - Supports both filtering by user AND sorting by timestamp
   - Covers 90% of history queries without table scan

2. **idx_generations_language (language_id)**
   - Enables fast filtering by programming language
   - Supports analytics queries

3. **idx_users_email (email)**
   - Fast user lookup by email for authentication
   - Enforces uniqueness constraint

4. **idx_languages_code (code)**
   - Quick language lookup by code
   - Supports generation creation workflow

**Why Indexes Matter:**
- **Without indexes**: Full table scan O(n) - slow for large datasets
- **With indexes**: O(log n) lookup - scales to millions of records
- **Trade-off**: Slower writes (index maintenance), faster reads
- **Justified**: Read-heavy workload (history queries >> generation creation)

### Schema Impact on Performance

**Strengths:**
- Normalized design reduces data redundancy
- Composite indexes eliminate need for filesort operations
- Foreign keys ensure data integrity without application logic

**Considerations:**
- JOIN overhead on language name retrieval (minimal - languages table is tiny)
- Could denormalize language name if read performance critical (not recommended)

##  API Documentation

### POST /api/generate
Generate code from natural language prompt.

**Request:**
```json
{
  "prompt": "Write a function to reverse a string",
  "language": "python"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "prompt": "Write a function to reverse a string",
    "language": "python",
    "code": "def reverse_string(s):\n    return s[::-1]",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

### GET /api/history?page=1&limit=3
Retrieve generation history with pagination.

**Response:**
```json
{
  "success": true,
  "data": {
    "generations": [...],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalItems": 47,
      "itemsPerPage": 10
    }
  }
}
```

##  Tech Stack

**Frontend:**
- React 18
- Tailwind CSS
- Axios
- Lucide React (icons)

**Backend:**
- Node.js
- Express.js
- Sequelize ORM
- PostgreSQL
- Google Gemini API

## Deployment

**Backend** (Railway/Render):
```bash
# Set environment variables in platform dashboard
# Deploy from GitHub repository
```

**Frontend** (Vercel/Netlify):
```bash
# Set VITE_API_URL to production backend URL
npm run build
# Deploy build folder
```

**Database** (Neon/Supabase):
- Create PostgreSQL instance
- Run migration scripts
- Update backend DATABASE_URL

