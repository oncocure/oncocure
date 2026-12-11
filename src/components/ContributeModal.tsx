import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { EvidenceStage, ToolCategory, TreatmentModality } from '../types/oncocure';
import {
  EVIDENCE_STAGES,
  TOOL_CATEGORIES,
  TREATMENT_MODALITIES,
  validatePaperInput,
  validateToolInput,
  validateTreatmentInput,
} from '../utils/validation';

export type ContributeTab = 'treatment' | 'paper' | 'tool';

interface ContributeModalProps {
  isOpen: boolean;
  initialTab: ContributeTab;
  onClose: () => void;
  onSuccess: (tab: ContributeTab) => Promise<void>;
}

export function ContributeModal({
  isOpen,
  initialTab,
  onClose,
  onSuccess,
}: ContributeModalProps) {
  const [tab, setTab] = useState<ContributeTab>(initialTab);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  // Treatment fields
  const [tName, setTName] = useState('');
  const [tCancer, setTCancer] = useState('');
  const [tModality, setTModality] = useState<TreatmentModality>(TREATMENT_MODALITIES[0]);
  const [tStage, setTStage] = useState<EvidenceStage>(EVIDENCE_STAGES[0]);
  const [tHeadline, setTHeadline] = useState('');
  const [tPlain, setTPlain] = useState('');
  const [tClinical, setTClinical] = useState('');
  const [tEndpoint, setTEndpoint] = useState('');
  const [tProtein, setTProtein] = useState('');
  const [tDoi, setTDoi] = useState('');
  const [tContributor, setTContributor] = useState('');

  // Paper fields
  const [pTitle, setPTitle] = useState('');
  const [pAuthors, setPAuthors] = useState('');
  const [pJournal, setPJournal] = useState('');
  const [pFocus, setPFocus] = useState('');
  const [pPlain, setPPlain] = useState('');
  const [pTech, setPTech] = useState('');
  const [pDoi, setPDoi] = useState('');
  const [pContributor, setPContributor] = useState('');

  // Tool fields
  const [toolName, setToolName] = useState('');
  const [toolCategory, setToolCategory] = useState<ToolCategory>(TOOL_CATEGORIES[0]);
  const [toolPlain, setToolPlain] = useState('');
  const [toolSpec, setToolSpec] = useState('');
  const [toolUrl, setToolUrl] = useState('');
  const [toolLicense, setToolLicense] = useState('MIT');
  const [toolContributor, setToolContributor] = useState('');

  useEffect(() => {
    setTab(initialTab);
    setErrors({});
    setServerError(null);
  }, [initialTab, isOpen]);

  if (!isOpen) return null;

  const resetForms = () => {
    setTName('');
    setTCancer('');
    setTHeadline('');
    setTPlain('');
    setTClinical('');
    setTEndpoint('');
    setTProtein('');
    setTDoi('');
    setTContributor('');
    setPTitle('');
    setPAuthors('');
    setPJournal('');
    setPFocus('');
    setPPlain('');
    setPTech('');
    setPDoi('');
    setPContributor('');
    setToolName('');
    setToolPlain('');
    setToolSpec('');
    setToolUrl('');
    setToolLicense('MIT');
    setToolContributor('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setServerError(null);

    let endpoint = '/api/treatments';
    let payload: unknown = null;

    if (tab === 'treatment') {
      const check = validateTreatmentInput({
        name: tName,
        cancer_type: tCancer,
        modality: tModality,
        evidence_stage: tStage,
        effectiveness_headline: tHeadline,
        plain_summary: tPlain,
        clinical_mechanism: tClinical,
        primary_endpoint: tEndpoint,
        target_protein: tProtein,
        source_doi_or_url: tDoi,
        contributor: tContributor,
      });
      if (!check.valid || !check.data) {
        setErrors(check.errors);
        return;
      }
      endpoint = '/api/treatments';
      payload = check.data;
    } else if (tab === 'paper') {
      const check = validatePaperInput({
        title: pTitle,
        authors: pAuthors,
        journal_year: pJournal,
        cancer_focus: pFocus,
        plain_takeaway: pPlain,
        technical_notes: pTech,
        doi_or_url: pDoi,
        contributor: pContributor,
      });
      if (!check.valid || !check.data) {
        setErrors(check.errors);
        return;
      }
      endpoint = '/api/papers';
      payload = check.data;
    } else {
      const check = validateToolInput({
        name: toolName,
        category: toolCategory,
        plain_purpose: toolPlain,
        technical_spec: toolSpec,
        repo_or_url: toolUrl,
        license: toolLicense,
        contributor: toolContributor,
      });
      if (!check.valid || !check.data) {
        setErrors(check.errors);
        return;
      }
      endpoint = '/api/tools';
      payload = check.data;
    }

    setSubmitting(true);
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setServerError(body.error ?? 'Failed to save entry.');
        return;
      }
      resetForms();
      await onSuccess(tab);
      onClose();
    } catch {
      setServerError('Network error while saving entry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contribute-modal-title"
    >
      <div className="my-8 w-full max-w-2xl rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 id="contribute-modal-title" className="font-display text-lg font-semibold text-slate-900">
              Contribute to OncoCure
            </h2>
            <p className="text-xs text-slate-500">
              Every record pairs plain-language clarity with clinical evidence and saves to <code className="font-mono">data/</code>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contribution modal"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-slate-200 bg-slate-50 px-6 py-2.5">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Contribution type">
            {(
              [
                { id: 'treatment', label: 'Latest Treatment' },
                { id: 'paper', label: 'Research Paper' },
                { id: 'tool', label: 'AI / Protein Tool' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => {
                  setTab(item.id);
                  setErrors({});
                  setServerError(null);
                }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  tab === item.id
                    ? 'bg-blue-700 text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[70vh] overflow-y-auto p-6 space-y-4">
          {serverError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800" role="alert">
              {serverError}
            </div>
          )}

          {Object.keys(errors).length > 0 && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800" role="alert">
              Please complete the highlighted required fields before saving.
            </div>
          )}

          {tab === 'treatment' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="trt-name" className="block text-xs font-medium text-slate-700">
                  Treatment or Therapy Name *
                </label>
                <input
                  id="trt-name"
                  type="text"
                  value={tName}
                  onChange={(e) => setTName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.name && <p className="mt-1 text-xs text-rose-700">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="trt-cancer" className="block text-xs font-medium text-slate-700">
                  Target Cancer Type *
                </label>
                <input
                  id="trt-cancer"
                  type="text"
                  value={tCancer}
                  onChange={(e) => setTCancer(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.cancer_type && <p className="mt-1 text-xs text-rose-700">{errors.cancer_type}</p>}
              </div>

              <div>
                <label htmlFor="trt-modality" className="block text-xs font-medium text-slate-700">
                  Modality *
                </label>
                <select
                  id="trt-modality"
                  value={tModality}
                  onChange={(e) => setTModality(e.target.value as TreatmentModality)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  {TREATMENT_MODALITIES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="trt-stage" className="block text-xs font-medium text-slate-700">
                  Evidence Stage *
                </label>
                <select
                  id="trt-stage"
                  value={tStage}
                  onChange={(e) => setTStage(e.target.value as EvidenceStage)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  {EVIDENCE_STAGES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="trt-headline" className="block text-xs font-medium text-slate-700">
                  Effectiveness Headline *
                </label>
                <input
                  id="trt-headline"
                  type="text"
                  value={tHeadline}
                  onChange={(e) => setTHeadline(e.target.value)}
                  placeholder="e.g., Objective response rate or progression-free survival from trial"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.effectiveness_headline && (
                  <p className="mt-1 text-xs text-rose-700">{errors.effectiveness_headline}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="trt-plain" className="block text-xs font-medium text-slate-700">
                  Plain-Language Summary (For Patients &amp; Families) *
                </label>
                <textarea
                  id="trt-plain"
                  rows={2}
                  value={tPlain}
                  onChange={(e) => setTPlain(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.plain_summary && <p className="mt-1 text-xs text-rose-700">{errors.plain_summary}</p>}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="trt-clinical" className="block text-xs font-medium text-slate-700">
                  Clinical &amp; Molecular Mechanism (For Professionals) *
                </label>
                <textarea
                  id="trt-clinical"
                  rows={2}
                  value={tClinical}
                  onChange={(e) => setTClinical(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.clinical_mechanism && (
                  <p className="mt-1 text-xs text-rose-700">{errors.clinical_mechanism}</p>
                )}
              </div>

              <div>
                <label htmlFor="trt-endpoint" className="block text-xs font-medium text-slate-700">
                  Primary Clinical Endpoint *
                </label>
                <input
                  id="trt-endpoint"
                  type="text"
                  value={tEndpoint}
                  onChange={(e) => setTEndpoint(e.target.value)}
                  placeholder="e.g., PFS / OS / ORR"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.primary_endpoint && <p className="mt-1 text-xs text-rose-700">{errors.primary_endpoint}</p>}
              </div>

              <div>
                <label htmlFor="trt-protein" className="block text-xs font-medium text-slate-700">
                  Target Protein / Biomarker (Optional)
                </label>
                <input
                  id="trt-protein"
                  type="text"
                  value={tProtein}
                  onChange={(e) => setTProtein(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="trt-doi" className="block text-xs font-medium text-slate-700">
                  Source DOI or Trial URL *
                </label>
                <input
                  id="trt-doi"
                  type="text"
                  value={tDoi}
                  onChange={(e) => setTDoi(e.target.value)}
                  placeholder="https://doi.org/..."
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.source_doi_or_url && (
                  <p className="mt-1 text-xs text-rose-700">{errors.source_doi_or_url}</p>
                )}
              </div>

              <div>
                <label htmlFor="trt-contributor" className="block text-xs font-medium text-slate-700">
                  Contributor Name / Handle *
                </label>
                <input
                  id="trt-contributor"
                  type="text"
                  value={tContributor}
                  onChange={(e) => setTContributor(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.contributor && <p className="mt-1 text-xs text-rose-700">{errors.contributor}</p>}
              </div>
            </div>
          )}

          {tab === 'paper' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="pap-title" className="block text-xs font-medium text-slate-700">
                  Paper Title *
                </label>
                <input
                  id="pap-title"
                  type="text"
                  value={pTitle}
                  onChange={(e) => setPTitle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.title && <p className="mt-1 text-xs text-rose-700">{errors.title}</p>}
              </div>

              <div>
                <label htmlFor="pap-authors" className="block text-xs font-medium text-slate-700">
                  Authors *
                </label>
                <input
                  id="pap-authors"
                  type="text"
                  value={pAuthors}
                  onChange={(e) => setPAuthors(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.authors && <p className="mt-1 text-xs text-rose-700">{errors.authors}</p>}
              </div>

              <div>
                <label htmlFor="pap-journal" className="block text-xs font-medium text-slate-700">
                  Journal &amp; Year *
                </label>
                <input
                  id="pap-journal"
                  type="text"
                  value={pJournal}
                  onChange={(e) => setPJournal(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.journal_year && <p className="mt-1 text-xs text-rose-700">{errors.journal_year}</p>}
              </div>

              <div>
                <label htmlFor="pap-focus" className="block text-xs font-medium text-slate-700">
                  Cancer Focus / Pathway *
                </label>
                <input
                  id="pap-focus"
                  type="text"
                  value={pFocus}
                  onChange={(e) => setPFocus(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.cancer_focus && <p className="mt-1 text-xs text-rose-700">{errors.cancer_focus}</p>}
              </div>

              <div>
                <label htmlFor="pap-doi" className="block text-xs font-medium text-slate-700">
                  DOI / PubMed / arXiv URL *
                </label>
                <input
                  id="pap-doi"
                  type="text"
                  value={pDoi}
                  onChange={(e) => setPDoi(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.doi_or_url && <p className="mt-1 text-xs text-rose-700">{errors.doi_or_url}</p>}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="pap-plain" className="block text-xs font-medium text-slate-700">
                  Plain-Language Takeaway *
                </label>
                <textarea
                  id="pap-plain"
                  rows={2}
                  value={pPlain}
                  onChange={(e) => setPPlain(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.plain_takeaway && <p className="mt-1 text-xs text-rose-700">{errors.plain_takeaway}</p>}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="pap-tech" className="block text-xs font-medium text-slate-700">
                  Technical Abstract &amp; Study Notes *
                </label>
                <textarea
                  id="pap-tech"
                  rows={2}
                  value={pTech}
                  onChange={(e) => setPTech(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.technical_notes && <p className="mt-1 text-xs text-rose-700">{errors.technical_notes}</p>}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="pap-contributor" className="block text-xs font-medium text-slate-700">
                  Contributor Name / ORCID *
                </label>
                <input
                  id="pap-contributor"
                  type="text"
                  value={pContributor}
                  onChange={(e) => setPContributor(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.contributor && <p className="mt-1 text-xs text-rose-700">{errors.contributor}</p>}
              </div>
            </div>
          )}

          {tab === 'tool' && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="tool-name" className="block text-xs font-medium text-slate-700">
                  Tool or Model Name *
                </label>
                <input
                  id="tool-name"
                  type="text"
                  value={toolName}
                  onChange={(e) => setToolName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.name && <p className="mt-1 text-xs text-rose-700">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="tool-cat" className="block text-xs font-medium text-slate-700">
                  Category *
                </label>
                <select
                  id="tool-cat"
                  value={toolCategory}
                  onChange={(e) => setToolCategory(e.target.value as ToolCategory)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  {TOOL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="tool-plain" className="block text-xs font-medium text-slate-700">
                  What It Does (Plain Language) *
                </label>
                <textarea
                  id="tool-plain"
                  rows={2}
                  value={toolPlain}
                  onChange={(e) => setToolPlain(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.plain_purpose && <p className="mt-1 text-xs text-rose-700">{errors.plain_purpose}</p>}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="tool-spec" className="block text-xs font-medium text-slate-700">
                  Technical Architecture &amp; Inputs/Outputs *
                </label>
                <textarea
                  id="tool-spec"
                  rows={2}
                  value={toolSpec}
                  onChange={(e) => setToolSpec(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.technical_spec && <p className="mt-1 text-xs text-rose-700">{errors.technical_spec}</p>}
              </div>

              <div>
                <label htmlFor="tool-url" className="block text-xs font-medium text-slate-700">
                  GitHub / Documentation URL *
                </label>
                <input
                  id="tool-url"
                  type="text"
                  value={toolUrl}
                  onChange={(e) => setToolUrl(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.repo_or_url && <p className="mt-1 text-xs text-rose-700">{errors.repo_or_url}</p>}
              </div>

              <div>
                <label htmlFor="tool-license" className="block text-xs font-medium text-slate-700">
                  Open-Source License
                </label>
                <input
                  id="tool-license"
                  type="text"
                  value={toolLicense}
                  onChange={(e) => setToolLicense(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="tool-contributor" className="block text-xs font-medium text-slate-700">
                  Contributor Name / Handle *
                </label>
                <input
                  id="tool-contributor"
                  type="text"
                  value={toolContributor}
                  onChange={(e) => setToolContributor(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                {errors.contributor && <p className="mt-1 text-xs text-rose-700">{errors.contributor}</p>}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-blue-700 px-5 py-2 text-sm font-medium text-white hover:bg-blue-800 cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save to Registry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
