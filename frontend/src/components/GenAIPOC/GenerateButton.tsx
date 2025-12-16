/**
 * Generate Button Component
 * 
 * Button component for triggering AI generation.
 * Shows loading state during generation.
 */

import React from 'react';
import './GenAIPOC.css';

interface GenerateButtonProps {
  onClick: () => void;
  loading: boolean;
  disabled?: boolean;
}

export const GenerateButton: React.FC<GenerateButtonProps> = ({ 
  onClick, 
  loading, 
  disabled 
}) => {
  return (
    <button
      className="generate-button"
      onClick={onClick}
      disabled={loading || disabled}
    >
      {loading ? (
        <>
          <span className="button-spinner"></span>
          Generating...
        </>
      ) : (
        'Generate Insights'
      )}
    </button>
  );
};


