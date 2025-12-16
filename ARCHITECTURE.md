# Architecture Documentation

## Overview

This document describes the architecture of the GenAI POC application, focusing on how function calling is used to enforce structured output formats.

## Problem Statement

When using AI models to generate structured JSON output, there are common challenges:

1. **Inconsistent Output**: AI models may return JSON in different formats than specified
2. **Schema Drift**: Over time, the AI may start ignoring the specified output structure
3. **Validation Complexity**: Parsing and validating free-form JSON responses is error-prone
4. **No Enforcement**: There's no mechanism to force the AI to follow a specific schema

## Solution: Function Calling

Function calling provides a solution by:

1. **Schema Enforcement**: The function declaration defines the exact schema the AI must follow
2. **Type Safety**: OpenAPI 3.0 schema ensures type correctness
3. **Validation**: Arguments are validated before processing
4. **Reliability**: The AI must call the function to complete the task

## Architecture Components

### Backend Services

#### 1. Data Fetcher Service

**File**: `backend/src/services/data-fetcher.ts`

Responsible for fetching data from various sources (HTTP, JSON, file, inline).

- Supports multiple data source types (HTTP, JSON, file, inline)
- Generic data source mode uses `DATA_SOURCE_URL` and `DATA_SOURCE_PARAMS` from environment
- Handles HTTP errors gracefully
- Returns structured data in any format

#### 2. Gemini Client Service

**File**: `backend/src/services/gemini-client.ts`

Wrapper around the Google GenAI SDK.

- Initializes Gemini API client
- Generates content with function calling support
- Extracts function calls from responses
- Provides fallback text extraction

#### 3. Function Handler Service

**File**: `backend/src/services/function-handler.ts`

Core service for handling function calls and validation.

- Validates function call arguments
- Performs template-specific schema validation
- Stores validated results
- Generates function declarations

### Frontend Components

#### 1. GenAIPOC Component

**File**: `frontend/src/components/GenAIPOC/GenAIPOC.tsx`

Main application component.

- Manages application state
- Handles user interactions
- Coordinates API calls
- Displays results

#### 2. Result Viewer Component

**File**: `frontend/src/components/GenAIPOC/ResultViewer.tsx`

Displays generated insights in a formatted view.

- Renders JSON with syntax highlighting
- Provides collapsible sections
- Shows metadata (template, timestamp, count)

## Data Flow

```mermaid
sequenceDiagram
    participant UI as Frontend UI
    participant API as Backend API
    participant DS as Data Source Service
    participant GC as Gemini Client
    participant FH as Function Handler
    participant GA as Gemini API

    UI->>API: POST /api/generate
    Note over API: Start generation
    
    API->>DS: GET <DATA_SOURCE_URL>?<DATA_SOURCE_PARAMS>
    DS-->>API: Return data array
    
    Note over API: Build prompt with data
    API->>GC: generateContent(prompt, tools)
    
    GC->>GA: POST /generateContent
    Note over GA: Process with function calling
    
    GA-->>GC: Response with functionCall
    GC->>GC: Extract functionCall
    
    GC->>FH: handleFunctionCall(args)
    FH->>FH: Validate structure
    FH->>FH: Store result
    
    FH-->>GC: {success: true, result}
    GC-->>API: Return result
    API-->>UI: Return insights JSON
    
    UI->>UI: Parse & render result
```

## Function Calling Flow

```mermaid
graph LR
    subgraph "Phase 1: Data Collection"
        A[Fetch Data] --> B[Format Data Context]
    end
    
    subgraph "Phase 2: AI Generation"
        B --> C[Build Prompt]
        C --> D[Add Function Declaration]
        D --> E[Call Gemini API]
    end
    
    subgraph "Phase 3: Function Execution"
        E --> F{Function Call?}
        F -->|Yes| G[Extract Arguments]
        F -->|No| H[Fallback: Parse Text]
        G --> I[Validate Schema]
        I -->|Valid| J[Store Result]
        I -->|Invalid| K[Return Error]
        H --> L[Extract JSON]
        L --> J
    end
    
    subgraph "Phase 4: Response"
        J --> M[Return to Frontend]
        K --> N[Show Error]
    end
```

