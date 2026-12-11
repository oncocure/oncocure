import { Check, Copy, Download, ExternalLink, GitFork, Star } from 'lucide-react';
import { useState } from 'react';
import type { FlaskFileEntry, GithubRepoStats, SiteConfig } from '../types/oncocure';

interface FlaskGithubSectionProps {
  config: SiteConfig;
  githubStats: GithubRepoStats | null;
  flaskFiles: FlaskFileEntry[];
  onSaveGithubRepo: (repoInput: string) => Promise<string | null>;
}

export function FlaskGithubSection({
  config,
  githubStats,
  flaskFiles,
  onSaveGithubRepo,
}: FlaskGithubSectionProps) {
  const [repoInput, setRepoInput] = useState(config.githubRepo);
  const [repoMessage, setRepoMessage] = useState<string | null>(null);
  const [savingRepo, setSavingRepo] = useState(false);
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const activeFile = flaskFiles[selectedFileIndex] ?? flaskFiles[0];

  const handleSaveRepo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingRepo(true);
    setRepoMessage(null);
    try {
      const error = await onSaveGithubRepo(repoInput);
      if (error) {
        setRepoMessage(error);
      } else {
        setRepoMessage('GitHub repository updated.');
      }
    } finally {
      setSavingRepo(false);
    }
  };

  const handleCopyCode = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in some contexts
    }
  };

  return (
    <section id="flask-github" className="scroll-mt-20 border-b border-slate-200 bg-slate-50 py-16">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wider uppercase text-blue-700">
            04. Open-Source Infrastructure
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-900">
            GitHub Repository &amp; Flask Framework
          </h2>
          <p className="mt-2 text-base text-slate-600">
            Both this live web platform and the bundled Python Flask framework read from the exact same{' '}
            <code className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-xs text-slate-800">
              data/
            </code>{' '}
            JSON files so you can curate papers, push to GitHub, and deploy anywhere.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
            <div>
              <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Open-Source Repository
                  </p>
                  <p className="mt-1 font-mono text-base font-semibold text-slate-900">
                    {config.githubRepo}
                  </p>
                </div>

                <a
                  href={githubStats?.htmlUrl ?? `https://github.com/${config.githubRepo}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-900 hover:bg-slate-100 whitespace-nowrap shrink-0"
                >
                  Open GitHub
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Star className="h-3.5 w-3.5 text-amber-600" />
                    <span>GitHub Stars</span>
                  </div>
                  <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                    {githubStats?.connected && githubStats.stars !== null ? githubStats.stars.toLocaleString() : '—'}
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <GitFork className="h-3.5 w-3.5 text-blue-700" />
                    <span>Forks</span>
                  </div>
                  <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                    {githubStats?.connected && githubStats.forks !== null ? githubStats.forks.toLocaleString() : '—'}
                  </p>
                </div>
              </div>

              {githubStats && !githubStats.connected && githubStats.message && (
                <p className="mt-3 text-xs leading-relaxed text-slate-600">
                  {githubStats.message}
                </p>
              )}

              <form onSubmit={handleSaveRepo} className="mt-5 space-y-2.5">
                <label htmlFor="github-repo-input" className="block text-xs font-medium text-slate-700">
                  Link Your GitHub Repository (owner/repo or URL)
                </label>
                <div className="flex gap-2">
                  <input
                    id="github-repo-input"
                    type="text"
                    value={repoInput}
                    onChange={(e) => setRepoInput(e.target.value)}
                    placeholder="oncocure/oncocure"
                    className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={savingRepo}
                    className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 hover:bg-slate-800 cursor-pointer disabled:opacity-60"
                  >
                    {savingRepo ? 'Saving...' : 'Sync Repo'}
                  </button>
                </div>
                {repoMessage && <p className="text-xs text-slate-600">{repoMessage}</p>}
              </form>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-4 flex flex-wrap items-center justify-between gap-3">
              <a
                href="/api/export/github-json"
                download="oncocure-data-bundle.json"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-900 hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                Export JSON Bundle
              </a>
              <span className="font-mono text-xs text-slate-500">MIT License · {config.contactEmail}</span>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3">
              <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Flask framework files">
                {flaskFiles.map((file, idx) => (
                  <button
                    key={file.path}
                    type="button"
                    role="tab"
                    aria-selected={idx === selectedFileIndex}
                    onClick={() => setSelectedFileIndex(idx)}
                    className={`rounded-md px-2.5 py-1.5 font-mono text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      idx === selectedFileIndex
                        ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {file.path.replace('flask_app/', '')}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-teal-700" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy File'}
              </button>
            </div>

            <pre className="max-h-96 flex-1 overflow-auto bg-slate-900 p-5 font-mono text-xs leading-relaxed text-slate-100">
              <code>{activeFile ? activeFile.content : 'Loading Flask framework files...'}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
