/**
 * Template Loader Service
 * 
 * Loads template configurations from external JSON files.
 * Each template includes schema, prompts, and system instructions.
 */

import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

// Get current directory for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Path to templates directory
const TEMPLATES_DIR = join(__dirname, '../templates');

// Cache for loaded templates
const templateCache: Map<string, TemplateConfig> = new Map();

/**
 * Template configuration structure
 */
export interface TemplateConfig {
  name: string;
  description: string;
  schema: any; // OpenAPI schema for function declaration
  prompt: string; // Template-specific prompt guidance
  systemInstruction: string; // Template-specific system instruction
}

/**
 * Load a template configuration from JSON file
 * 
 * @param templateName - Name of the template (e.g., 'executive', 'technical')
 * @returns Template configuration object
 * @throws Error if template file cannot be found or parsed
 * 
 * @example
 * ```typescript
 * const template = loadTemplate('executive');
 * console.log(template.description);
 * ```
 */
export function loadTemplate(templateName: string): TemplateConfig {
  // Check cache first
  if (templateCache.has(templateName)) {
    return templateCache.get(templateName)!;
  }

  const templatePath = join(TEMPLATES_DIR, `${templateName}.json`);

  if (!existsSync(templatePath)) {
    throw new Error(`Template '${templateName}' not found at ${templatePath}`);
  }

  try {
    const fileContent = readFileSync(templatePath, 'utf-8');
    const template: TemplateConfig = JSON.parse(fileContent);

    // Validate template structure
    if (!template.name || !template.schema || !template.prompt || !template.systemInstruction) {
      throw new Error(`Invalid template structure for '${templateName}'. Missing required fields.`);
    }

    // Ensure template name matches filename
    if (template.name !== templateName) {
      console.warn(`⚠️ Template name '${template.name}' doesn't match filename '${templateName}'. Using filename.`);
      template.name = templateName;
    }

    // Cache the template
    templateCache.set(templateName, template);

    console.log(`✅ Loaded template: ${templateName} - ${template.description}`);
    return template;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    throw new Error(`Failed to load template '${templateName}': ${errorMessage}`);
  }
}

/**
 * Get all available template names
 * 
 * @returns Array of available template names
 */
export function getAvailableTemplates(): string[] {
  // For now, return known templates
  // In the future, could scan the templates directory
  return ['executive', 'technical', 'mixed', 'bundle-flow'];
}

/**
 * Validate that a template exists
 * 
 * @param templateName - Name of the template to validate
 * @returns True if template exists, false otherwise
 */
export function templateExists(templateName: string): boolean {
  try {
    loadTemplate(templateName);
    return true;
  } catch {
    return false;
  }
}

/**
 * Clear the template cache (useful for testing or hot-reloading)
 */
export function clearTemplateCache(): void {
  templateCache.clear();
}

/**
 * Reload a specific template (useful for hot-reloading during development)
 * 
 * @param templateName - Name of the template to reload
 */
export function reloadTemplate(templateName: string): void {
  templateCache.delete(templateName);
  loadTemplate(templateName);
}

