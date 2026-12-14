<h1 align="center">🌐 LanguageReact</h1>

<p align="center">
  <strong>Lightweight i18n for React.</strong><br>
  One provider, one hook and a <code>&lt;Trans&gt;</code> component. No dependencies besides React.
</p>

<p align="center">
  <a href="https://github.com/kaikdandrade/language-react/issues">Report a bug</a>
  ·
  <a href="https://github.com/kaikdandrade/language-react/issues">Request a feature</a>
</p>

---

## Table of contents

- [Why LanguageReact?](#why-languagereact)
- [Installation](#installation)
- [Quick start](#quick-start)
- [Recommended structure](#recommended-structure)
- [The dictionary](#the-dictionary)
- [Configuration](#configuration)
- [Guides](#guides)
  - [Namespaces](#namespaces)
  - [Interpolation](#interpolation)
  - [Pluralization](#pluralization)
  - [Text with markup: `<Trans>`](#text-with-markup-trans)
  - [Language selector](#language-selector)
  - [Loading languages on demand](#loading-languages-on-demand)
  - [Formatting numbers, currencies and dates](#formatting-numbers-currencies-and-dates)
  - [Outside components](#outside-components)
- [API reference](#api-reference)
- [TypeScript](#typescript)
- [Security](#security)
- [Contributing](#contributing)
- [License](#license)

## Why LanguageReact?

- **Small surface.** `LanguageProvider`, `useLanguage()` and `<Trans>` cover the whole app.
- **Clean components.** Namespaces keep keys short: `t('title')` instead of `t('pages/home/hero/title')`.
- **No HTML strings.** `<Trans>` maps tags in a translation to React components, so you never need `dangerouslySetInnerHTML`.
- **Built on web standards.** Plurals and formatting use the native `Intl` APIs.
- **Lazy by default.** Each language can be a dynamic `import()` or a JSON URL, loaded only when used.

## Installation

```bash
npm install language-react
```

Requires React 18 or newer. Types are included.

## Quick start

```jsx
// i18n.js
import { LanguageReact } from 'language-react';
import en from './locales/en.json';

export const i18n = new LanguageReact({
  config: { fallbackLanguage: 'en', detectLanguage: true, persist: true },
  languages: {
    en,                                    // bundled
    pt: () => import('./locales/pt.json'), // loaded on demand
  },
});
```

```jsx
// main.jsx
import { createRoot } from 'react-dom/client';
import { LanguageProvider } from 'language-react';
import { i18n } from './i18n';
import App from './App';

createRoot(document.getElementById('root')).render(
  <LanguageProvider i18n={i18n} fallback={<p>Loading…</p>}>
    <App />
  </LanguageProvider>
);
```

```jsx
// Home.jsx
import { useLanguage } from 'language-react';

export function Home() {
  const { t } = useLanguage('home');
  return <h1>{t('title', { name: 'Ada' })}</h1>;
}
```

```json
// locales/en.json
{
  "lang": "en-US",
  "home": { "title": "Welcome, {name}!" }
}
```

The provider calls `init()` for you: it picks the saved language, then the browser language, then `defaultLanguage`, then the first one. Every component that uses `useLanguage()` or `<Trans>` re-renders when the language changes, and `<html lang>` is kept in sync.

A complete, runnable example lives in [`docs/`](docs/).

## Recommended structure

```
src/
├── i18n.js            ← creates the LanguageReact instance
├── locales/
│   ├── en.json        ← one file per language, one top-level key per screen/feature
│   └── pt.json
└── pages/
    └── Home.jsx       ← useLanguage('home')
```

One top-level key per screen or feature becomes the component's namespace, so components only see short keys.

## The dictionary

Each language is an object with a required `lang` (its locale, used for `<html lang>`, plurals and formatting) and any nested keys:

```json
{
  "lang": "en-US",
  "home": {
    "title": "Welcome, {name}!",
    "inbox": { "zero": "No messages", "one": "{count} message", "other": "{count} messages" },
    "help": "Read the <link>docs</link> or <b>contact us</b>."
  }
}
```

A language can also be a JSON URL (`'/locales/es.json'`) or a loader (`() => import('./es.json')`).

## Configuration

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `fallbackLanguage` | `string` | — | Language checked when a key is missing in the active one. |
| `defaultLanguage` | `string` | first language | Used by `init()` when nothing else matches. |
| `detectLanguage` | `boolean` | `false` | `init()` tries the browser language. |
| `persist` | `boolean \| string` | `false` | Saves the choice in `localStorage`. `true` uses the key `'language-react'`; a string sets the key. |
| `separator` | `string` | `'/'` | Key separator (use `'.'` if you prefer `home.title`). |

A missing key returns the key itself and logs one warning, so it is easy to spot.

## Guides

### Namespaces

```jsx
const { t } = useLanguage('checkout');
t('title');           // 'checkout/title'
t('summary/total');   // 'checkout/summary/total'

const { t: tAll } = useLanguage();
tAll('common/save');  // full key
```

### Interpolation

```jsx
t('greet', { name: 'Ada', count: 3 }); // by name: 'Hi {name}, you have {count} messages'
t('copyright', [2026]);                // by position: '© {year}'
```

Values are inserted as plain text; React escapes them when rendering.

### Pluralization

Use an object with `Intl.PluralRules` categories (`zero`, `one`, `two`, `few`, `many`, `other`) and pass `count`. `zero` is optional and used when `count` is `0`.

```jsx
// "cart": { "zero": "Your cart is empty", "one": "{count} item", "other": "{count} items" }
t('cart', { count: 0 }); // "Your cart is empty"
t('cart', { count: 5 }); // "5 items"
```

### Text with markup: `<Trans>`

Write tags in the translation and map them to components:

```jsx
// "help": "Read the <link>docs</link>, {name}.<br/>We reply in <b>{hours} hours</b>."
<Trans
  k="home/help"
  values={{ name: user.name, hours: 24 }}
  components={{ link: <a href="/docs" /> }}
/>
```

- Tags can be nested, and `<br/>` style self-closing tags are supported.
- Tags without a component render only their content.
- Values are inserted after the tags are read, so user input can never create tags. Values can also be React elements.
- Components used everywhere can be set once on the provider:

```jsx
<LanguageProvider i18n={i18n} components={{ b: <strong />, br: <br /> }}>
```

### Language selector

```jsx
const NAMES = { en: 'English', pt: 'Português' };

function LanguageSelect() {
  const { language, languages, setLanguage } = useLanguage();
  return (
    <select value={language} onChange={(e) => setLanguage(e.target.value)}>
      {languages.map((code) => <option key={code} value={code}>{NAMES[code] ?? code}</option>)}
    </select>
  );
}
```

### Loading languages on demand

```js
languages: {
  en,                                    // bundled
  pt: () => import('./locales/pt.json'), // separate chunk (Vite, webpack, Next.js)
  es: '/locales/es.json',                // fetched from a URL
}
```

`setLanguage()` loads the language (and the fallback) before switching and returns `Promise<boolean>`. The screen keeps showing the current language until the new one is ready; languages already loaded switch immediately.

### Formatting numbers, currencies and dates

```jsx
const { formatNumber, formatCurrency, formatDate } = useLanguage();
formatNumber(1234567.89);               // "1,234,567.89" · "1.234.567,89" (pt-BR)
formatCurrency(19.9, 'EUR');            // "€19.90"
formatDate(new Date(), { dateStyle: 'long' });
```

### Outside components

The instance works anywhere (services, stores, validation messages):

```js
import { i18n } from './i18n';

i18n.t('errors/required');
const stop = i18n.onChange(({ language, previous, locale }) => { /* ... */ });
```

## API reference

### Components and hooks

| Export | Description |
| :--- | :--- |
| `<LanguageProvider i18n fallback? components?>` | Provides the instance, calls `init()` when no language is active and renders `fallback` until the first language is ready. |
| `useLanguage(namespace?)` | Returns `{ t, language, locale, languages, setLanguage, formatNumber, formatCurrency, formatDate, i18n }`. Re-renders on language change. |
| `<Trans k values? components?>` | Translation with tags mapped to components. `k` is the full key. |

### `LanguageReact`

| Member | Returns | Description |
| :--- | :--- | :--- |
| `new LanguageReact({ languages, config? })` | — | Creates an instance. Throws if `languages` is missing. |
| `init()` | `Promise<boolean>` | Activates the initial language (saved → browser → default → first). |
| `setLanguage(code)` | `Promise<boolean>` | Loads (if needed) and activates a language. |
| `addLanguage(code, source)` | `void` | Adds or replaces a language (object, URL or loader). |
| `t(key, params?)` | `string` | Translated text. |
| `detectLanguage(preferred?)` | `string \| null` | Language that matches the browser (or the given list). |
| `onChange(callback)` | `() => void` | Calls `callback({ language, previous, locale })` on every change. Returns an unsubscribe function. |
| `formatNumber` / `formatCurrency` / `formatDate` | `string` | `Intl` formatting in the active locale. |
| `hasLanguage(code)` | `boolean` | Whether the language exists. |
| `language` / `locale` / `languages` | — | Active code (`'en'`), active locale (`'en-US'`) and all codes. |
| `LanguageReact.VERSION` | `string` | Library version. |

## TypeScript

Types are included. `values` and `components` of `<Trans>`, the provider props and the hook result are all typed.

```ts
import { LanguageReact, type Translations } from 'language-react';

const en: Translations = { lang: 'en-US', home: { title: 'Hi {name}' } };
export const i18n = new LanguageReact({ languages: { en } });
```

## Security

- `t()` returns plain text and React escapes it, so translations and values can never inject HTML.
- `<Trans>` only turns tags into the components you pass; values are inserted after the tags are read and cannot create tags.

## Contributing

1. Fork the repository and create a branch: `git checkout -b feature/my-feature`.
2. Run `npm install` and `npm test` (Node.js 18+).
3. Update the [CHANGELOG](CHANGELOG.md) under **Unreleased**.
4. Commit using [Conventional Commits](https://www.conventionalcommits.org/) and open a pull request.

## License

Released under the [MIT License](LICENSE).

---

<p align="center">
  Made with ❤️ by <a href="https://github.com/kaikdandrade">Kaik D' Andrade</a> · If this project helps you, consider giving it a ⭐
</p>
