# Prompts Directory

This directory contains external prompt templates and system instructions used by the GenAI POC.

## Files

### `system-instruction.txt`
System instruction template that defines the AI's role and behavior. This is passed to the Gemini API as the system instruction.

**Template Variables:**
- `{template}` - Replaced with the template type (executive, technical, mixed, bundle-flow)

### `user-prompt.txt`
User prompt template that instructs the AI to analyze data and call the function.

**Template Variables:**
- `{dataContext}` - Replaced with formatted notification data
- `{template}` - Replaced with the template type

## Usage

Prompts are loaded by the `prompt-loader.ts` service and automatically substituted with the appropriate values.

## Editing Prompts

You can edit these files directly without changing code. The prompts are cached in memory for performance, but will be reloaded on server restart.

For development with hot-reload, you can use the `reloadPrompt()` function:

```typescript
import { reloadPrompt } from '../services/prompt-loader.js';

// Reload a specific prompt
reloadPrompt('system-instruction.txt');
```

## Template Variable Syntax

Use `{variableName}` syntax for template variables. The prompt loader will replace these with actual values when building prompts.

## Best Practices

1. **Keep prompts focused** - Each prompt should have a clear, single purpose
2. **Use clear instructions** - Be explicit about what the AI should do
3. **Test changes** - After modifying prompts, test with different templates
4. **Version control** - Commit prompt changes with descriptive messages

