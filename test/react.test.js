// React layer, tested with real React through server rendering (no DOM needed).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { LanguageReact, LanguageProvider, useLanguage, Trans } from '../src/index.js';

const create = () => {
    const i18n = new LanguageReact({
        languages: {
            en: {
                lang: 'en-US',
                home: { greet: 'Hi {name}', cart: { one: '{count} item', other: '{count} items' } },
                rich: 'Read the <link>docs</link>, {name}.<br/>Thanks!',
                nested: '<b>Bold <i>{name}</i></b>',
            },
            pt: { lang: 'pt-BR', home: { greet: 'Oi {name}' }, rich: 'Leia a <link>documentação</link>, {name}.' },
        },
    });
    i18n.setLanguage('en'); // loaded: applies synchronously
    return i18n;
};

// renderToString separates adjacent texts with <!-- --> markers; they do not show on screen.
const render = (i18n, child, props = {}) =>
    renderToString(h(LanguageProvider, { i18n, ...props }, child)).replaceAll('<!-- -->', '');

test('hooks throw outside the provider', () => {
    const Broken = () => useLanguage().t('x');
    assert.throws(() => renderToString(h(Broken)), /LanguageProvider/);
});

test('useLanguage with a namespace, plurals and language switch', async () => {
    const i18n = create();
    let seen;
    const App = () => {
        seen = useLanguage('home');
        return h('p', null, `${seen.t('greet', { name: "O'Neil <3" })} · ${seen.t('cart', { count: 2 })}`);
    };

    // React escapes the text once; the library must not escape it again.
    assert.equal(render(i18n, h(App)), '<p>Hi O&#x27;Neil &lt;3 · 2 items</p>');
    assert.equal(seen.locale, 'en-US');
    assert.deepEqual(seen.languages, ['en', 'pt']);

    await seen.setLanguage('pt');
    assert.match(render(i18n, h(App)), /^<p>Oi O&#x27;Neil &lt;3/);
});

test('provider renders the fallback until a language is active', () => {
    const i18n = new LanguageReact({ languages: { en: async () => ({ lang: 'en-US' }) } });
    assert.equal(render(i18n, h('p', null, 'app'), { fallback: h('i', null, 'loading') }), '<i>loading</i>');
});

test('Trans maps tags to components and inserts values safely', () => {
    const i18n = create();
    const out = render(i18n, h(Trans, {
        k: 'rich',
        values: { name: '<link>x</link>' },
        components: { link: h('a', { href: '/docs' }) },
    }), { components: { br: h('br') } });
    assert.equal(out, 'Read the <a href="/docs">docs</a>, &lt;link&gt;x&lt;/link&gt;.<br/>Thanks!');
});

test('Trans supports nested tags, element values and unmapped tags', () => {
    const i18n = create();
    const out = render(i18n, h(Trans, {
        k: 'nested',
        values: { name: h('u', null, 'Ana') },
        components: { b: h('strong') },
    }));
    assert.equal(out, '<strong>Bold <u>Ana</u></strong>');
});
