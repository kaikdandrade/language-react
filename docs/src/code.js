/** Code samples shown in the documentation (the same in every language). */
export const CODE = {
    install: { file: 'terminal', code: 'npm install language-react' },

    i18n: {
        file: 'src/i18n.js',
        code: `import { LanguageReact } from 'language-react';
import en from './locales/en.json';

export const i18n = new LanguageReact({
  config: { fallbackLanguage: 'en', detectLanguage: true, persist: true },
  languages: {
    en,                                    // bundled
    pt: () => import('./locales/pt.json'), // loaded on demand
  },
});`,
    },

    main: {
        file: 'src/main.jsx',
        code: `import { createRoot } from 'react-dom/client';
import { LanguageProvider } from 'language-react';
import { i18n } from './i18n';
import App from './App';

createRoot(document.getElementById('root')).render(
  <LanguageProvider i18n={i18n} fallback={<p>Loading…</p>}>
    <App />
  </LanguageProvider>
);`,
    },

    home: {
        file: 'src/pages/Home.jsx',
        code: `import { useLanguage } from 'language-react';

export function Home() {
  const { t } = useLanguage('home');
  return <h1>{t('title', { name: 'Ada' })}</h1>;
}`,
    },

    enJson: {
        file: 'src/locales/en.json',
        code: `{
  "lang": "en-US",
  "home": { "title": "Welcome, {name}!" }
}`,
    },

    structure: {
        file: 'src/',
        code: `src/
├── i18n.js            ← creates the LanguageReact instance
├── locales/
│   ├── en.json        ← one file per language
│   └── pt.json           one top-level key per screen
└── pages/
    └── Home.jsx       ← useLanguage('home')`,
    },

    dictionary: {
        file: 'src/locales/en.json',
        code: `{
  "lang": "en-US",
  "home": {
    "title": "Welcome, {name}!",
    "inbox": { "zero": "No messages", "one": "{count} message", "other": "{count} messages" },
    "help": "Read the <link>docs</link> or <b>contact us</b>."
  }
}`,
    },

    namespaces: {
        file: 'Checkout.jsx',
        code: `const { t } = useLanguage('checkout');
t('title');           // 'checkout/title'
t('summary/total');   // 'checkout/summary/total'

const { t: tAll } = useLanguage();
tAll('common/save');  // full key`,
    },

    interpolation: {
        file: 'Greeting.jsx',
        code: `// "greet": "Hi {name}, you have {count} messages"
t('greet', { name: 'Ada', count: 3 });

// "copyright": "© {year}"
t('copyright', [2026]); // by position`,
    },

    plural: {
        file: 'Cart.jsx',
        code: `// "cart": { "zero": "Your cart is empty", "one": "{count} item", "other": "{count} items" }
t('cart', { count: 0 }); // "Your cart is empty"
t('cart', { count: 1 }); // "1 item"
t('cart', { count: 5 }); // "5 items"`,
    },

    trans: {
        file: 'Help.jsx',
        code: `// "help": "Read the <link>docs</link>, {name}.<br/>We reply in <b>{hours} hours</b>."
<Trans
  k="home/help"
  values={{ name: user.name, hours: 24 }}
  components={{ link: <a href="/docs" />, b: <strong />, br: <br /> }}
/>`,
    },

    transProvider: {
        file: 'src/main.jsx',
        code: `<LanguageProvider i18n={i18n} components={{ b: <strong />, br: <br /> }}>
  <App />
</LanguageProvider>`,
    },

    selector: {
        file: 'LanguageSelect.jsx',
        code: `const NAMES = { en: 'English', pt: 'Português' };

export function LanguageSelect() {
  const { language, languages, setLanguage } = useLanguage();
  return (
    <select value={language} onChange={(e) => setLanguage(e.target.value)}>
      {languages.map((code) => (
        <option key={code} value={code}>{NAMES[code] ?? code}</option>
      ))}
    </select>
  );
}`,
    },

    lazy: {
        file: 'src/i18n.js',
        code: `languages: {
  en,                                    // bundled
  pt: () => import('./locales/pt.json'), // separate chunk (Vite, webpack, Next.js)
  es: '/locales/es.json',                // fetched from a URL
}

await i18n.setLanguage('pt'); // true when loaded and active`,
    },

    format: {
        file: 'Price.jsx',
        code: `const { formatNumber, formatCurrency, formatDate } = useLanguage();

formatNumber(1234567.89);       // "1,234,567.89" · "1.234.567,89" (pt-BR)
formatCurrency(19.9, 'EUR');    // "€19.90" · "19,90 €" (es-ES)
formatDate(new Date(), { dateStyle: 'long' });`,
    },

    outside: {
        file: 'src/services/validation.js',
        code: `import { i18n } from '../i18n';

export const required = (value) => value ? null : i18n.t('errors/required');

const stop = i18n.onChange(({ language, previous, locale }) => {
  console.log(\`\${previous} → \${language} (\${locale})\`);
});`,
    },

    typescript: {
        file: 'src/i18n.ts',
        code: `import { LanguageReact, type Translations } from 'language-react';

const en: Translations = { lang: 'en-US', home: { title: 'Hi {name}' } };

export const i18n = new LanguageReact({ languages: { en } });`,
    },
};
