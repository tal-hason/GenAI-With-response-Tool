/**
 * React Application Entry Point
 * 
 * Initializes React application and renders the main GenAIPOC component.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { GenAIPOC } from './components/GenAIPOC/GenAIPOC';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <GenAIPOC />
  </React.StrictMode>
);


