import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'motion/react';
import { UI_EASE, UI_MOTION } from './lib/motion';
import App from './app/App.tsx';
import './styles/global.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user" transition={{ duration: UI_MOTION.reveal, ease: UI_EASE }}>
      <App />
    </MotionConfig>
  </StrictMode>,
);

