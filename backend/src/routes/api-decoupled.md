# Decoupled Input and Template Architecture

## Current Coupling Issue

Currently, input data and template are specified together in a single request:

```json
{
  "template": "executive",
  "inputData": [...],
  "dataSource": {...}
}
```

This creates unnecessary coupling - you should be able to:
- Use the same input with different templates
- Use different inputs with the same template
- Specify them independently

## Proposed Decoupled Architecture

### Option 1: Separate Endpoints

**POST /api/data** - Store/register input data
```json
{
  "dataId": "data-123",
  "inputData": [...],
  "dataSource": {...}
}
```

**POST /api/generate** - Generate with stored data
```json
{
  "template": "executive",
  "dataId": "data-123"
}
```

### Option 2: Two-Step Process

**Step 1: Prepare Data**
```json
POST /api/prepare
{
  "inputData": [...],
  "dataSource": {...}
}
Response: { "dataId": "abc123" }
```

**Step 2: Generate**
```json
POST /api/generate
{
  "template": "executive",
  "dataId": "abc123"
}
```

### Option 3: Keep Current + Add Data ID Support

Allow both approaches:
- Direct (current): `{ template, inputData }`
- Decoupled: `{ template, dataId }`

## Benefits of Decoupling

1. **Reusability**: Use same input with multiple templates
2. **Flexibility**: Mix and match inputs and templates
3. **Caching**: Store inputs for repeated analysis
4. **Async Processing**: Prepare data separately from generation
5. **Better API Design**: Clear separation of concerns

