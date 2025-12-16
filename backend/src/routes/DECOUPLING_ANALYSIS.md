# Input and Template Coupling Analysis

## Current State

**They ARE coupled in the API request:**
```json
{
  "template": "executive",      // ← Template (output format)
  "inputData": [...],            // ← Input (data to analyze)
  "dataSource": {...}            // ← Input source
}
```

**But they are NOT coupled in logic:**
- Template = **OUTPUT schema** (what structure the AI should return)
- Input = **INPUT data** (what data to analyze)
- These are **independent concerns**

## The Problem

1. **Same request** = Appears coupled
2. **Can't reuse** input with different templates easily
3. **Can't reuse** template with different inputs easily
4. **Mixed concerns** in one endpoint

## Solution: Decouple via Data ID

Allow input to be registered separately, then referenced:

### Step 1: Register Input Data
```json
POST /api/data
{
  "inputData": [...],
  "dataSource": {...}
}
Response: { "dataId": "abc123", "dataCount": 42 }
```

### Step 2: Generate with Template
```json
POST /api/generate
{
  "template": "executive",
  "dataId": "abc123"  // ← Reference to registered data
}
```

### Benefits:
- ✅ Input and template are independent
- ✅ Reuse same input with multiple templates
- ✅ Reuse same template with different inputs
- ✅ Clear separation of concerns
- ✅ Can still support direct mode (backward compatible)

