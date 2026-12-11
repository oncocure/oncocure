import { ArrowUpRight, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { AudienceMode, TreatmentModality, TreatmentRecord } from '../types/oncocure';
import { TREATMENT_MODALITIES } from '../utils/validation';

interface TreatmentsSectionProps {
  treatments: TreatmentRecord[];
  audienceMode: AudienceMode;
  onAudienceChange: (mode: AudienceMode) => void;
  onOpenAddTreatment: () => void;
  onDeleteTreatment: (id: string) => Promise<void>;
}

const SCHEMA_TRACKS = [
  {
    title: 'Immunotherapy & CAR-T',
    plainDesc: 'Checkpoint inhibitors, bispecific antibodies, and engineered immune cells.',
    clinicalDesc: 'PD-1/PD-L1/CTLA-4 blockade, CD19/BCMA CAR-T, TCR-T and tumor-infiltrating lymphocytes.',
  },
  {
    title: 'Targeted Small Molecules',
    plainDesc: 'Daily oral medicines designed to block mutated cancer growth switches.',
    clinicalDesc: 'Allosteric and covalent kinase inhibitors (KRAS G12C, EGFR, ALK, PARP, PROTAC degraders).',
  },
  {
    title: 'mRNA & Cancer Vaccines',
    plainDesc: 'Personalized instructions teaching the immune system to spot tumor markers.',
    clinicalDesc: 'Patient-specific neoantigen mRNA-LNP platforms and adjuvant peptide immunizations.',
  },
  {
    title: 'Protein & Gene Editing',
    plainDesc: 'CRISPR and designed proteins correcting or silencing cancer-driving targets.',
    clinicalDesc: 'Base/prime editing, de novo protein binders, and antibody-drug conjugates (ADCs).',
  },
];

export function TreatmentsSection({
  treatments,
  audienceMode,
  onAudienceChange,
  onOpenAddTreatment,
  onDeleteTreatment,
}: TreatmentsSectionProps) {
  const [query, setQuery] = useState('');
  const [modalityFilter, setModalityFilter] = useState<'all' | TreatmentModality>('all');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return treatments.filter((item) => {
      if (modalityFilter !== 'all' && item.modality !== modalityFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.cancer_type.toLowerCase().includes(q) ||
        item.plain_summary.toLowerCase().includes(q) ||
        item.clinical_mechanism.toLowerCase().includes(q) ||
        (item.target_protein ?? '').toLowerCase().includes(q)
      );
    });
  }, [treatments, query, modalityFilter]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteTreatment(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section id="treatments" className="scroll-mt-20 border-b border-slate-200 bg-white py-16">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider uppercase text-blue-700">
              01. First-Page Evidence Registry
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-900">
              Latest Effective Treatments
            </h2>
            <p className="mt-2 text-base text-slate-600">
              {audienceMode === 'everyone'
                ? 'Clear, plain-language summaries of verified cancer therapies, showing who they help and how effective they are.'
                : 'Peer-reviewed clinical endpoints, mechanism of action, protein targets, and regulatory trial stages.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Reading view mode"
              className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-1"
            >
              <button
                type="button"
                onClick={() => onAudienceChange('everyone')}
                aria-pressed={audienceMode === 'everyone'}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  audienceMode === 'everyone'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                For Everyone
              </button>
              <button
                type="button"
                onClick={() => onAudienceChange('professional')}
                aria-pressed={audienceMode === 'professional'}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  audienceMode === 'professional'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                For Professionals
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenAddTreatment}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add Treatment
            </button>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-y border-slate-200 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <label htmlFor="treatment-search" className="sr-only">
              Search treatments by name, cancer type, or protein target
            </label>
            <input
              id="treatment-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by therapy, cancer type, or target..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Treatment modality filter">
            <button
              type="button"
              onClick={() => setModalityFilter('all')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                modalityFilter === 'all'
                  ? 'bg-blue-700 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All Modalities
            </button>
            {TREATMENT_MODALITIES.map((mod) => (
              <button
                key={mod}
                type="button"
                onClick={() => setModalityFilter(mod)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  modalityFilter === mod
                    ? 'bg-blue-700 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {mod}
              </button>
            ))}
          </div>
        </div>

        {treatments.length === 0 ? (
          <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-6 md:p-8" data-testid="treatments-empty-state">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-slate-200 pb-6">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-slate-500 tabular-nums">
                  Registry Status · 0 Published Treatments
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold text-slate-900">
                  Open Treatment Framework Ready for Your Curated Evidence
                </h3>
                <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
                  No placeholder or unverified medical claims are pre-loaded. Read primary research papers and submit verified entries below, or push directly to{' '}
                  <code className="rounded bg-slate-200/70 px-1.5 py-0.5 font-mono text-xs text-slate-800">
                    data/treatments.json
                  </code>{' '}
                  on GitHub.
                </p>
              </div>

              <button
                type="button"
                onClick={onOpenAddTreatment}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 hover:bg-blue-800 transition-colors cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Add First Treatment
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {SCHEMA_TRACKS.map((track) => (
                <div key={track.title} className="rounded-lg border border-slate-200 bg-white p-4">
                  <p className="font-display text-sm font-semibold text-slate-900">{track.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {audienceMode === 'everyone' ? track.plainDesc : track.clinicalDesc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
            <p className="text-sm font-medium text-slate-900">No treatments match the current search or filter.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setModalityFilter('all');
              }}
              className="mt-3 text-xs font-medium text-blue-700 hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2" data-testid="treatments-list">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        <span>{item.modality}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="text-teal-700">{item.evidence_stage}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{item.cancer_type}</span>
                      </p>
                      <h3 className="mt-1.5 font-display text-xl font-semibold text-slate-900">
                        {item.name}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      disabled={deletingId === item.id}
                      aria-label={`Delete treatment '${item.name}'`}
                      className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-rose-700 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-4 rounded-lg bg-slate-50 p-3.5 border border-slate-200/80">
                    <p className="text-xs font-mono uppercase tracking-wider text-slate-500">
                      Effectiveness Outcome
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {item.effectiveness_headline}
                    </p>
                  </div>

                  <div className="mt-4 space-y-2">
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                      {audienceMode === 'everyone' ? 'Plain-Language Guide' : 'Clinical Mechanism'}
                    </p>
                    <p className="text-sm leading-relaxed text-slate-700">
                      {audienceMode === 'everyone' ? item.plain_summary : item.clinical_mechanism}
                    </p>
                  </div>

                  {audienceMode === 'professional' && (
                    <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-xs">
                      <div>
                        <dt className="text-slate-500">Primary Endpoint</dt>
                        <dd className="mt-0.5 font-mono font-medium text-slate-900 tabular-nums">
                          {item.primary_endpoint}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Target Protein / Gene</dt>
                        <dd className="mt-0.5 font-mono font-medium text-slate-900">
                          {item.target_protein || 'Not specified'}
                        </dd>
                      </div>
                    </dl>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <span>Contributed by {item.contributor}</span>
                  <a
                    href={
                      item.source_doi_or_url.startsWith('http')
                        ? item.source_doi_or_url
                        : `https://doi.org/${item.source_doi_or_url.replace(/^doi:\s*/i, '')}`
                    }
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
                  >
                    Source DOI
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
