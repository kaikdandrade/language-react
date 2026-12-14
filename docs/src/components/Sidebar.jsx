import { useEffect, useState } from 'react';
import { useLanguage } from 'language-react';
import { TOC } from '../toc';

const ALL_IDS = TOC.flatMap(item => [item.id, ...(item.children ?? []).map(child => child.id)]);

/** Highlights the section currently on screen. */
function useActiveSection() {
    const [active, setActive] = useState(ALL_IDS[0]);

    useEffect(() => {
        const observer = new IntersectionObserver(
            entries => {
                const visible = entries.filter(entry => entry.isIntersecting);
                if (visible.length) setActive(visible[0].target.id);
            },
            { rootMargin: '-80px 0px -70% 0px' },
        );
        ALL_IDS.forEach(id => {
            const element = document.getElementById(id);
            if (element) observer.observe(element);
        });
        return () => observer.disconnect();
    }, []);

    return active;
}

export function Sidebar() {
    const { t } = useLanguage();
    const active = useActiveSection();

    const link = (id, key, nested = false) => (
        <a
            href={`#${id}`}
            className={`block border-l py-1 text-sm transition ${nested ? 'pl-6' : 'pl-4'} ${
                active === id
                    ? 'border-indigo-500 font-medium text-indigo-600 dark:text-indigo-400'
                    : 'border-slate-200 text-slate-500 hover:border-slate-400 hover:text-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:text-white'
            }`}
        >
            {t(key)}
        </a>
    );

    return (
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-60 shrink-0 overflow-y-auto py-10 lg:block">
            <p className="mb-3 pl-4 text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white">
                {t('nav/contents')}
            </p>
            <ol>
                {TOC.map(item => (
                    <li key={item.id}>
                        {link(item.id, item.key)}
                        {item.children && (
                            <ol>{item.children.map(child => <li key={child.id}>{link(child.id, child.key, true)}</li>)}</ol>
                        )}
                    </li>
                ))}
            </ol>
        </aside>
    );
}