## Function Declaration Schema

The function declaration uses OpenAPI 3.0 schema format:

```typescript
{
  functionDeclaration: {
    name: 'ai_insights_finalAnalysis',
    description: 'MANDATORY: Submit final analysis...',
    parameters: {
      type: 'object',
      properties: {
        template: {
          type: 'string',
          enum: ['executive', 'technical', 'mixed', 'bundle-flow']
        },
        insights: {
          type: 'object',
          // Template-specific schema
        }
      },
      required: ['template', 'insights']
    }
  }
}
```

## Template-Specific Schemas

Each template has a specific schema:

### Executive Template
- Required: `generalState` (object)
- Optional: `categories` (array)

### Technical Template
- Required: `technicalMetrics` (object)
- Optional: `generalState` (object)

### Mixed Template
- Required: `generalState` (object)
- Optional: `mixedState` (object)

### Bundle-Flow Template
- Required: `version` (string), `bundles` (array)
- Optional: `processInsights` (object)

## Error Handling

### Backend Error Handling

1. **API Errors**: Try-catch blocks with descriptive messages
2. **Validation Errors**: Schema validation with specific error messages
3. **Function Call Errors**: Graceful handling when function not called

### Frontend Error Handling

1. **Network Errors**: User-friendly error messages
2. **API Errors**: Display error from backend response
3. **Timeout Errors**: Handle long-running requests

## Fallback Strategy

If the AI doesn't call the function:

1. Extract text response from Gemini
2. Attempt to parse JSON from text (may be in markdown code blocks)
3. Validate parsed JSON against schema
4. Store if valid, return error if invalid

## Benefits of This Approach

1. **Schema Enforcement**: Function declaration enforces exact structure
2. **Type Safety**: OpenAPI schema provides type validation
3. **Reliability**: AI must follow schema to complete task
4. **Validation**: Early validation catches errors before storage
5. **Maintainability**: Clear separation of concerns

## Data Store Limitations

### Current Implementation: In-Memory Store

The current data store implementation uses an in-memory `Map` to store data temporarily. This has the following limitations:

1. **Data Loss on Restart**: All stored data is lost when the server restarts
2. **No Shared State**: Data is not shared across multiple server instances
3. **Memory Constraints**: Large datasets may consume significant memory
4. **No Persistence**: No backup or recovery mechanism

### Production Migration Path

For production deployments, migrate to one of the following:

#### Option 1: Redis (Recommended)
- **Pros**: Fast, supports TTL natively, distributed caching, high availability
- **Cons**: Requires additional infrastructure
- **Use Case**: When you need fast access with automatic expiration

#### Option 2: Database (PostgreSQL/MongoDB)
- **Pros**: Persistent storage, query capabilities, backup/recovery
- **Cons**: Slower than in-memory, requires schema management
- **Use Case**: When you need data persistence and querying

#### Option 3: External Cache Service
- **Pros**: Managed service, scalable
- **Cons**: External dependency, potential latency
- **Use Case**: Cloud deployments with managed cache services

### Migration Steps

1. Create a storage interface/abstraction layer
2. Implement adapter for chosen storage solution
3. Update environment configuration
4. Add migration scripts if needed
5. Update deployment documentation

See `backend/src/services/data-store.ts` for implementation details and TODO comments.

## Future Improvements

1. **Multiple Function Calls**: Support for multiple function calls in one response
2. **Streaming Responses**: Real-time updates during generation
3. **Caching**: Cache results to reduce API calls
4. **Batch Processing**: Process multiple templates in parallel
5. **Advanced Validation**: More sophisticated schema validation
6. **Data Store Migration**: Move from in-memory to Redis/database (see Data Store Limitations above)

