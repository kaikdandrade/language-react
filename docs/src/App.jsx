import { useEffect } from 'react';
import { LanguageReact, Trans, useLanguage } from 'language-react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { Demo } from './components/Demo';
import { Code } from './components/Code';
import { CODE } from './code';
import { GITHUB } from './links';

/* ---------- Small building blocks for the prose ---------- */

const P = ({ k }) => <p className="my-4 leading-7"><Trans k={k} /></p>;

const List = ({ keys, ordered = false }) => {
    const Tag = ordered ? 'ol' : 'ul';
    return (
        <Tag className={`my-4 space-y-2 pl-6 leading-7 ${ordered ? 'list-decimal' : 'list-disc'} marker:text-indigo-500`}>
            {keys.map(k => <li key={k}><Trans k={k} /></li>)}
        </Tag>
    );
};

const Note = ({ k }) => (
    <p className="my-5 rounded-r-lg border-l-4 border-indigo-500 bg-indigo-50 px-4 py-3 text-sm leading-6 dark:bg-indigo-950/40">
        <Trans k={k} />
    </p>
);

function Section({ id, title, children }) {
    const { t } = useLanguage();
    return (
        <section id={id} className="scroll-mt-24 pt-12">
            <h2 className="group border-b border-slate-200 pb-3 text-2xl font-bold tracking-tight text-slate-900 dark:border-slate-800 dark:text-white">
                {t(title)}
                <a href={`#${id}`} className="ml-2 text-indigo-500 opacity-0 transition group-hover:opacity-100" aria-hidden="true">#</a>
            </h2>
            {children}
        </section>
    );
}

function H3({ id, title }) {
    const { t } = useLanguage();
    return <h3 id={id} className="mt-10 scroll-mt-24 text-lg font-semibold text-slate-900 dark:text-white">{t(title)}</h3>;
}

