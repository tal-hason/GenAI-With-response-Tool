# Templates Directory

This directory contains template configurations for different analysis types. Each template defines its schema, prompts, and system instructions.

## Template Structure

Each template is a JSON file with the following structure:

```json
{
  "name": "template-name",
  "description": "Description of what this template does",
  "schema": {
    "type": "object",
    "properties": {
      "template": { ... },
      "conversationId": { ... },
      "insights": { ... }
    },
    "required": ["template", "insights"]
  },
  "prompt": "Template-specific prompt guidance for the AI",
  "systemInstruction": "Template-specific system instruction for the AI"
}
```

## Available Templates

### `executive.json`
High-level business insights and summaries for executive audiences.

**Schema Features:**
- `generalState` object with overallStatus, keyMetrics, summary
- `categories` array with categorized insights

**Use Case:** Executive dashboards, business reviews, strategic decision-making

### `technical.json`
Detailed technical metrics and measurements for engineering teams.

**Schema Features:**
- `generalState` object
- `technicalMetrics` object with detailed measurements

**Use Case:** Technical analysis, performance monitoring, root cause analysis

### `mixed.json`
Combines business and technical insights for mixed audiences.

**Schema Features:**
- `generalState` object
- `mixedState` object combining business and technical perspectives

**Use Case:** Cross-functional teams, comprehensive analysis

### `bundle-flow.json`
Version and bundle tracking insights for release management.

**Schema Features:**
- `version` string identifier
- `bundles` array with bundle flow data
- `processInsights` object

**Use Case:** Release tracking, pipeline monitoring, version management

## Adding a New Template

1. Create a new JSON file: `your-template.json`
2. Follow the template structure above
3. Define your schema in the `schema` field
4. Add template-specific prompt guidance
5. Add template-specific system instruction
6. The template will be automatically available after server restart

## Schema Guidelines

- Use OpenAPI 3.0 JSON Schema format
- Arrays must include `items` field (required by Gemini API)
- Avoid deeply nested `required` arrays (can cause MALFORMED_FUNCTION_CALL errors)
- Keep descriptions clear and specific
- Use `enum` for constrained string values

## Prompt Guidelines

- Be specific about what the AI should focus on
- Connect to the template's purpose
- Guide the AI toward the expected output structure
- Keep it concise but informative

## System Instruction Guidelines

- Define the AI's role for this template
- Specify the target audience
- Guide the analysis approach
- Keep it focused and actionable

## Example: Creating a Custom Template

```json
{
  "name": "security",
  "description": "Security-focused analysis template",
  "schema": {
    "type": "object",
    "properties": {
      "template": {
        "type": "string",
        "enum": ["executive", "technical", "mixed", "bundle-flow", "security"]
      },
      "insights": {
        "type": "object",
        "properties": {
          "securityAlerts": {
            "type": "array",
            "items": {
              "type": "object",
              "description": "Security alert with severity, CVE, and remediation"
            }
          },
          "complianceStatus": {
            "type": "object",
            "description": "Compliance status and requirements"
          }
        }
      }
    },
    "required": ["template", "insights"]
  },
  "prompt": "Focus on security vulnerabilities, compliance issues, and remediation recommendations. Prioritize critical security alerts.",
  "systemInstruction": "You are a security analyst. Your analysis should identify security risks, compliance gaps, and provide actionable remediation steps."
}
```

## Loading Templates

Templates are automatically loaded by the `template-loader.ts` service:

```typescript
import { loadTemplate } from './services/template-loader.js';

const template = loadTemplate('executive');
console.log(template.description);
console.log(template.schema);
```

## Caching

Templates are cached in memory for performance. To reload a template during development:

```typescript
import { reloadTemplate } from './services/template-loader.js';

reloadTemplate('executive');
```

## Validation

Templates are validated when loaded:
- Required fields must be present
- Schema must be valid JSON Schema
- Template name must match filename

## Best Practices

1. **Keep schemas focused** - Each template should have a clear purpose
2. **Use descriptive names** - Template names should be self-explanatory
3. **Document your schema** - Use descriptions to guide the AI
4. **Test thoroughly** - Verify templates work with actual data
5. **Version control** - Commit template changes with clear messages

