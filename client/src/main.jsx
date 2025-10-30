import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css'; 

// === 1. Prepare Root Element for Centering (Fixing the layout) ===
const rootElement = document.getElementById('root');

// Apply the global centering/sizing styles directly to the root element.
// This overrides external environmental restrictions (like Cloud Shell).
Object.assign(rootElement.style, {
    minHeight: '100vh',
    width: '100%',
    display: 'flex',
    justifyContent: 'center', // Centers content horizontally
    // alignItems: 'flex-start', // Aligns content to the top
});
// =================================================================

// === 2. Render the Application ===
const root = ReactDOM.createRoot(rootElement);

root.render(
  // <React.StrictMode> enables helpful warnings and checks for potential bugs
  // in development (e.g., detecting outdated lifecycle methods).
  <React.StrictMode>
    {/* We could optionally wrap the App here with context providers 
      (like Redux or React Context) to manage global state later.
    */}
    <App />
  </React.StrictMode>
);