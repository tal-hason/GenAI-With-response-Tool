# Article Code Examples

Pre-formatted code examples ready for inclusion in the Medium article.

## Function Declaration Example

```typescript
// Function declaration for executive template
const functionDeclaration = {
  functionDeclaration: {
    name: 'ai_insights_finalAnalysis',
    description: 'MANDATORY: Submit final analysis insights...',
    parameters: {
      type: 'object',
      properties: {
        template: {
          type: 'string',
          enum: ['executive', 'technical', 'mixed', 'bundle-flow']
        },
        insights: {
          type: 'object',
          properties: {
            generalState: { type: 'object' },
            categories: { type: 'array' }
          },
          required: ['generalState']
        }
      },
      required: ['template', 'insights']
    }
  }
};
```

## API Request Example

```bash
# Generate insights for executive template
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{
    "template": "executive",
    "days": 7
  }'
```

## API Response Example

```json
{
  "success": true,
  "template": "executive",
  "insights": {
    "generalState": {
      "summary": "Release pipeline is healthy",
      "status": "operational"
    },
    "categories": [
      {
        "id": "builds",
        "title": "Build Status",
        "summary": "All builds successful",
        "severity": "low"
      }
    ]
  },
  "timestamp": "2025-01-15T10:00:00.000Z",
  "notificationsCount": 42
}
```

## Validation Logic Example

```typescript
function validateInsightsStructure(template: string, insights: any) {
  switch (template) {
    case 'executive':
      if (!insights.generalState && !insights.categories) {
        return { 
          valid: false, 
          error: 'Executive template requires generalState or categories' 
        };
      }
      break;
    // ... other templates
  }
  return { valid: true };
}
```

## Prompt Example

```typescript
const prompt = `# PHASE 2: GENERATE FINAL ANALYSIS

You have received the following notification data:

${dataContext}

## CRITICAL: MANDATORY FUNCTION CALL

**YOU MUST call the 'ai_insights_finalAnalysis' function to submit your analysis.**

**DO NOT return JSON directly in your response.**
**YOU MUST call the function with your insights as parameters.**`;
```

## Error Handling Example

```typescript
try {
  const response = await client.generateContent(prompt, tools);
  const functionCalls = client.extractFunctionCalls(response);
  
  if (functionCalls.length > 0) {
    // Handle function call
    const result = handleFinalAnalysisFunctionCall(functionCalls[0].args);
    return result;
  } else {
    // Fallback: parse JSON from text
    const textResponse = client.getTextResponse(response);
    const jsonMatch = textResponse.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
  }
} catch (error) {
  console.error('Generation failed:', error);
  throw error;
}
```

## Frontend Integration Example

```typescript
// React component using the API
const GenAIPOC = () => {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const response = await generateInsights({
        template: 'executive',
        days: 7
      });
      setResult(response);
    } catch (error) {
      console.error('Generation failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button onClick={handleGenerate} disabled={loading}>
        {loading ? 'Generating...' : 'Generate Insights'}
      </button>
      {result && <ResultViewer result={result} />}
    </div>
  );
};
```

## System Instruction Example

```typescript
const systemInstruction = `You are an AI insights analyst for release management.

Your task is to analyze notification data and generate insights.

CRITICAL REQUIREMENTS:
1. You MUST call the 'ai_insights_finalAnalysis' function
2. Do NOT return JSON directly in your response text
3. The function call is the ONLY way to complete this task`;
```

## Function Call Response Example

```typescript
// What Gemini returns
{
  candidates: [{
    content: {
      parts: [{
        functionCall: {
          name: 'ai_insights_finalAnalysis',
          args: {
            template: 'executive',
            insights: {
              generalState: {...},
              categories: [...]
            }
          }
        }
      }]
    }
  }]
}
```

## Validation Error Example

```typescript
// Invalid structure
{
  template: 'executive',
  insights: {
    summary: {...}  // Missing required 'generalState'
  }
}

// Validation result
{
  valid: false,
  error: 'Executive template requires generalState or categories'
}
```

## Complete Flow Example

```typescript
// 1. Fetch data
const notifications = await fetchNotifications(7);

// 2. Build prompt
const prompt = buildPrompt(formatNotifications(notifications), 'executive');

// 3. Get function declaration
const functionDecl = getFinalAnalysisFunctionDeclaration('executive');

// 4. Call Gemini
const response = await client.generateContent(prompt, [functionDecl]);

// 5. Extract function call
const functionCalls = client.extractFunctionCalls(response);

// 6. Validate and store
const result = handleFinalAnalysisFunctionCall(functionCalls[0].args);

// 7. Return to frontend
return { success: true, insights: result.insights };
```


