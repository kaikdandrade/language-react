import { LanguageReact } from 'language-react';
import en from './locales/en.json';
import pt from './locales/pt.json';

export const LANGUAGE_NAMES = { en: 'English', pt: 'Português', es: 'Español' };

export const i18n = new LanguageReact({
    config: {
        fallbackLanguage: 'en', // missing keys come from English
        detectLanguage: true,   // first visit: browser language
        persist: true,          // next visits: last choice
    },
    languages: {
        en,
        pt,
        es: () => import('./locales/es.json'), // loaded only when chosen
    },
});
