# Monitoring Guide

This guide explains the monitoring and observability features available in the GenAI POC application.

## Overview

The application provides monitoring through:

1. **Metrics Endpoint** (`/metrics`): Application metrics in JSON format
2. **Health Check** (`/health`): Detailed health status with component checks
3. **Structured Logging**: JSON-formatted logs with request ID tracking

## Metrics Endpoint

### Accessing Metrics

```bash
# Direct access
curl http://localhost:3000/metrics

# Through Kubernetes port-forward
kubectl port-forward -n genai-poc svc/genai-poc-backend 3000:3000
curl http://localhost:3000/metrics
```

### Metrics Structure

The metrics endpoint returns JSON with the following structure:

```json
{
  "requests": {
    "total": 1234,
    "byEndpoint": {
      "POST /api/generate": 500,
      "POST /api/data": 300,
      "GET /health": 434
    },
    "byStatus": {
      "200": 1000,
      "400": 150,
      "500": 84
    }
  },
  "durations": {
    "p50": 250,
    "p95": 1200,
    "p99": 3000,
    "average": 450
  },
  "dataStore": {
    "totalEntries": 42,
    "totalSize": 102400
  },
  "gemini": {
    "callCount": 500,
    "averageDuration": 3500,
    "errorCount": 5
  },
  "errors": {
    "total": 84,
    "byType": {
      "AppError": 50,
      "ValidationError": 20,
      "UnknownError": 14
    }
  },
  "uptime": 3600,
  "timestamp": "2025-01-15T10:00:00.000Z"
}
```

### Metrics Explained

#### Request Metrics

- **total**: Total number of requests processed
- **byEndpoint**: Request count grouped by endpoint
- **byStatus**: Request count grouped by HTTP status code

#### Duration Metrics

- **p50**: 50th percentile (median) response time in milliseconds
- **p95**: 95th percentile response time in milliseconds
- **p99**: 99th percentile response time in milliseconds
- **average**: Average response time in milliseconds

#### Data Store Metrics

- **totalEntries**: Number of entries in the in-memory data store
- **totalSize**: Total size of stored data in bytes

#### Gemini API Metrics

- **callCount**: Total number of Gemini API calls
- **averageDuration**: Average duration of Gemini API calls in milliseconds
- **errorCount**: Number of failed Gemini API calls

#### Error Metrics

- **total**: Total number of errors
- **byType**: Error count grouped by error type

#### System Metrics

- **uptime**: Server uptime in seconds
- **timestamp**: Current timestamp

## Health Check Endpoint

### Accessing Health Check

```bash
# Direct access
curl http://localhost:3000/health

# Through Kubernetes port-forward
kubectl port-forward -n genai-poc svc/genai-poc-backend 3000:3000
curl http://localhost:3000/health
```

### Health Check Response

The health endpoint returns detailed status for each component:

```json
{
  "status": "healthy",
  "timestamp": "2025-01-15T10:00:00.000Z",
  "service": "genai-poc-backend",
  "checks": {
    "dataStore": {
      "status": "ok",
      "message": "42 entries, 100KB"
    },
    "diskSpace": {
      "status": "ok",
      "message": "Output directory accessible"
    },
    "geminiApi": {
      "status": "ok",
      "message": "API key configured"
    }
  }
}
```

### Health Status Values

- **healthy**: All checks passed
- **degraded**: Some checks failed but service is operational
- **unhealthy**: Critical checks failed, service may not be operational

### HTTP Status Codes

- **200**: Service is healthy or degraded (operational)
- **503**: Service is unhealthy (not operational)

## Structured Logging

### Log Format

Logs can be configured in two formats:

#### Text Format (Default)

```
ℹ️ [2025-01-15T10:00:00.000Z] [INFO] [req-1234567890-abc123] GET /health
```

#### JSON Format

Set `LOG_FORMAT=json` to enable JSON logging:

```json
{
  "timestamp": "2025-01-15T10:00:00.000Z",
  "level": "INFO",
  "message": "GET /health",
  "requestId": "req-1234567890-abc123",
  "meta": {
    "query": {},
    "headers": {
      "content-type": "application/json"
    }
  }
}
```

### Log Levels

- **DEBUG**: Detailed debugging information (includes request bodies)
- **INFO**: General operational information
- **WARN**: Warning messages
- **ERROR**: Error messages

Set log level via `LOG_LEVEL` environment variable.

### Request ID Tracking

Each request is assigned a unique request ID that appears in:
- Log messages
- Response headers (`x-request-id`)
- Error responses

Use request IDs to trace requests across logs:

```bash
# Find all logs for a specific request
kubectl logs -n genai-poc -l app=genai-poc-backend | grep req-1234567890-abc123
```

## Monitoring Integration

### Prometheus (Future)

The metrics endpoint can be extended to support Prometheus format:

```prometheus
# Example Prometheus metrics format
genai_poc_requests_total{endpoint="/api/generate",status="200"} 500
genai_poc_request_duration_ms{quantile="0.95"} 1200
genai_poc_gemini_calls_total 500
```

### Grafana Dashboards

Create dashboards using the metrics endpoint:

1. Configure Prometheus to scrape `/metrics` endpoint
2. Create Grafana dashboards with queries like:
   - Request rate: `rate(genai_poc_requests_total[5m])`
   - Error rate: `rate(genai_poc_errors_total[5m])`
   - P95 latency: `genai_poc_request_duration_ms{quantile="0.95"}`

### Alerting Recommendations

Set up alerts for:

- **High Error Rate**: `errors.total / requests.total > 0.05`
- **High Latency**: `durations.p95 > 5000`
- **Gemini API Failures**: `gemini.errorCount > 10`
- **Unhealthy Status**: Health check returns `unhealthy`
- **High Memory Usage**: Data store size > threshold

## Log Analysis

### Viewing Logs

```bash
# All logs
kubectl logs -n genai-poc -l app=genai-poc-backend

# Follow logs
kubectl logs -n genai-poc -l app=genai-poc-backend -f

# Last 100 lines
kubectl logs -n genai-poc -l app=genai-poc-backend --tail=100

# Specific pod
kubectl logs -n genai-poc <pod-name>
```

### Filtering Logs

```bash
# Errors only
kubectl logs -n genai-poc -l app=genai-poc-backend | grep ERROR

# Specific request ID
kubectl logs -n genai-poc -l app=genai-poc-backend | grep req-1234567890-abc123

# JSON logs (if using JSON format)
kubectl logs -n genai-poc -l app=genai-poc-backend | jq '.level == "ERROR"'
```

## Troubleshooting

### Metrics Not Updating

- Check if requests are being processed
- Verify metrics collection is enabled
- Check for errors in logs

### Health Check Failing

- Review individual check statuses
- Check logs for specific errors
- Verify configuration (secrets, configmaps)

### High Error Rates

- Review error types in metrics
- Check logs for error details
- Verify external service connectivity (Gemini API, notification service)

## See Also

- [Deployment Guide](DEPLOYMENT.md)
- [Environment Setup Guide](ENVIRONMENT_SETUP.md)

