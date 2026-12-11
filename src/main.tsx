import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import './styles/base.css';
import './styles/components.css';
import './styles/header.css';
import App from './App';
import { PrefsProvider } from './lib/prefs';
import { ChoiceProvider } from './lib/choice';

document.documentElement.dataset.mood = 'ouverture';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PrefsProvider>
      <ChoiceProvider>
        <App />
      </ChoiceProvider>
    </PrefsProvider>
  </StrictMode>,
);
