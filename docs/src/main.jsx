import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { LanguageProvider } from 'language-react';
import { i18n } from './i18n';
import { TRANS_COMPONENTS } from './links';
import App from './App';
import './style.css';

createRoot(document.getElementById('root')).render(
    <StrictMode>
        {/* Tags used in the translations (<b>, <code>, <npm>...) are mapped once here, for every <Trans> */}
        <LanguageProvider i18n={i18n} components={TRANS_COMPONENTS}>
            <App />
        </LanguageProvider>
    </StrictMode>
);
