import { useState } from 'react';
import { useLanguage } from 'language-react';

/** Code block with a file name and a copy button. */
export function Code({ file, code }) {
    const { t } = useLanguage('common');
    const [copied, setCopied] = useState(false);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch { /* clipboard not available */ }
    };

    return (
        <div className="group relative my-5 overflow-hidden rounded-xl border border-slate-200 bg-slate-950 shadow-sm dark:border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2">
                <div className="flex items-center gap-3">
                    <span className="flex gap-1.5" aria-hidden="true">
                        <span className="size-2.5 rounded-full bg-slate-700" />
                        <span className="size-2.5 rounded-full bg-slate-700" />
                        <span className="size-2.5 rounded-full bg-slate-700" />
                    </span>
                    {file && <span className="font-mono text-xs text-slate-400">{file}</span>}
                </div>
                <button
                    type="button"
                    onClick={copy}
                    className="rounded-md px-2 py-1 text-xs font-medium text-slate-400 transition hover:bg-slate-800 hover:text-white focus-visible:outline focus-visible:outline-indigo-500"
                >
                    {copied ? t('copied') : t('copy')}
                </button>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-[0.84rem] leading-relaxed text-slate-200">
                <code>{code}</code>
            </pre>
        </div>
    );
}
