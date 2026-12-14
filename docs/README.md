# LanguageReact documentation

The documentation site of [`language-react`](https://www.npmjs.com/package/language-react), built with React, Vite and Tailwind CSS, and translated with the library itself (English, Português, Español).

```bash
cd docs
npm install
npm run dev      # development server
npm run build    # static site in dist/
```

## How it is organized

| File | What it shows |
| :--- | :--- |
| [`src/i18n.js`](src/i18n.js) | Creating the instance: fallback, browser detection, persistence and Spanish loaded on demand. |
| [`src/main.jsx`](src/main.jsx) | `LanguageProvider` with the default `<Trans>` components from [`src/links.jsx`](src/links.jsx). |
| [`src/App.jsx`](src/App.jsx) | The page: hero and every documentation section. |
| [`src/components/`](src/components/) | Header with the language selector, sidebar with scroll tracking, live demo and code blocks. |
| [`src/code.js`](src/code.js) | Code samples (the same in every language). |
| [`src/locales/`](src/locales/) | One JSON per language. Texts use tags such as `<b>`, `<code>` and `<npm>`, rendered by `<Trans>`. |

To add a language, create `src/locales/<code>.json` with the same keys as `en.json`, add it to `languages` in `src/i18n.js` and its name to `LANGUAGE_NAMES`.