/** Table whose header and description cells are translation keys. */
function Table({ head, rows }) {
    const { t } = useLanguage();
    return (
        <div className="my-5 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-white">
                    <tr>{head.map(k => <th key={k} className="px-4 py-3 font-semibold">{t(k)}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {rows.map(([first, ...cells]) => (
                        <tr key={first} className="align-top">
                            <td className="whitespace-nowrap px-4 py-3"><code className="font-mono text-[0.85em] text-indigo-600 dark:text-indigo-400">{first}</code></td>
                            {cells.map((cell, i) => (
                                <td key={i} className="px-4 py-3 leading-6">
                                    {i === cells.length - 1 ? <Trans k={cell} /> : <code className="whitespace-nowrap font-mono text-[0.85em]">{cell}</code>}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

const FEATURES = [
    ['provider', '🧩'], ['hook', '🪝'], ['namespaces', '🗂️'], ['trans', '🏷️'],
    ['interp', '💬'], ['plural', '🔢'], ['fallback', '🛟'], ['detect', '🌍'],
    ['lazy', '📦'], ['format', '💱'], ['outside', '🔌'], ['ts', '🟦'],
];

const CONFIG_ROWS = [
    ['fallbackLanguage', 'string', '—', 'config/fallbackLanguage'],
    ['defaultLanguage', 'string', '—', 'config/defaultLanguage'],
    ['detectLanguage', 'boolean', 'false', 'config/detectLanguage'],
    ['persist', 'boolean | string', 'false', 'config/persist'],
    ['separator', 'string', "'/'", 'config/separator'],
];

const REACT_ROWS = [
    ['<LanguageProvider i18n fallback? components?>', 'api/provider'],
    ['useLanguage(namespace?)', 'api/useLanguage'],
    ['<Trans k values? components?>', 'api/trans'],
];

const CLASS_ROWS = [
    ['new LanguageReact({ languages, config? })', '—', 'api/constructor'],
    ['init()', 'Promise<boolean>', 'api/init'],
    ['setLanguage(code)', 'Promise<boolean>', 'api/setLanguage'],
    ['addLanguage(code, source)', 'void', 'api/addLanguage'],
    ['t(key, params?)', 'string', 'api/t'],
    ['detectLanguage(preferred?)', 'string | null', 'api/detectLanguage'],
    ['onChange(callback)', '() => void', 'api/onChange'],
    ['formatNumber / formatCurrency / formatDate', 'string', 'api/format'],
    ['hasLanguage(code)', 'boolean', 'api/hasLanguage'],
    ['language / locale / languages', 'string / string / string[]', 'api/state'],
    ['LanguageReact.VERSION', 'string', 'api/version'],
];

/* ---------- Page ---------- */

function Hero() {
    const { t } = useLanguage('hero');
    return (
        <section className="pb-10 pt-16 text-center sm:pt-20">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300">
                {t('badge', { version: LanguageReact.VERSION })}
            </span>
            <h1 className="mt-6 bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-500 bg-clip-text text-5xl font-extrabold tracking-tight text-transparent sm:text-6xl">
                LanguageReact
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-xl text-slate-900 dark:text-white">{t('tagline')}</p>
            <p className="mx-auto mt-3 max-w-2xl text-slate-600 dark:text-slate-400"><Trans k="hero/subtitle" /></p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <a href="#quick-start" className="rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-indigo-500">
                    {t('getStarted')}
                </a>
                <a href={GITHUB} className="rounded-lg border border-slate-300 px-5 py-2.5 font-semibold text-slate-900 transition hover:border-slate-400 dark:border-slate-700 dark:text-white">
                    {t('github')}
                </a>
            </div>
            <div className="mx-auto mt-8 max-w-sm text-left"><Code {...CODE.install} /></div>
        </section>
    );
}

function Docs() {
    const { t } = useLanguage();
    return (
        <>
            <Section id="why" title="why/title">
                <P k="why/intro" />
                <List keys={['why/p1', 'why/p2', 'why/p3', 'why/p4']} />
            </Section>

            <Section id="features" title="features/title">
                <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {FEATURES.map(([key, icon]) => (
                        <div key={key} className="rounded-xl border border-slate-200 p-5 transition hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:hover:border-indigo-800">
                            <div className="text-2xl">{icon}</div>
                            <h3 className="mt-3 font-semibold text-slate-900 dark:text-white">{t(`features/${key}/title`)}</h3>
                            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-400"><Trans k={`features/${key}/text`} /></p>
                        </div>
                    ))}
                </div>
            </Section>

            <Section id="installation" title="install/title">
                <Code {...CODE.install} />
                <P k="install/text" />
            </Section>

            <Section id="quick-start" title="quick/title">
                <P k="quick/step1" />
                <Code {...CODE.i18n} />
                <P k="quick/step2" />
                <Code {...CODE.main} />
                <P k="quick/step3" />
                <Code {...CODE.home} />
                <Code {...CODE.enJson} />
                <P k="quick/outro" />
            </Section>

            <Section id="structure" title="structure/title">
                <P k="structure/p1" />
                <Code {...CODE.structure} />
                <P k="structure/p2" />
            </Section>

            <Section id="dictionary" title="dict/title">
                <P k="dict/p1" />
                <Code {...CODE.dictionary} />
                <P k="dict/p2" />
            </Section>

            <Section id="configuration" title="config/title">
                <Table head={['table/option', 'table/type', 'table/default', 'table/description']} rows={CONFIG_ROWS} />
                <Note k="config/missing" />
            </Section>

            <Section id="guides" title="guides/title">
                <H3 id="namespaces" title="guides/namespaces/title" />
                <P k="guides/namespaces/p1" />
                <Code {...CODE.namespaces} />

                <H3 id="interpolation" title="guides/interp/title" />
                <P k="guides/interp/p1" />
                <Code {...CODE.interpolation} />
                <P k="guides/interp/p2" />

                <H3 id="pluralization" title="guides/plural/title" />
                <P k="guides/plural/p1" />
                <Code {...CODE.plural} />

                <H3 id="trans" title="guides/trans/title" />
                <P k="guides/trans/p1" />
                <Code {...CODE.trans} />
                <List keys={['guides/trans/li1', 'guides/trans/li2', 'guides/trans/li3', 'guides/trans/li4']} />
                <Code {...CODE.transProvider} />

                <H3 id="selector" title="guides/selector/title" />
                <P k="guides/selector/p1" />
                <Code {...CODE.selector} />

                <H3 id="lazy-loading" title="guides/lazy/title" />
                <P k="guides/lazy/p1" />
                <Code {...CODE.lazy} />
                <Note k="guides/lazy/note" />

                <H3 id="formatting" title="guides/format/title" />
                <P k="guides/format/p1" />
                <Code {...CODE.format} />

                <H3 id="outside" title="guides/outside/title" />
                <P k="guides/outside/p1" />
                <Code {...CODE.outside} />
            </Section>

            <Section id="api" title="api/title">
                <h3 className="mt-6 font-semibold text-slate-900 dark:text-white">{t('api/reactTitle')}</h3>
                <Table head={['table/export', 'table/description']} rows={REACT_ROWS} />
                <h3 className="mt-8 font-semibold text-slate-900 dark:text-white">{t('api/classTitle')}</h3>
                <Table head={['table/member', 'table/returns', 'table/description']} rows={CLASS_ROWS} />
            </Section>

            <Section id="typescript" title="ts/title">
                <P k="ts/p1" />
                <Code {...CODE.typescript} />
            </Section>

            <Section id="security" title="security/title">
                <List keys={['security/s1', 'security/s2']} />
            </Section>

            <Section id="contributing" title="contributing/title">
                <P k="contributing/p1" />
                <List ordered keys={['contributing/c1', 'contributing/c2', 'contributing/c3', 'contributing/c4']} />
            </Section>

            <Section id="license" title="license/title">
                <P k="license/p1" />
            </Section>
        </>
    );
}

export default function App() {
    const { t } = useLanguage();
    useEffect(() => { document.title = t('meta/title'); }, [t]);

    return (
        <>
            <Header />
            <div className="mx-auto flex max-w-7xl gap-10 px-4 sm:px-6">
                <Sidebar />
                <main className="min-w-0 flex-1 pb-24">
                    <Hero />
                    <Demo />
                    <Docs />
                </main>
            </div>
            <footer className="border-t border-slate-200 py-10 text-center text-sm text-slate-500 dark:border-slate-800">
                <p><Trans k="footer/madeBy" /></p>
                <p className="mt-1"><Trans k="footer/translated" /></p>
            </footer>
        </>
    );
}
