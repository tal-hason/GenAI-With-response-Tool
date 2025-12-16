# Template System Architecture

## Overview

The template system allows you to define analysis templates as external JSON files. Each template includes:
- **Schema**: OpenAPI 3.0 schema for function declaration
- **Prompt**: Template-specific prompt guidance
- **System Instruction**: Template-specific system instruction

## File Structure

```
backend/src/templates/
├── README.md              # Template documentation
├── TEMPLATE_SYSTEM.md     # This file
├── executive.json         # Executive template
├── technical.json         # Technical template
├── mixed.json            # Mixed template
└── bundle-flow.json       # Bundle-flow template
```

## Template JSON Structure

Each template file follows this structure:

```json
{
  "name": "template-name",
  "description": "What this template does",
  "schema": {
    "type": "object",
    "properties": {
      "template": { ... },
      "conversationId": { ... },
      "insights": { ... }
    },
    "required": ["template", "insights"]
  },
  "prompt": "Template-specific prompt guidance",
  "systemInstruction": "Template-specific system instruction"
}
```

## How It Works

### 1. Template Loading

Templates are loaded by `template-loader.ts`:

```typescript
import { loadTemplate } from './services/template-loader.js';

const template = loadTemplate('executive');
// Returns: { name, description, schema, prompt, systemInstruction }
```

### 2. Function Declaration Generation

The function handler uses the template schema:

```typescript
// In function-handler.ts
export function getFinalAnalysisFunctionDeclaration(template: string) {
  const templateConfig = loadTemplate(template);
  
  return {
    functionDeclaration: {
      name: 'ai_insights_finalAnalysis',
      description: `MANDATORY: Submit final analysis...`,
      parameters: templateConfig.schema  // ← Uses template schema
    }
  };
}
```

### 3. Prompt Building

The prompt loader combines base prompts with template-specific guidance:

```typescript
// In prompt-loader.ts
export function buildUserPrompt(dataContext: string, template: string) {
  const basePrompt = loadPrompt('user-prompt.txt');
  const templateConfig = loadTemplate(template);
  
  // Combines base prompt + template-specific guidance
  return `${basePrompt}\n\n## Template-Specific Analysis Focus\n\n${templateConfig.prompt}`;
}
```

### 4. System Instruction Building

System instructions are also combined:

```typescript
export function buildSystemInstruction(template: string) {
  const baseInstruction = loadPrompt('system-instruction.txt');
  const templateConfig = loadTemplate(template);
  
  // Combines base instruction + template-specific instruction
  return `${baseInstruction}\n\nTemplate-Specific Guidance:\n${templateConfig.systemInstruction}`;
}
```

## Adding a New Template

1. **Create template file**: `backend/src/templates/your-template.json`

2. **Define the schema**:
   ```json
   {
     "name": "your-template",
     "description": "Your template description",
     "schema": {
       "type": "object",
       "properties": {
         "template": { "type": "string", "enum": ["your-template"] },
         "insights": {
           "type": "object",
           "properties": {
             "yourField": { "type": "string" }
           }
         }
       },
       "required": ["template", "insights"]
     },
     "prompt": "Your template-specific prompt guidance",
     "systemInstruction": "Your template-specific system instruction"
   }
   ```

3. **Update `getAvailableTemplates()`** in `template-loader.ts`:
   ```typescript
   return ['executive', 'technical', 'mixed', 'bundle-flow', 'your-template'];
   ```

4. **Restart the backend** - The template will be automatically available!

## Benefits

1. **No Code Changes**: Add new templates without touching code
2. **Easy Maintenance**: Update templates by editing JSON files
3. **Version Control**: Track template changes in Git
4. **Flexibility**: Each template can have unique schema, prompts, and instructions
5. **Separation of Concerns**: Templates separate from business logic

## Template Validation

Templates are validated when loaded:
- Required fields must be present
- Schema must be valid JSON Schema
- Template name must match filename

## Caching

Templates are cached in memory for performance. To reload during development:

```typescript
import { reloadTemplate } from './services/template-loader.js';

reloadTemplate('executive');
```

## Example: Custom Security Template

```json
{
  "name": "security",
  "description": "Security-focused analysis template",
  "schema": {
    "type": "object",
    "properties": {
      "template": {
        "type": "string",
        "enum": ["security"]
      },
      "insights": {
        "type": "object",
        "properties": {
          "securityAlerts": {
            "type": "array",
            "items": {
              "type": "object",
              "description": "Security alert"
            }
          },
          "complianceStatus": {
            "type": "object",
            "description": "Compliance status"
          }
        }
      }
    },
    "required": ["template", "insights"]
  },
  "prompt": "Focus on security vulnerabilities, compliance issues, and remediation recommendations.",
  "systemInstruction": "You are a security analyst. Identify security risks and provide actionable remediation steps."
}
```

## Integration Points

1. **Function Handler** (`function-handler.ts`): Uses template schema for function declarations
2. **Prompt Loader** (`prompt-loader.ts`): Combines base prompts with template-specific guidance
3. **API Routes** (`routes/api.ts`): Uses template loader indirectly through function handler and prompt loader
4. **Validation** (`function-handler.ts`): Uses template schema for validation

## Best Practices

1. **Keep schemas focused** - Each template should have a clear, single purpose
2. **Use descriptive names** - Template names should be self-explanatory
3. **Document your schema** - Use descriptions to guide the AI
4. **Test thoroughly** - Verify templates work with actual data
5. **Version control** - Commit template changes with clear messages
6. **Follow OpenAPI 3.0** - Ensure schemas are valid JSON Schema
7. **Include items for arrays** - Arrays must have `items` field (Gemini API requirement)

