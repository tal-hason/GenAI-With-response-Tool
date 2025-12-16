/**
 * Prompt Loader Service
 * 
 * Loads and manages prompt templates and system instructions from external files.
 * This allows for easy updates to prompts without code changes.
 */

import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { loadTemplate } from './template-loader.js';

// Get current directory for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Path to prompts directory
const PROMPTS_DIR = join(__dirname, '../prompts');

// Cache for loaded prompts (optional optimization)
const promptCache: Map<string, string> = new Map();

/**
 * Load a prompt template from file
 * 
 * @param filename - Name of the prompt file (e.g., 'system-instruction.txt')
 * @returns The prompt content as a string
 * @throws Error if file cannot be read
 * 
 * @example
 * ```typescript
 * const systemInstruction = loadPrompt('system-instruction.txt');
 * ```
 */
export function loadPrompt(filename: string): string {
  // Check cache first
  if (promptCache.has(filename)) {
    return promptCache.get(filename)!;
  }

  try {
    const filePath = join(PROMPTS_DIR, filename);
    const content = readFileSync(filePath, 'utf-8');
    
    // Cache the content
    promptCache.set(filename, content);
    
    return content;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    throw new Error(`Failed to load prompt file '${filename}': ${errorMessage}`);
  }
}

/**
 * Build system instruction with template substitution
 * 
 * Combines the base system instruction with template-specific instructions
 * loaded from the template configuration.
 * 
 * @param template - Template type (executive, technical, mixed, bundle-flow)
 * @returns System instruction string with template substituted
 * 
 * @example
 * ```typescript
 * const instruction = buildSystemInstruction('executive');
 * ```
 */
export function buildSystemInstruction(template: string): string {
  // Load base system instruction
  const baseInstruction = loadPrompt('system-instruction.txt');
  
  // Load template-specific instruction
  const templateConfig = loadTemplate(template);
  
  // Combine base instruction with template-specific instruction
  const combinedInstruction = `${baseInstruction}\n\nTemplate-Specific Guidance:\n${templateConfig.systemInstruction}`;
  
  return combinedInstruction.replace(/{template}/g, template);
}

/**
 * Build user prompt with data context and template substitution
 * 
 * Combines the base user prompt with template-specific guidance
 * loaded from the template configuration.
 * 
 * @param dataContext - Formatted notification data
 * @param template - Template type (executive, technical, mixed, bundle-flow)
 * @returns User prompt string with data and template substituted
 * 
 * @example
 * ```typescript
 * const prompt = buildUserPrompt(notificationData, 'executive');
 * ```
 */
export function buildUserPrompt(dataContext: string, template: string): string {
  // Load base user prompt
  const basePrompt = loadPrompt('user-prompt.txt');
  
  // Load template-specific guidance
  const templateConfig = loadTemplate(template);
  
  // Combine base prompt with template-specific guidance
  const combinedPrompt = `${basePrompt}\n\n## Template-Specific Analysis Focus\n\n${templateConfig.prompt}`;
  
  return combinedPrompt
    .replace(/{dataContext}/g, dataContext)
    .replace(/{template}/g, template);
}

/**
 * Clear the prompt cache (useful for testing or hot-reloading)
 */
export function clearPromptCache(): void {
  promptCache.clear();
}

/**
 * Reload a specific prompt file (useful for hot-reloading during development)
 * 
 * @param filename - Name of the prompt file to reload
 */
export function reloadPrompt(filename: string): void {
  promptCache.delete(filename);
  loadPrompt(filename);
}

