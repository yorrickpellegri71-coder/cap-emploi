// Démo autonome pour les testeurs : même application, base remplacée par des données fictives dans le navigateur.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { App } from '../App';
import { I18nProvider } from '../i18n';
import { SessionProvider } from '../lib/session';
import { DemoBar } from './DemoBar';
import '@fontsource-variable/inter';
import '@fontsource-variable/sora';
import '../styles.css';
import './demo.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <HashRouter>
        <DemoBar />
        <SessionProvider>
          <App />
        </SessionProvider>
      </HashRouter>
    </I18nProvider>
  </StrictMode>,
);
