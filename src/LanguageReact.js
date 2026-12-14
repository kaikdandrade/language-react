/**
 * LanguageReact core: translations, plurals, fallback, detection, persistence,
 * lazy loading and Intl formatting. Has no React import, so it also works
 * outside components (utils, stores, tests).
 */

const PLURAL_CATEGORIES = ['zero', 'one', 'two', 'few', 'many', 'other'];

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);

const isPluralForms = value =>
    isObject(value) &&
    typeof value.other === 'string' &&
    Object.keys(value).every(key => PLURAL_CATEGORIES.includes(key));

export class LanguageReact {
    static VERSION = '1.0.0';

    /** Translations by language code: objects, or sources not loaded yet (URL or loader function). */
    #dict;
    #language = '';
    #revision = 0;
    #listeners = new Set();
    #loading = new Map();
    #warned = new Set();
    #config;

    /**
     * @param {object} options
     * @param {object} options.languages Language code → translations, JSON URL or `() => import('./x.json')`.
     * @param {object} [options.config]
     */
    constructor({ languages, config = {} } = {}) {
        if (!isObject(languages))
            throw new Error("LanguageReact: 'languages' is required.");

        this.#dict = { ...languages };
        this.#config = {
            separator: config.separator || '/',
            fallbackLanguage: this.#checkOption('fallbackLanguage', config.fallbackLanguage),
            defaultLanguage: this.#checkOption('defaultLanguage', config.defaultLanguage),
            detectLanguage: Boolean(config.detectLanguage),
            storageKey: config.persist === true ? 'language-react' : (typeof config.persist === 'string' && config.persist) || null,
        };
    }

    /* ---------------------------- State ---------------------------- */

    /** Active language code (e.g. 'en'), or '' before init(). */
    get language() { return this.#language; }

    /** Active locale from the dictionary's `lang` (e.g. 'en-US'), or ''. */
    get locale() { return this.#loaded(this.#language) ? this.#dict[this.#language].lang ?? '' : ''; }

    /** Every language code in the dictionary. */
    get languages() { return Object.keys(this.#dict); }

    /** Path separator used in keys. */
    get separator() { return this.#config.separator; }

    /** Changes whenever the active translations change (used by the React hooks). */
    get revision() { return this.#revision; }

    hasLanguage(code) {
        return typeof code === 'string' && Object.hasOwn(this.#dict, code);
    }

    /* ---------------------------- Switching ---------------------------- */

    /**
     * Activates the initial language: saved → browser (detectLanguage) → defaultLanguage → first.
     * @returns {Promise<boolean>}
     */
    init() {
        const lang = [
            this.#readStorage(),
            this.#config.detectLanguage ? this.detectLanguage() : null,
            this.#config.defaultLanguage,
            this.languages[0],
        ].find(code => this.hasLanguage(code));

        if (!lang) {
            console.warn('LanguageReact: no language available.');
            return Promise.resolve(false);
        }
        return this.setLanguage(lang);
    }

    /**
     * Activates a language, loading it (and the fallback) first when needed.
     * Languages already loaded are applied synchronously.
     * @returns {Promise<boolean>}
     */
    async setLanguage(code) {
        if (!this.hasLanguage(code)) {
            console.warn(`LanguageReact: language '${code}' not found.`);
            return false;
        }
        if (code === this.#language) return true;

        // Only await when there is something to load, keeping the common case synchronous.
        if (!this.#loaded(code) && !(await this.#load(code))) return false;
        const fallback = this.#config.fallbackLanguage;
        if (fallback && !this.#loaded(fallback)) await this.#load(fallback);

        const previous = this.#language;
        this.#language = code;
        if (typeof document !== 'undefined' && this.locale)
            document.documentElement.lang = this.locale;
        this.#writeStorage(code);
        this.#emit(previous);
        return true;
    }

    /** Adds or replaces a language: translations, JSON URL or loader function. */
    addLanguage(code, source) {
        if (typeof code !== 'string' || !code)
            throw new Error('LanguageReact: invalid language code.');
        if (!isObject(source) && typeof source !== 'string' && typeof source !== 'function')
            throw new Error(`LanguageReact: invalid source for '${code}'.`);

        this.#dict[code] = source;
        this.#loading.delete(code);
        if (isObject(source) && (code === this.#language || code === this.#config.fallbackLanguage))
            this.#emit(this.#language);
    }

    /**
     * Dictionary language that best matches the browser (or the given list).
     * Compares codes ('pt') and `lang` values ('pt-BR'), then the base language.
     */
    detectLanguage(preferred) {
        const list = preferred ?? (typeof navigator !== 'undefined'
            ? (navigator.languages?.length ? navigator.languages : [navigator.language])
            : []);

        const norm = value => String(value ?? '').toLowerCase();
        const localeOf = code => norm(this.#loaded(code) ? this.#dict[code].lang : '');

        for (const wanted of list.filter(Boolean).map(norm)) {
            const base = wanted.split('-')[0];
            const match =
                this.languages.find(code => norm(code) === wanted || localeOf(code) === wanted) ??
                this.languages.find(code => norm(code) === base || localeOf(code).split('-')[0] === base);
            if (match) return match;
        }
        return null;
    }

    /** Runs `callback({ language, previous, locale })` on every change. Returns an unsubscribe function. */
    onChange(callback) {
        if (typeof callback !== 'function')
            throw new Error('LanguageReact: onChange expects a function.');
        this.#listeners.add(callback);
        return () => this.#listeners.delete(callback);
    }

    /* ---------------------------- Translation ---------------------------- */

    /**
     * Translated text. Missing keys return the key itself (and warn once).
     * @param {string} key Path such as 'home/title'.
     * @param {object|Array} [params] Values by name ({name}) or position. `count` selects plurals.
     * @returns {string}
     */
    t(key, params) {
        let lang = this.#language;
        let value = this.#resolve(lang, key);

        const fallback = this.#config.fallbackLanguage;
        if (value === undefined && fallback && fallback !== lang) {
            lang = fallback;
            value = this.#resolve(lang, key);
        }

        if (value === undefined) {
            if (this.#language && !this.#warned.has(key)) {
                this.#warned.add(key);
                console.warn(`LanguageReact: missing translation '${key}' in '${this.#language}'.`);
            }
            return String(key);
        }

        if (isPluralForms(value)) value = this.#plural(value, params, this.#dict[lang].lang);
        return this.#interpolate(String(value), params);
    }

    /* ---------------------------- Formatting ---------------------------- */

    formatNumber(value, options) {
        return new Intl.NumberFormat(this.locale || undefined, options).format(value);
    }

    formatCurrency(value, currency, options) {
        return this.formatNumber(value, { ...options, style: 'currency', currency });
    }

    formatDate(date, options) {
        return new Intl.DateTimeFormat(this.locale || undefined, options)
            .format(date instanceof Date ? date : new Date(date));
    }

    /* ---------------------------- Internals ---------------------------- */

    #resolve(lang, key) {
        if (typeof key !== 'string' || !this.#loaded(lang)) return undefined;
        let value = this.#dict[lang];
        for (const part of key.split(this.#config.separator)) {
            if (!isObject(value) || !Object.hasOwn(value, part)) return undefined;
            value = value[part];
        }
        return typeof value === 'string' || typeof value === 'number' || isPluralForms(value) ? value : undefined;
    }

    #plural(forms, params, locale) {
        const count = Number(params?.count);
        if (!Number.isFinite(count)) return forms.other;
        if (count === 0 && typeof forms.zero === 'string') return forms.zero;
        try {
            return forms[new Intl.PluralRules(locale || undefined).select(count)] ?? forms.other;
        } catch {
            return forms.other; // invalid locale
        }
    }

    /** Object params fill {name}; arrays fill {placeholders} in order. Unknown ones stay as-is. */
    #interpolate(text, params) {
        if (!params || typeof params !== 'object') return text;
        const isArray = Array.isArray(params);
        let index = 0;
        return text.replace(/{(\w+)}/g, (match, name) => {
            const value = isArray ? params[index++] : (Object.hasOwn(params, name) ? params[name] : undefined);
            return value === undefined || value === null ? match : String(value);
        });
    }

    #loaded(code) {
        return this.hasLanguage(code) && isObject(this.#dict[code]);
    }

    #load(code) {
        if (this.#loading.has(code)) return this.#loading.get(code);

        const source = this.#dict[code];
        const promise = (async () => {
            try {
                let data;
                if (typeof source === 'function') {
                    const result = await source();
                    data = result?.default ?? result; // supports () => import('./pt.json')
                } else {
                    const response = await fetch(source);
                    if (!response.ok) throw new Error(`HTTP ${response.status}`);
                    data = await response.json();
                }
                if (!isObject(data)) throw new Error('invalid translations');
                this.#dict[code] = data;
                return true;
            } catch (error) {
                console.error(`LanguageReact: could not load '${code}'.`, error);
                this.#loading.delete(code); // allow retrying
                return false;
            }
        })();

        this.#loading.set(code, promise);
        return promise;
    }

    #checkOption(name, value) {
        if (!value) return null;
        if (this.hasLanguage(value)) return value;
        console.warn(`LanguageReact: ${name} '${value}' not found.`);
        return null;
    }

    #emit(previous) {
        this.#revision++;
        const detail = { language: this.#language, previous, locale: this.locale };
        for (const callback of this.#listeners) {
            try {
                callback(detail);
            } catch (error) {
                console.error('LanguageReact: onChange callback failed.', error);
            }
        }
    }

    #readStorage() {
        if (!this.#config.storageKey) return null;
        try {
            return globalThis.localStorage?.getItem(this.#config.storageKey) ?? null;
        } catch {
            return null;
        }
    }

    #writeStorage(code) {
        if (!this.#config.storageKey) return;
        try {
            globalThis.localStorage?.setItem(this.#config.storageKey, code);
        } catch { /* storage unavailable (private mode, sandboxed iframe...) */ }
    }
}
