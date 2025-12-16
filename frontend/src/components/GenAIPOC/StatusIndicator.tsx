/**
 * Status Indicator Component
 * 
 * Displays loading, error, and success states for the generation process.
 */

import React from 'react';
import './GenAIPOC.css';

interface StatusIndicatorProps {
  loading: boolean;
  error: string | null;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ loading, error }) => {
  if (loading) {
    return (
      <div className="status-indicator loading">
        <div className="spinner"></div>
        <span>Generating insights...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="status-indicator error">
        <span className="error-icon">❌</span>
        <span>{error}</span>
      </div>
    );
  }

  return null;
};


