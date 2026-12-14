import test from 'node:test';
import assert from 'node:assert/strict';
import { LanguageReact } from '../src/LanguageReact.js';

const quiet = fn => async () => {
    const warn = console.warn;
    console.warn = () => {};
    try { await fn(); } finally { console.warn = warn; }
};

const DICT = () => ({
    config: { fallbackLanguage: 'en' },
    languages: {
        en: {
            lang: 'en-US',
            greet: 'Hi {name}, you are {age}',
            onlyEn: 'English only',
            cart: { one: '{count} item', other: '{count} items' },
        },
        pt: {
            lang: 'pt-BR',
            greet: 'Oi {name}, você tem {age}',
            year: '© {y}',
            cart: { zero: 'Carrinho vazio', one: '{count} item', other: '{count} itens' },
            form: { name: 'Seu nome' },
        },
    },
});

test('requires languages', () => {
    assert.throws(() => new LanguageReact({}), /languages/);
});

test('interpolates by name and by position, without escaping', async () => {
    const l = new LanguageReact(DICT());
    await l.setLanguage('pt');
    assert.equal(l.t('greet', { age: 25, name: '<b>Ana</b>' }), 'Oi <b>Ana</b>, você tem 25');
    assert.equal(l.t('year', [2026]), '© 2026');
    assert.equal(l.t('form/name'), 'Seu nome');
});

test('pluralizes with Intl.PluralRules and the zero form', async () => {
    const l = new LanguageReact(DICT());
    await l.setLanguage('pt');
    assert.equal(l.t('cart', { count: 0 }), 'Carrinho vazio');
    assert.equal(l.t('cart', { count: 1 }), '1 item');
    assert.equal(l.t('cart', { count: 5 }), '5 itens');
});

test('uses the fallback language, then returns the key', quiet(async () => {
    const l = new LanguageReact(DICT());
    await l.setLanguage('pt');
    assert.equal(l.t('onlyEn'), 'English only');
    assert.equal(l.t('nope/key'), 'nope/key');
}));

test('onChange fires on switch and on replacing the active language', async () => {
    const l = new LanguageReact(DICT());
    const calls = [];
    const off = l.onChange(detail => calls.push(detail));
    await l.setLanguage('en');
    await l.setLanguage('pt');
    await l.setLanguage('pt'); // same language: no event
    const before = l.revision;
    l.addLanguage('pt', { lang: 'pt-BR', greet: 'Olá {name}' });
    assert.equal(l.revision, before + 1);
    assert.equal(l.t('greet', { name: 'Ana' }), 'Olá Ana');
    off();
    await l.setLanguage('en');
    assert.deepEqual(calls.map(c => [c.previous, c.language, c.locale]), [['', 'en', 'en-US'], ['en', 'pt', 'pt-BR'], ['pt', 'pt', 'pt-BR']]);
});

test('detects the browser language by code, lang and prefix', () => {
    const l = new LanguageReact(DICT());
    assert.equal(l.detectLanguage(['pt-PT']), 'pt');
    assert.equal(l.detectLanguage(['fr-FR', 'en']), 'en');
    assert.equal(l.detectLanguage(['de']), null);
});

test('init uses localStorage, then defaultLanguage', async () => {
    const store = {};
    globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
    try {
        const d = DICT();
        d.config.persist = 'my-lang';
        d.config.defaultLanguage = 'pt';
        const l = new LanguageReact(d);
        await l.init();
        assert.equal(l.language, 'pt');
        await l.setLanguage('en');
        assert.equal(store['my-lang'], 'en');
        const l2 = new LanguageReact(d);
        await l2.init();
        assert.equal(l2.language, 'en');
    } finally {
        delete globalThis.localStorage;
    }
});

test('lazy loads from a loader function and from a URL', async () => {
    let fetches = 0;
    globalThis.fetch = async () => {
        fetches++;
        return { ok: true, json: async () => ({ lang: 'es-ES', greet: 'Hola {name}' }) };
    };
    try {
        const l = new LanguageReact({
            languages: {
                en: { lang: 'en-US' },
                pt: async () => ({ default: { lang: 'pt-BR', greet: 'Oi {name}' } }),
                es: './es.json',
            },
        });
        assert.equal(await l.setLanguage('pt'), true);
        assert.equal(l.t('greet', { name: 'Ana' }), 'Oi Ana');
        assert.equal(await l.setLanguage('es'), true);
        assert.equal(l.locale, 'es-ES');
        await l.setLanguage('en');
        await l.setLanguage('es');
        assert.equal(fetches, 1);
    } finally {
        delete globalThis.fetch;
    }
});

test('a loaded language applies synchronously', () => {
    const l = new LanguageReact(DICT());
    l.setLanguage('pt');
    assert.equal(l.language, 'pt');
});

test('formats numbers, currency and dates in the active locale', async () => {
    const l = new LanguageReact(DICT());
    await l.setLanguage('pt');
    assert.equal(l.formatNumber(1234.5), '1.234,5');
    assert.match(l.formatCurrency(10, 'BRL'), /R\$\s?10,00/);
    assert.equal(l.formatDate(new Date(2026, 0, 31), { day: '2-digit', month: '2-digit', year: 'numeric' }), '31/01/2026');
});
