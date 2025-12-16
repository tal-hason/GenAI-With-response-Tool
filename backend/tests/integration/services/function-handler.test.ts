/**
 * Function Handler Service Tests
 * 
 * Integration tests for function handler service.
 */

import { 
  handleFinalAnalysisFunctionCall,
  getFinalAnalysisFunctionDeclaration
} from '../../../src/services/function-handler.js';
import { sampleExecutiveInsights } from '../../helpers/test-data.js';

describe('Function Handler Service', () => {
  describe('handleFinalAnalysisFunctionCall', () => {
    it('should handle valid executive template', () => {
      const result = handleFinalAnalysisFunctionCall({
        template: 'executive',
        insights: sampleExecutiveInsights
      });

      expect(result.success).toBe(true);
      expect(result.result).toBeDefined();
      expect(result.result?.template).toBe('executive');
      expect(result.result?.insights).toEqual(sampleExecutiveInsights);
    });

    it('should reject missing template', () => {
      const result = handleFinalAnalysisFunctionCall({
        insights: sampleExecutiveInsights
      });

      expect(result.success).toBe(false);
      expect(result.message).toContain('template');
    });

    it('should reject missing insights', () => {
      const result = handleFinalAnalysisFunctionCall({
        template: 'executive'
      });

      expect(result.success).toBe(false);
      expect(result.message).toContain('insights');
    });

    it('should handle all template types', () => {
      const templates = ['executive', 'technical', 'mixed', 'bundle-flow'];
      
      templates.forEach(template => {
        const result = handleFinalAnalysisFunctionCall({
          template,
          insights: { test: 'data' }
        });

        // Should pass basic validation
        expect(result.success).toBe(true);
        expect(result.result?.template).toBe(template);
      });
    });
  });

  describe('getFinalAnalysisFunctionDeclaration', () => {
    it('should generate function declaration for executive template', () => {
      const declaration = getFinalAnalysisFunctionDeclaration('executive');

      expect(declaration).toHaveProperty('functionDeclaration');
      expect(declaration.functionDeclaration).toHaveProperty('name', 'ai_insights_finalAnalysis');
      expect(declaration.functionDeclaration).toHaveProperty('description');
      expect(declaration.functionDeclaration).toHaveProperty('parameters');
    });

    it('should generate function declaration for all templates', () => {
      const templates = ['executive', 'technical', 'mixed', 'bundle-flow'];
      
      templates.forEach(template => {
        const declaration = getFinalAnalysisFunctionDeclaration(template);

        expect(declaration.functionDeclaration.name).toBe('ai_insights_finalAnalysis');
        expect(declaration.functionDeclaration.parameters).toBeDefined();
      });
    });
  });
});

