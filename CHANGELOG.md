# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0]

First release of **LanguageReact**, a React-only rewrite of LanguageController 1.0.0.

### Added
- `LanguageProvider`: provides the instance, calls `init()` automatically and renders a `fallback` while the first language loads.
- `useLanguage(namespace?)`: translation helpers with namespaces, so components use short keys.
- `<Trans>`: translations with tags mapped to React components, without `dangerouslySetInnerHTML`. Values are inserted after tags are read and can be React elements.
- Languages can be loader functions (`() => import('./pt.json')`) besides objects and JSON URLs.
- `addLanguage()` on the active language re-renders the components that use it.
- Missing keys return the key itself and warn once.
- ES module package with TypeScript definitions (`index.d.ts`).

### Kept from LanguageController
- Nested keys, named and positional interpolation, `Intl.PluralRules` plurals, fallback language, browser detection, `localStorage` persistence, lazy loading, `onChange()`, `Intl` formatting and `<html lang>` sync.

### Removed
- DOM translation: `data-lang`, `data-lang-attr`, `data-lang-vars`, `translate()`, `config.observe` and `config.dataset`. Use `useLanguage()` and `<Trans>`.
- HTML escaping and `config.errorPlaceholder`: React escapes text itself, and missing keys return the key.
- The `languagechange` DOM event: use `onChange()`.
- `getTextLanguage()`, `getCurrentLanguage()`, `getSelectedLanguage()`, `getCurrentLanguageHTML()`, `getLanguagesHTML()` and `isValidLanguage()`: replaced by `t()`, `language`, `locale`, `languages` and `hasLanguage()`.
- Classic `<script>` and CommonJS builds.

[Unreleased]: https://github.com/kaikdandrade/language-react/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/kaikdandrade/language-react/releases/tag/v1.0.0
