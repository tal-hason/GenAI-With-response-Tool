/**
 * GenAI POC Main Component
 * 
 * Main component for the GenAI POC application.
 * Handles generation triggering, state management, and result display.
 */

import React, { useState } from 'react';
import { GenerateButton } from './GenerateButton';
import { ResultViewer } from './ResultViewer';
import { StatusIndicator } from './StatusIndicator';
import { generateInsights } from '../../services/genai-api';
import type { GenerationResult } from '../../types/genai-types';
import './GenAIPOC.css';

export const GenAIPOC: React.FC = () => {
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [template, setTemplate] = useState<string>('executive');
  
  // Input mode: 'generic' (uses env var), 'decoupled' (dataId), or 'direct' (inputData)
  const [inputMode, setInputMode] = useState<'generic' | 'decoupled' | 'direct'>('generic');
  
  // Decoupled mode
  const [dataId, setDataId] = useState<string>('');
  
  // Direct mode
  const [inputData, setInputData] = useState<string>(''); // JSON string

  /**
   * Handle generation trigger
   * 
   * Calls the backend API to generate insights and updates
   * the component state with results or errors.
   * Supports multiple input modes: legacy (days), decoupled (dataId), or direct (inputData).
   */
  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      let request: any = { template };
      
      if (inputMode === 'decoupled') {
        if (!dataId.trim()) {
          setError('Please enter a data ID');
          setLoading(false);
          return;
        }
        request.dataId = dataId.trim();
      } else if (inputMode === 'direct') {
        if (!inputData.trim()) {
          setError('Please enter JSON data');
          setLoading(false);
          return;
        }
        try {
          request.inputData = JSON.parse(inputData);
        } catch (parseError) {
          setError('Invalid JSON data. Please check your input.');
          setLoading(false);
          return;
        }
      } else {
        // Generic data source mode - no additional parameters needed
        // Backend will use DATA_SOURCE_URL and DATA_SOURCE_PARAMS from environment variables
      }
      
      const response = await generateInsights(request);
      
      if (response.success) {
        setResult(response);
      } else {
        setError(response.error || 'Generation failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="genai-poc-container">
      <div className="genai-poc-header">
        <h1>GenAI POC - Function Calling Test</h1>
        <p>Test function calling for Phase 2 output enforcement</p>
      </div>

      <div className="genai-poc-controls">
        <div className="control-group">
          <label htmlFor="template">Template:</label>
          <select
            id="template"
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
            disabled={loading}
          >
            <option value="executive">Executive</option>
            <option value="technical">Technical</option>
            <option value="mixed">Mixed</option>
            <option value="bundle-flow">Bundle Flow</option>
          </select>
        </div>

        <div className="control-group">
          <label htmlFor="inputMode">Input Mode:</label>
          <select
            id="inputMode"
            value={inputMode}
            onChange={(e) => setInputMode(e.target.value as 'generic' | 'decoupled' | 'direct')}
            disabled={loading}
          >
            <option value="generic">Generic Data Source</option>
            <option value="decoupled">Decoupled (Data ID)</option>
            <option value="direct">Direct (JSON)</option>
          </select>
        </div>

        {inputMode === 'generic' && (
          <div className="control-group">
            <label htmlFor="generic-info">Generic Data Source Mode:</label>
            <small style={{ fontSize: '0.8em', color: '#7f8c8d', display: 'block', marginTop: '5px' }}>
              Uses DATA_SOURCE_URL and DATA_SOURCE_PARAMS from backend environment
            </small>
          </div>
        )}

        {inputMode === 'decoupled' && (
          <div className="control-group">
            <label htmlFor="dataId">Data ID:</label>
            <input
              id="dataId"
              type="text"
              placeholder="data-123..."
              value={dataId}
              onChange={(e) => setDataId(e.target.value)}
              disabled={loading}
              style={{ width: '200px' }}
            />
            <small style={{ fontSize: '0.8em', color: '#b0b0b0', marginTop: '5px', display: 'block' }}>
              Use /api/data endpoint to store data first
            </small>
          </div>
        )}

        {inputMode === 'direct' && (
          <div className="control-group" style={{ width: '100%', maxWidth: '500px' }}>
            <label htmlFor="inputData">JSON Data:</label>
            <textarea
              id="inputData"
              placeholder='[{"id": 1, "value": 100}]'
              value={inputData}
              onChange={(e) => setInputData(e.target.value)}
              disabled={loading}
              rows={4}
              style={{ 
                width: '100%', 
                padding: '10px',
                fontFamily: 'monospace',
                fontSize: '0.9em',
                borderRadius: '6px',
                border: '1px solid #555',
                backgroundColor: '#444',
                color: '#e0e0e0'
              }}
            />
            <small style={{ fontSize: '0.8em', color: '#b0b0b0', marginTop: '5px', display: 'block' }}>
              Enter valid JSON (array or object)
            </small>
          </div>
        )}

        <GenerateButton
          onClick={handleGenerate}
          loading={loading}
          disabled={loading}
        />
      </div>

      <StatusIndicator loading={loading} error={error} />

      {result && (
        <ResultViewer result={result} />
      )}

      {error && !result && (
        <div className="error-message">
          <h3>Error</h3>
          <p>{error}</p>
        </div>
      )}
    </div>
  );
};


