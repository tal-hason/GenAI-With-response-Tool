# GenAI POC - Function Calling for Output Enforcement

A Proof of Concept application demonstrating how to use function calling with Google's Gemini 3 API to enforce structured output formats in AI-generated content.

## Overview

This POC validates a solution to a common problem: AI models sometimes return JSON in inconsistent formats or ignore specified output structures. By using function calling, we can enforce strict schema validation and ensure the AI always returns data in the expected format.

## Features

- **Function Calling Integration**: Uses Gemini 3 API's function calling feature to enforce output structure
- **Flexible Data Fetching**: Fetches data from configurable data sources (HTTP endpoints, direct input, or stored data)
- **Template Support**: Supports multiple template types (executive, technical, mixed, bundle-flow)
- **Schema Validation**: Validates AI responses against template-specific schemas
- **Fallback Handling**: Gracefully handles cases where AI doesn't call the function
- **Modern UI**: React + Vite frontend with responsive design
- **Type Safety**: Full TypeScript support for both backend and frontend
- **Production Ready**: Containerized with Docker/Podman, Kubernetes/OpenShift deployment manifests
- **Monitoring & Observability**: Metrics endpoint, enhanced health checks, structured logging
- **Testing**: Comprehensive integration tests with Jest
- **Input Validation**: Robust validation middleware for all API endpoints

## Architecture

```mermaid
graph TB
    subgraph Frontend[Frontend UI - React + Vite]
        UI[GenAIPOC Component]
        Trigger[Generate Button]
        Viewer[Result Viewer]
    end
    
    subgraph Backend[Backend API - Express + Node.js]
        API[Express Server]
        DF[Data Fetcher]
        GC[Gemini Client]
        FH[Function Handler]
    end
    
    subgraph External[External Services]
        DS[Data Source API]
        GA[Gemini 3 API]
    end
    
    UI -->|POST /api/generate| API
    API -->|GET <DATA_SOURCE_URL>?<DATA_SOURCE_PARAMS>| DF
    DF -->|HTTP Request| DS
    DS -->|JSON Response| DF
    DF -->|Data| API
    API -->|generateContent| GC
    GC -->|API Call| GA
    GA -->|Function Call Response| GC
    GC -->|Extract Function| FH
    FH -->|Validate & Store| API
    API -->|JSON Response| UI
    UI -->|Render| Viewer
```

## Quick Start

### Prerequisites

