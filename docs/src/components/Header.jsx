import { useLanguage } from 'language-react';
import { GITHUB } from '../links';
import { LANGUAGE_NAMES } from '../i18n';

export function Header() {
    const { t, language, languages, setLanguage } = useLanguage('nav');

    return (
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/80 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/80">
            <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
                <a href="#" className="mr-auto flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                    <span className="text-xl">🌐</span> LanguageReact
                </a>

                <nav className="hidden gap-6 text-sm font-medium md:flex">
                    {['quick-start', 'guides', 'api'].map(id => (
                        <a key={id} href={`#${id}`} className="text-slate-600 transition hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400">
                            {t(id)}
                        </a>
                    ))}
                </nav>

                <select
                    value={language}
                    onChange={e => setLanguage(e.target.value)}
                    aria-label={t('language')}
                    title={t('language')}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                    {languages.map(code => <option key={code} value={code}>{LANGUAGE_NAMES[code] ?? code}</option>)}
                </select>

                <a href={GITHUB} aria-label="GitHub" className="text-slate-500 transition hover:text-slate-900 dark:hover:text-white">
                    <svg viewBox="0 0 16 16" className="size-6" fill="currentColor" aria-hidden="true">
                        <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
                    </svg>
                </a>
            </div>
        </header>
    );
}
