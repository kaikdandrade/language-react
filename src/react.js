import {
    cloneElement, createContext, createElement, Fragment, isValidElement,
    useCallback, useContext, useEffect, useMemo, useSyncExternalStore,
} from 'react';

const LanguageContext = createContext(null);

/** Re-renders the caller whenever the controller's translations change. */
function useRevision(i18n) {
    const subscribe = useCallback(callback => i18n.onChange(callback), [i18n]);
    const snapshot = () => i18n.revision;
    return useSyncExternalStore(subscribe, snapshot, snapshot);
}

/**
 * Provides a LanguageReact instance to the tree. Calls init() when no language is active
 * and renders `fallback` until a language is ready.
 *
 * @param {object} props
 * @param {import('./LanguageReact.js').LanguageReact} props.i18n
 * @param {Record<string, React.ReactElement>} [props.components] Default tags for <Trans>.
 * @param {React.ReactNode} [props.fallback] Rendered while the first language loads.
 */
export function LanguageProvider({ i18n, components, fallback = null, children }) {
    useRevision(i18n);
    useEffect(() => {
        if (!i18n.language) i18n.init();
    }, [i18n]);

    const value = useMemo(() => ({ i18n, components }), [i18n, components]);
    return createElement(LanguageContext.Provider, { value }, i18n.language ? children : fallback);
}

function useLanguageContext() {
    const context = useContext(LanguageContext);
    if (!context) throw new Error('LanguageReact: use this inside <LanguageProvider>.');
    return context;
}

/**
 * Translation helpers for a component. With a namespace, keys are relative to it:
 * useLanguage('home').t('title') reads 'home/title'.
 */
export function useLanguage(namespace) {
    const { i18n } = useLanguageContext();
    const revision = useRevision(i18n);

    return useMemo(() => {
        const prefix = namespace ? namespace + i18n.separator : '';
        return {
            t: (key, params) => i18n.t(prefix + key, params),
            language: i18n.language,
            locale: i18n.locale,
            languages: i18n.languages,
            setLanguage: code => i18n.setLanguage(code),
            formatNumber: (value, options) => i18n.formatNumber(value, options),
            formatCurrency: (value, currency, options) => i18n.formatCurrency(value, currency, options),
            formatDate: (date, options) => i18n.formatDate(date, options),
            i18n,
        };
    }, [i18n, revision, namespace]);
}

/**
 * Translation with markup, without dangerouslySetInnerHTML.
 * Dictionary: "Read the <link>docs</link>, {name}.<br/>"
 * Usage: <Trans k="help" values={{ name }} components={{ link: <a href="/docs" />, br: <br /> }} />
 *
 * Tags are parsed before values are inserted, so values can never create tags.
 * Values may also be React elements. Tags with no component render only their content.
 */
export function Trans({ k, values = {}, components }) {
    const { i18n, components: defaults } = useLanguageContext();
    useRevision(i18n);

    // Numbers stay real (plural selection); everything else becomes its own {placeholder}.
    const placeholders = Object.fromEntries(
        Object.entries(values).map(([name, value]) => [name, typeof value === 'number' ? value : `{${name}}`]),
    );
    const template = i18n.t(k, placeholders);
    return createElement(Fragment, null, ...renderRich(template, { ...defaults, ...components }, values));
}

const TAG = /<(\w+)\s*\/>|<(\w+)>([\s\S]*?)<\/\2>/g;

function renderRich(text, components, values) {
    const nodes = [];
    let last = 0;
    for (const match of text.matchAll(TAG)) {
        nodes.push(...fillValues(text.slice(last, match.index), values));
        const [, selfClosing, name = selfClosing, inner] = match;
        const children = inner === undefined ? [] : renderRich(inner, components, values);
        const component = components[name];
        const key = nodes.length;
        nodes.push(isValidElement(component)
            ? cloneElement(component, { key }, ...(inner === undefined ? [] : children))
            : createElement(Fragment, { key }, ...children));
        last = match.index + match[0].length;
    }
    nodes.push(...fillValues(text.slice(last), values));
    return nodes;
}

function fillValues(text, values) {
    if (!text) return [];
    return text.split(/{(\w+)}/).map((part, index) => {
        if (index % 2 === 0) return part; // plain text
        const value = Object.hasOwn(values, part) ? values[part] : undefined;
        if (value === undefined || value === null) return `{${part}}`;
        return isValidElement(value) ? createElement(Fragment, { key: `v${index}` }, value) : String(value);
    });
}
