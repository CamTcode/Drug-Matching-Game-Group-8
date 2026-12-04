// THROWAWAY entry point for the pronunciation test page. Do not merge to main.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import PronunciationTest from './PronunciationTest';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PronunciationTest />
  </StrictMode>,
);