- Node.js >= 18.0.0
- npm or yarn
- Gemini API key ([Get one here](https://ai.google.dev/))

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd GenAI-With-response-Tool
```

2. Set up the backend:
```bash
cd backend
npm install
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY
```

3. Set up the frontend:
```bash
cd ../frontend
npm install
cp .env.example .env
# Edit .env if needed (defaults work for local development)
```

### Running the Application

1. Start the backend server:
```bash
cd backend
npm run dev
# Server runs on http://localhost:3000
```

2. Start the frontend (in a new terminal):
```bash
cd frontend
npm run dev
# Frontend runs on http://localhost:5173
```

3. Open your browser and navigate to `http://localhost:5173`

## Configuration

### Backend Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
cd backend
cp .env.example .env
# Edit .env with your values
```

Required variables:
- `GEMINI_API_KEY` - Your Gemini API key (required)
- `DATA_SOURCE_URL` - Generic data source URL with full endpoint path (required for generic data source mode)
  - Example: `https://api.example.com/notifications` (must include the endpoint path)

Optional variables:
- `PORT` - Server port (default: 3000)
- `GEMINI_MODEL` - Model name (default: gemini-3-pro-preview)
- `DATA_SOURCE_PARAMS` - Query parameters for data source, format: "key1=value1&key2=value2" (e.g., "days=7")
- `LOG_LEVEL` - Log level: DEBUG, INFO, WARN, ERROR (default: INFO)
- `LOG_FORMAT` - Log format: json or text (default: text)

See [Environment Setup Guide](docs/ENVIRONMENT_SETUP.md) for detailed configuration.

### Frontend Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
cd frontend
cp .env.example .env
# Edit .env if needed (defaults work for local development)
```

Optional variables:
- `VITE_API_URL` - Backend API URL (default: http://localhost:3000)

## Usage

1. Select a template type (executive, technical, mixed, or bundle-flow)
2. Choose input mode:
   - **Generic Data Source Mode**: Uses `DATA_SOURCE_URL` and `DATA_SOURCE_PARAMS` from backend environment
   - **Decoupled Mode**: Use a data ID from `/api/data` endpoint
   - **Direct Mode**: Provide JSON data directly
3. Click "Generate Insights"
4. Wait for the AI to process and return results
5. View the formatted results in the UI

## API Documentation

### POST /api/generate

Generate insights using AI with function calling.

**Request Body (Decoupled Mode - Recommended):**
```json
{
  "template": "executive",
  "dataId": "data-1234567890-abc123"
}
```

**Request Body (Generic Data Source Mode - Uses Environment Variables):**
```json
{
  "template": "executive"
}
```
Note: Generic data source mode uses `DATA_SOURCE_URL` and `DATA_SOURCE_PARAMS` from backend environment.
Example: `DATA_SOURCE_URL="https://api.example.com/notifications"`, `DATA_SOURCE_PARAMS="days=7"`

**Request Body (Coupled Mode - Direct Input):**
```json
{
  "template": "executive",
  "inputData": [{"id": 1, "value": 100}]
}
```

**Response:**
```json
{
  "success": true,
  "template": "executive",
  "insights": {
    "generalState": {...},
    "categories": [...]
  },
  "timestamp": "2025-01-15T10:00:00.000Z",
  "dataCount": 42
}
```

### POST /api/data

Store input data and get a data ID for later use (decoupled mode).

**Request Body:**
```json
{
  "inputData": [{"id": 1, "value": 100}],
  "ttl": 3600000
}
```

**Response:**
```json
{
  "success": true,
  "dataId": "data-1234567890-abc123",
  "dataCount": 1,
  "timestamp": "2025-01-15T10:00:00.000Z",
  "ttl": 3600000
}
```

### GET /health

Health check endpoint with detailed component status.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-01-15T10:00:00.000Z",
  "service": "genai-poc-backend",
  "checks": {
    "dataStore": {"status": "ok", "message": "42 entries, 100KB"},
    "diskSpace": {"status": "ok", "message": "Output directory accessible"},
    "geminiApi": {"status": "ok", "message": "API key configured"}
  }
}
```

### GET /metrics

Application metrics endpoint.

**Response:**
```json
{
  "requests": {
    "total": 1234,
    "byEndpoint": {...},
    "byStatus": {...}
  },
  "durations": {
    "p50": 250,
    "p95": 1200,
    "p99": 3000,
    "average": 450
  },
  "gemini": {
    "callCount": 500,
    "averageDuration": 3500,
    "errorCount": 5
  },
  "uptime": 3600,
  "timestamp": "2025-01-15T10:00:00.000Z"
}
```

## How It Works

1. **Data Fetching**: Backend fetches data from the configured data source (using `DATA_SOURCE_URL` and `DATA_SOURCE_PARAMS` from environment, or from request body)
2. **Prompt Building**: System builds a prompt with the fetched data and instructions
3. **Function Declaration**: A function declaration is created with the expected schema
4. **AI Generation**: Gemini API is called with the prompt and function declaration
5. **Function Call Extraction**: The response is parsed to extract function calls
6. **Validation**: Function call arguments are validated against the schema
7. **Storage**: Validated results are saved and returned to the frontend

## Project Structure

```
GenAI-With-response-Tool/
├── backend/           # Express backend service
│   ├── src/
│   │   ├── index.ts
│   │   ├── routes/
│   │   ├── services/
│   │   ├── middleware/
│   │   ├── utils/
│   │   ├── types/
│   │   ├── prompts/
│   │   └── templates/
│   ├── tests/         # Integration tests
│   ├── Containerfile  # Container build file
│   └── package.json
├── frontend/          # React frontend application
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   └── types/
│   ├── Containerfile  # Container build file
│   └── package.json
├── k8s/               # Kubernetes manifests
│   ├── base/          # Base K8s resources
│   └── openshift/     # OpenShift-specific resources
├── scripts/           # Deployment and build scripts
├── docs/              # Documentation
│   ├── DEPLOYMENT.md
│   ├── ENVIRONMENT_SETUP.md
│   └── MONITORING.md
└── README.md
```

## Troubleshooting

### Backend won't start

- Check that `GEMINI_API_KEY` is set in `.env`
- Verify Node.js version is >= 18.0.0
- Check if port 3000 is already in use

### Frontend can't connect to backend

- Verify backend is running on port 3000
- Check `VITE_API_URL` in frontend `.env`
- Check browser console for CORS errors

### AI doesn't call the function

- Check system instructions in the prompt
- Verify function declaration is correctly formatted
- Check Gemini API response in backend logs
- Fallback JSON parsing will attempt to extract JSON from text

### Validation errors

- Ensure template matches the expected schema
- Check that insights object contains required fields
- Review validation error messages in the response

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License - see LICENSE file for details

## Example Usage

### Backend API Call

```bash
# Generic data source mode (uses DATA_SOURCE_URL and DATA_SOURCE_PARAMS from environment)
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{
    "template": "executive"
  }'

# Decoupled mode
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{
    "template": "executive",
    "dataId": "data-1234567890-abc123"
  }'
```

### Frontend Integration

```typescript
import { generateInsights } from './services/genai-api';

const result = await generateInsights({
  template: 'executive',
  days: 7
});

console.log(result.insights);
```

## Troubleshooting

### Backend won't start

**Problem**: Backend server fails to start

**Solutions**:
- Check that `GEMINI_API_KEY` is set in `.env`
- Verify Node.js version is >= 18.0.0: `node --version`
- Check if port 3000 is already in use: `lsof -i :3000`
- Review error logs in console

### Frontend can't connect to backend

**Problem**: Frontend shows connection errors

**Solutions**:
- Verify backend is running on port 3000
- Check `VITE_API_URL` in frontend `.env` matches backend URL
- Check browser console for CORS errors
- Verify proxy configuration in `vite.config.ts`

### AI doesn't call the function

**Problem**: AI returns text instead of calling function

**Solutions**:
- Check system instructions in prompt building
- Verify function declaration is correctly formatted
- Check Gemini API response in backend logs
- Fallback JSON parsing will attempt to extract JSON from text
- Ensure prompt explicitly states function calling is mandatory

### Validation errors

**Problem**: Function call arguments fail validation

**Solutions**:
- Ensure template matches the expected schema
- Check that insights object contains required fields for template
- Review validation error messages in the response
- Verify function declaration schema matches validation logic

### Timeout errors

**Problem**: Requests timeout before completion

**Solutions**:
- Increase timeout in frontend API client (default: 5 minutes)
- Check network connectivity
- Verify data source service is accessible (check `DATA_SOURCE_URL` configuration)
- Check Gemini API status

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Author

Created as a POC to validate function calling for structured output enforcement.

## Deployment

The application can be deployed to Kubernetes or OpenShift. See the deployment guides for detailed instructions:

- **[Production Deployment Guide](docs/DEPLOYMENT.md)** - Complete deployment instructions
- **[Environment Setup Guide](docs/ENVIRONMENT_SETUP.md)** - ConfigMaps and Secrets configuration
- **[Monitoring Guide](docs/MONITORING.md)** - Metrics and observability
- **[Kubernetes Manifests](k8s/README.md)** - K8s resource documentation

### Quick Deploy

```bash
# Build containers
./scripts/build-containers.sh

# Deploy to Kubernetes
./scripts/deploy-k8s.sh <namespace>

# Or deploy to OpenShift
./scripts/deploy-openshift.sh <namespace>
```

## Testing

Run integration tests:

```bash
cd backend
npm test
```

For coverage:

```bash
npm run test:coverage
```

## Monitoring

The application exposes monitoring endpoints:

- **Health Check**: `GET /health` - Detailed health status with component checks
- **Metrics**: `GET /metrics` - Application metrics (request counts, durations, errors)

See [Monitoring Guide](docs/MONITORING.md) for details.

## Related Resources

- [Gemini API Documentation](https://ai.google.dev/gemini-api/docs)
- [Function Calling Guide](https://ai.google.dev/gemini-api/docs/function-calling)
- [Gemini 3 Developer Guide](https://ai.google.dev/gemini-api/docs/gemini-3)
- [Medium Article](#) (Coming soon)

