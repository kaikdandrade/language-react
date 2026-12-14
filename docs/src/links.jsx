export const GITHUB = 'https://github.com/kaikdandrade/language-react';
export const NPM = 'https://www.npmjs.com/package/language-react';

const link = 'font-medium text-indigo-600 underline decoration-indigo-300 underline-offset-2 hover:decoration-indigo-600 dark:text-indigo-400 dark:decoration-indigo-700';

/** Components for the tags written in the translations (see <Trans>). */
export const TRANS_COMPONENTS = {
    b: <strong className="font-semibold text-slate-900 dark:text-white" />,
    code: <code className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[0.85em] text-slate-800 dark:bg-slate-800 dark:text-slate-200" />,
    npm: <a className={link} href={NPM} />,
    github: <a className={link} href={GITHUB} />,
    changelog: <a className={link} href={`${GITHUB}/blob/main/CHANGELOG.md`} />,
    license: <a className={link} href={`${GITHUB}/blob/main/LICENSE`} />,
    plurals: <a className={link} href="https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules" />,
    commits: <a className={link} href="https://www.conventionalcommits.org/" />,
    semver: <a className={link} href="https://semver.org/" />,
    author: <a className={link} href="https://github.com/kaikdandrade" />,
};
