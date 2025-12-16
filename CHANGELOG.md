# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.0] - 2025-01-15

### Added

- **Production Readiness**
  - Containerization with multi-stage Containerfiles (Docker/Podman)
  - Kubernetes deployment manifests (Deployment, Service, ConfigMap, Secret)
  - OpenShift-specific resources (Routes, deployment overrides)
  - Deployment scripts for both vanilla K8s and OpenShift
  - Comprehensive deployment documentation

- **Monitoring & Observability**
  - Metrics endpoint (`/metrics`) with request counts, durations, error tracking
  - Enhanced health check endpoint with component status checks
  - Structured logging with JSON format option
  - Request ID tracking for distributed tracing
  - Log level configuration (DEBUG, INFO, WARN, ERROR)

- **Testing**
  - Jest testing infrastructure with TypeScript/ES modules support
  - Integration tests for API endpoints (`/api/data`, `/api/generate`, `/health`)
  - Service layer tests (gemini-client, function-handler, data-fetcher)
  - Test coverage reporting

- **Input Validation & Error Handling**
  - Validation middleware for template enums, numeric ranges, data formats
  - Standardized error responses with error codes
  - Centralized error handler middleware
  - Sanitized request logging to prevent sensitive data exposure

- **Configuration Management**
  - Environment variable examples (`.env.example` files)
  - Removed hardcoded URLs (notification service now required in env)
  - Documented in-memory data store limitations and migration path

- **Documentation**
  - Production deployment guide
  - Environment setup guide with security best practices
  - Monitoring and observability guide
  - Kubernetes manifests documentation

### Changed

- Removed hardcoded notification service URL fallback
- Standardized all error responses to consistent format
- Enhanced logging with log levels and sanitization
- Updated architecture documentation with data store limitations

### Security

- Sanitized request logging to prevent API key exposure
- Non-root user in container images
- Secrets management documentation and best practices

## [1.0.0] - 2025-01-15

### Added

- Initial release of GenAI POC application
- Backend Express server with Gemini API integration
- Frontend React application with Vite
- Function calling implementation for output enforcement
- Support for multiple template types (executive, technical, mixed, bundle-flow)
- Real-time notification data fetching
- Schema validation for function call arguments
- Fallback JSON parsing when function not called
- Responsive UI with result viewer
- Comprehensive documentation (README, ARCHITECTURE)
- TypeScript support throughout
- Error handling and user feedback

### Features

- POST /api/generate endpoint for triggering AI generation
- Template-specific function declaration schemas
- JSON result storage and retrieval
- Health check endpoint
- CORS support for frontend-backend communication

