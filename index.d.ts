import type { ReactElement, ReactNode } from 'react';

/** Plural forms supported by Intl.PluralRules. */
export interface PluralForms {
    zero?: string;
    one?: string;
    two?: string;
    few?: string;
    many?: string;
    other: string;
}

/** Translations of one language. `lang` is its locale (e.g. 'en-US'). */
export interface Translations {
    lang: string;
    [key: string]: string | number | PluralForms | Translations | object;
}

/** Translations, a JSON URL, or a loader such as `() => import('./pt.json')`. */
export type LanguageSource = Translations | string | (() => Promise<Translations | { default: Translations }>);

export interface LanguageConfig {
    /** Key separator. Default: '/'. */
    separator?: string;
    /** Language checked when a key is missing in the active one. */
    fallbackLanguage?: string;
    /** Language used by init() when nothing else matches. */
    defaultLanguage?: string;
    /** init() tries the browser language. Default: false. */
    detectLanguage?: boolean;
    /** Remembers the choice in localStorage. `true` uses the key 'language-react'. */
    persist?: boolean | string;
}

export interface LanguageOptions {
    languages: Record<string, LanguageSource>;
    config?: LanguageConfig;
}

export interface LanguageChangeDetail {
    language: string;
    previous: string;
    locale: string;
}

export type InterpolationParams = Record<string, unknown> | unknown[];

export declare class LanguageReact {
    static readonly VERSION: string;
    constructor(options: LanguageOptions);

    readonly language: string;
    readonly locale: string;
    readonly languages: string[];
    readonly separator: string;
    readonly revision: number;

    hasLanguage(code: unknown): boolean;
    init(): Promise<boolean>;
    setLanguage(code: string): Promise<boolean>;
    addLanguage(code: string, source: LanguageSource): void;
    detectLanguage(preferred?: readonly string[]): string | null;
    onChange(callback: (detail: LanguageChangeDetail) => void): () => void;

    t(key: string, params?: InterpolationParams): string;

    formatNumber(value: number, options?: Intl.NumberFormatOptions): string;
    formatCurrency(value: number, currency: string, options?: Intl.NumberFormatOptions): string;
    formatDate(date: Date | number | string, options?: Intl.DateTimeFormatOptions): string;
}

export interface LanguageProviderProps {
    i18n: LanguageReact;
    /** Default components for <Trans> tags, e.g. { b: <strong />, br: <br /> }. */
    components?: Record<string, ReactElement>;
    /** Rendered while the first language loads. */
    fallback?: ReactNode;
    children?: ReactNode;
}

export declare function LanguageProvider(props: LanguageProviderProps): ReactNode;

export interface UseLanguageResult {
    /** Translated text. Keys are relative to the namespace given to useLanguage(). */
    t(key: string, params?: InterpolationParams): string;
    language: string;
    locale: string;
    languages: string[];
    setLanguage(code: string): Promise<boolean>;
    formatNumber(value: number, options?: Intl.NumberFormatOptions): string;
    formatCurrency(value: number, currency: string, options?: Intl.NumberFormatOptions): string;
    formatDate(date: Date | number | string, options?: Intl.DateTimeFormatOptions): string;
    i18n: LanguageReact;
}

/** Translation helpers. useLanguage('home').t('title') reads 'home/title'. */
export declare function useLanguage(namespace?: string): UseLanguageResult;

export interface TransProps {
    /** Full key of the text. */
    k: string;
    /** Values for {placeholders}. Strings, numbers or React elements. `count` selects plurals. */
    values?: Record<string, ReactNode>;
    /** Components for the text's tags, e.g. { link: <a href="/docs" /> }. */
    components?: Record<string, ReactElement>;
}

/** Translation with markup, without dangerouslySetInnerHTML. */
export declare function Trans(props: TransProps): ReactNode;
