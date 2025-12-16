/**
 * Result Viewer Component
 * 
 * Displays the generated insights in a formatted, readable view.
 * Shows metadata and formatted JSON.
 */

import React, { useState } from 'react';
import type { GenerationResult } from '../../types/genai-types.js';
import './GenAIPOC.css';

interface ResultViewerProps {
  result: GenerationResult;
}

export const ResultViewer: React.FC<ResultViewerProps> = ({ result }) => {
  const [expanded, setExpanded] = useState<{ [key: string]: boolean }>({});

  const toggleExpand = (key: string) => {
    setExpanded(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Helper to check if a key is expanded (defaults to true)
  const isExpanded = (key: string): boolean => {
    return expanded[key] !== false; // Default to true (expanded) unless explicitly set to false
  };

  const formatJSON = (obj: any, depth: number = 0, path: string = 'root'): React.ReactNode => {
    if (obj === null) return <span className="json-null">null</span>;
    if (obj === undefined) return <span className="json-undefined">undefined</span>;
    
    if (typeof obj === 'string') {
      return <span className="json-string">"{obj}"</span>;
    }
    
    if (typeof obj === 'number' || typeof obj === 'boolean') {
      return <span className="json-number">{String(obj)}</span>;
    }
    
    if (Array.isArray(obj)) {
      if (obj.length === 0) return <span className="json-empty">[]</span>;
      
      const key = `${path}-array`;
      const expandedState = isExpanded(key);
      
      return (
        <div className="json-array">
          <span 
            className="json-toggle"
            onClick={() => toggleExpand(key)}
          >
            {expandedState ? '▼' : '▶'} [
          </span>
          {expandedState && (
            <div className="json-content">
              {obj.map((item, index) => (
                <div key={index} className="json-item">
                  {formatJSON(item, depth + 1, `${path}[${index}]`)}
                  {index < obj.length - 1 && ','}
                </div>
              ))}
            </div>
          )}
          {!expandedState && <span className="json-collapsed">... {obj.length} items</span>}
          <span>]</span>
        </div>
      );
    }
    
    if (typeof obj === 'object') {
      const keys = Object.keys(obj);
      if (keys.length === 0) return <span className="json-empty">{'{}'}</span>;
      
      const key = `${path}-object`;
      const expandedState = isExpanded(key);
      
      return (
        <div className="json-object">
          <span 
            className="json-toggle"
            onClick={() => toggleExpand(key)}
          >
            {expandedState ? '▼' : '▶'} {'{'}
          </span>
          {expandedState && (
            <div className="json-content">
              {keys.map((k, index) => (
                <div key={k} className="json-item">
                  <span className="json-key">"{k}":</span>{' '}
                  {formatJSON(obj[k], depth + 1, `${path}.${k}`)}
                  {index < keys.length - 1 && ','}
                </div>
              ))}
            </div>
          )}
          {!expandedState && <span className="json-collapsed">... {keys.length} keys</span>}
          <span>{'}'}</span>
        </div>
      );
    }
    
    return <span>{String(obj)}</span>;
  };

  return (
    <div className="result-viewer">
      <div className="result-header">
        <h2>Generated Insights</h2>
        <div className="result-metadata">
          <span className="metadata-item">
            <strong>Template:</strong> {result.template}
          </span>
          <span className="metadata-item">
            <strong>Timestamp:</strong> {new Date(result.timestamp).toLocaleString()}
          </span>
          <span className="metadata-item">
            <strong>Data Processed:</strong> {result.dataCount ?? (result as any).notificationsCount ?? 'N/A'}
          </span>
        </div>
      </div>
      
      <div className="result-content">
        <div className="json-viewer">
          {formatJSON(result.insights, 0, 'insights')}
        </div>
      </div>
      
      <div className="result-actions">
        <button
          onClick={() => {
            navigator.clipboard.writeText(JSON.stringify(result.insights, null, 2));
          }}
          className="copy-button"
        >
          Copy JSON
        </button>
      </div>
    </div>
  );
};


