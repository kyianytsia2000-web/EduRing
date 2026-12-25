import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.jsx';
import { applyTheme, applyAnimation, watchSystemTheme } from './theme';
import './index.css';

applyTheme();
applyAnimation();
watchSystemTheme();

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
