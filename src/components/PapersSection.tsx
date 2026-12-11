import { ArrowUpRight, BookOpen, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { AudienceMode, PaperRecord } from '../types/oncocure';

interface PapersSectionProps {
  papers: PaperRecord[];
  audienceMode: AudienceMode;
  onOpenAddPaper: () => void;
  onDeletePaper: (id: string) => Promise<void>;
}

export function PapersSection({
  papers,
  audienceMode,
  onOpenAddPaper,
  onDeletePaper,
}: PapersSectionProps) {
  const [query, setQuery] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return papers;
    return papers.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.authors.toLowerCase().includes(q) ||
        p.cancer_focus.toLowerCase().includes(q) ||
        p.plain_takeaway.toLowerCase().includes(q) ||
        p.technical_notes.toLowerCase().includes(q)
    );
  }, [papers, query]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeletePaper(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section id="papers" className="scroll-mt-20 border-b border-slate-200 bg-slate-50 py-16">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider uppercase text-blue-700">
              02. Open Literature Archive
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-900">
              Research Papers &amp; Clinical Studies
            </h2>
            <p className="mt-2 text-base text-slate-600">
              {audienceMode === 'everyone'
                ? 'Every scientific paper indexed here pairs a verified source DOI with an everyday summary anyone can read.'
                : 'Structured index of peer-reviewed oncology manuscripts, study cohorts, methodology notes, and primary DOIs.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <label htmlFor="paper-search" className="sr-only">
                Search research papers
              </label>
              <input
                id="paper-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search papers or authors..."
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={onOpenAddPaper}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Research Paper
            </button>
          </div>
        </div>

        {papers.length === 0 ? (
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 md:p-8" data-testid="papers-empty-state">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-blue-700">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-slate-500 tabular-nums">
                    Archive Status · 0 Indexed Papers
                  </p>
                  <h3 className="mt-1 font-display text-lg font-semibold text-slate-900">
                    Your Literature Reading Queue Is Clean
                  </h3>
                  <p className="mt-1 max-w-2xl text-sm text-slate-600">
                    Add studies as you read them—each paper stores a plain-language takeaway for families alongside technical study notes for clinicians in{' '}
                    <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800">
                      data/papers.json
                    </code>
                    .
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenAddPaper}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-900 whitespace-nowrap shrink-0 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Index First Paper
              </button>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-8 text-center">
            <p className="text-sm font-medium text-slate-900">No indexed papers match "{query}".</p>
          </div>
        ) : (
          <div className="mt-8 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white" data-testid="papers-list">
            {filtered.map((paper) => (
              <article key={paper.id} className="p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="max-w-3xl">
                    <p className="text-xs font-medium text-slate-500">
                      <span>{paper.cancer_focus}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono">{paper.journal_year}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{paper.authors}</span>
                    </p>
                    <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-900">
                      {paper.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700">
                      {audienceMode === 'everyone' ? paper.plain_takeaway : paper.technical_notes}
                    </p>
                    <p className="mt-3 text-xs text-slate-500">
                      Curated by {paper.contributor}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={
                        paper.doi_or_url.startsWith('http')
                          ? paper.doi_or_url
                          : `https://doi.org/${paper.doi_or_url.replace(/^doi:\s*/i, '')}`
                      }
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-mono text-xs font-medium text-blue-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                    >
                      Read Source
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={() => handleDelete(paper.id)}
                      disabled={deletingId === paper.id}
                      aria-label={`Delete paper '${paper.title}'`}
                      className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-rose-700 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
