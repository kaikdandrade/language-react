import { useEffect, useState } from 'react';
import { Trans, useLanguage } from 'language-react';

const card = 'rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900';
const label = 'mb-3 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400';
const button = 'grid size-9 place-items-center rounded-lg border border-slate-300 text-lg font-medium transition hover:border-indigo-500 hover:text-indigo-600 dark:border-slate-700';

/** Live demo: every card is a small React component using the library. */
export function Demo() {
    const { t, i18n, formatNumber, formatCurrency, formatDate } = useLanguage('demo');
    const [name, setName] = useState('');
    const [items, setItems] = useState(1);
    const [event, setEvent] = useState(null);

    useEffect(() => i18n.onChange(detail => detail.previous && setEvent(detail)), [i18n]);

    return (
        <section id="demo" className="scroll-mt-24 rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-white p-6 sm:p-8 dark:border-indigo-900/60 dark:from-indigo-950/40 dark:to-slate-950">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{t('title')}</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400"><Trans k="demo/intro" /></p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className={card}>
                    <p className={label}>{t('nameLabel')}</p>
                    <input
                        value={name}
                        onChange={e => setName(e.target.value)}
                        placeholder={t('namePlaceholder')}
                        className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700"
                    />
                    <p className="mt-3 text-lg text-slate-900 dark:text-white">{t('welcome', { name: name.trim() || t('guest') })}</p>
                </div>

                <div className={card}>
                    <p className={label}>{t('itemsLabel')}</p>
                    <div className="flex gap-2">
                        <button type="button" className={button} aria-label={t('remove')} onClick={() => setItems(n => Math.max(0, n - 1))}>−</button>
                        <button type="button" className={button} aria-label={t('add')} onClick={() => setItems(n => n + 1)}>+</button>
                    </div>
                    <p className="mt-3 text-lg text-slate-900 dark:text-white">{t('items', { count: items })}</p>
                </div>

                <div className={card}>
                    <p className={label}>{t('formattingLabel')}</p>
                    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                        <dt className="text-slate-500">{t('number')}</dt><dd className="font-mono">{formatNumber(1234567.89)}</dd>
                        <dt className="text-slate-500">{t('currency')}</dt><dd className="font-mono">{formatCurrency(1999.9, 'USD')}</dd>
                        <dt className="text-slate-500">{t('date')}</dt><dd className="font-mono">{formatDate(new Date(), { dateStyle: 'long' })}</dd>
                    </dl>
                </div>

                <div className={card}>
                    <p className={label}>{t('eventLabel')}</p>
                    <p className="text-sm leading-6">
                        {event ? <Trans k="demo/event" values={event} /> : <Trans k="demo/eventNone" />}
                    </p>
                    <p className="mt-3 border-t border-slate-200 pt-3 text-sm leading-6 dark:border-slate-800">
                        <Trans k="demo/rich" />
                    </p>
                </div>
            </div>
        </section>
    );
}
