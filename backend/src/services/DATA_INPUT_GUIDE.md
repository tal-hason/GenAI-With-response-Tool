# Generic Data Input Guide

The GenAI POC now supports **generic JSON input** from multiple sources. You're no longer limited to notification services - you can use any JSON data!

## Supported Input Methods

### 1. HTTP API (GET or POST)

Fetch data from any HTTP endpoint:

```json
{
  "template": "executive",
  "dataSource": {
    "type": "http",
    "url": "https://api.example.com/data",
    "method": "GET",
    "params": {
      "days": 7,
      "filter": "active"
    },
    "headers": {
      "Authorization": "Bearer token"
    }
  }
}
```

**POST Example:**
```json
{
  "template": "technical",
  "dataSource": {
    "type": "http",
    "url": "https://api.example.com/query",
    "method": "POST",
    "headers": {
      "Content-Type": "application/json"
    },
    "body": {
      "query": "SELECT * FROM events WHERE date > '2025-01-01'"
    }
  }
}
```

### 2. Direct JSON Input

Send JSON data directly in the request body:

```json
{
  "template": "executive",
  "inputData": [
    {
      "id": "1",
      "type": "event",
      "message": "Something happened",
      "timestamp": "2025-01-15T10:00:00Z"
    },
    {
      "id": "2",
      "type": "alert",
      "message": "Another event",
      "timestamp": "2025-01-15T11:00:00Z"
    }
  ],
  "dataLabel": "Events"
}
```

**Object Input:**
```json
{
  "template": "technical",
  "inputData": {
    "metrics": {
      "cpu": 85,
      "memory": 72,
      "disk": 45
    },
    "status": "healthy",
    "timestamp": "2025-01-15T10:00:00Z"
  },
  "dataLabel": "System Metrics"
}
```

### 3. Local File

Read data from a local JSON file:

```json
{
  "template": "mixed",
  "dataSource": {
    "type": "file",
    "filePath": "./data/input.json"
  },
  "dataLabel": "Analysis Data"
}
```

**Absolute Path:**
```json
{
  "template": "bundle-flow",
  "dataSource": {
    "type": "file",
    "filePath": "/home/user/data/release-data.json"
  }
}
```

### 4. Inline Data

Provide data directly in the dataSource config:

```json
{
  "template": "executive",
  "dataSource": {
    "type": "inline",
    "data": {
      "items": [
        { "id": 1, "value": 100 },
        { "id": 2, "value": 200 }
      ]
    }
  }
}
```

### 5. Legacy Mode (Backward Compatibility)

For generic data source mode, simply omit dataId, inputData, and dataSource:

```json
{
  "template": "executive"
}
```

This will use the `DATA_SOURCE_URL` and `DATA_SOURCE_PARAMS` environment variables (e.g., `DATA_SOURCE_URL="https://api.example.com/notifications"`, `DATA_SOURCE_PARAMS="days=7"`).

## Data Format

The system accepts **any JSON structure**:
- ✅ Arrays: `[{...}, {...}]`
- ✅ Objects: `{ "key": "value" }`
- ✅ Nested structures: `{ "data": { "items": [...] } }`
- ✅ Mixed types: Any valid JSON

## Data Label

Use `dataLabel` to customize how the data appears in prompts:

```json
{
  "template": "executive",
  "inputData": [...],
  "dataLabel": "Customer Feedback"
}
```

This will appear in the prompt as:
```
## Customer Feedback (42 total)
```

## Examples

### Example 1: GitHub Issues

```json
{
  "template": "technical",
  "dataSource": {
    "type": "http",
    "url": "https://api.github.com/repos/owner/repo/issues",
    "method": "GET",
    "headers": {
      "Authorization": "token YOUR_TOKEN"
    },
    "params": {
      "state": "open",
      "per_page": 50
    }
  },
  "dataLabel": "GitHub Issues"
}
```

### Example 2: Database Query Results

```json
{
  "template": "executive",
  "inputData": {
    "query": "SELECT * FROM sales WHERE date > '2025-01-01'",
    "results": [
      { "id": 1, "amount": 1000, "date": "2025-01-15" },
      { "id": 2, "amount": 2000, "date": "2025-01-16" }
    ]
  },
  "dataLabel": "Sales Data"
}
```

### Example 3: Log Analysis

```json
{
  "template": "technical",
  "dataSource": {
    "type": "file",
    "filePath": "./logs/error-logs.json"
  },
  "dataLabel": "Error Logs"
}
```

### Example 4: API Response

```json
{
  "template": "mixed",
  "inputData": {
    "status": "success",
    "data": {
      "users": [
        { "id": 1, "name": "Alice", "active": true },
        { "id": 2, "name": "Bob", "active": false }
      ],
      "total": 2
    }
  },
  "dataLabel": "User Data"
}
```

## Error Handling

The system handles errors gracefully:

- **HTTP Errors**: Returns detailed error information
- **File Not Found**: Clear error message with file path
- **Invalid JSON**: Parsing error details
- **Missing Data Source**: Helpful error message

## Best Practices

1. **Use appropriate data source type** for your use case
2. **Set dataLabel** to make prompts clearer
3. **Limit data size** - Large arrays are truncated in prompts (first 20 items)
4. **Use HTTP for dynamic data** - Real-time data from APIs
5. **Use file for static data** - Pre-generated JSON files
6. **Use inline for testing** - Quick testing with sample data

## Migration from Notification Service

If you're migrating from the old notification-based approach:

**Old:**
```json
{
  "template": "executive",
  "days": 7
}
```

**New (explicit):**
```json
{
  "template": "executive",
  "dataSource": {
    "type": "http",
    "url": "https://notification-service.example.com/notifications",
    "method": "GET",
    "params": { "days": 7 }
  }
}
```

**Or keep using legacy mode** - it still works!

## API Response

The response includes a generic `dataCount` field:

```json
{
  "success": true,
  "template": "executive",
  "insights": {...},
  "timestamp": "2025-01-15T10:00:00.000Z",
  "dataCount": 42
}
```

- For arrays: `dataCount` = array length
- For objects: `dataCount` = 1
- For null/undefined: `dataCount` = 0

