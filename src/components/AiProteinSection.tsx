import { ArrowUpRight, Dna, FlaskConical, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { AudienceMode, ToolRecord } from '../types/oncocure';
import { analyzeProteinSequence, SAMPLE_TP53_FRAGMENT } from '../utils/proteinAnalysis';

interface AiProteinSectionProps {
  tools: ToolRecord[];
  audienceMode: AudienceMode;
  onOpenAddTool: () => void;
  onDeleteTool: (id: string) => Promise<void>;
}

const PROTEIN_IMAGE = '/src/assets/images/protein_folding_model_1797004994733.jpg';

export function AiProteinSection({
  tools,
  audienceMode,
  onOpenAddTool,
  onDeleteTool,
}: AiProteinSectionProps) {
  const [sequenceInput, setSequenceInput] = useState(SAMPLE_TP53_FRAGMENT);
  const [imageError, setImageError] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const analysis = useMemo(() => analyzeProteinSequence(sequenceInput), [sequenceInput]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteTool(id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section id="ai-protein" className="scroll-mt-20 border-b border-slate-200 bg-white py-16">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider uppercase text-blue-700">
              03. Computational Oncology &amp; Structural Biology
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-slate-900">
              AI &amp; Protein Tools Workbench
            </h2>
            <p className="mt-2 text-base text-slate-600">
              {audienceMode === 'everyone'
                ? 'Explore how artificial intelligence and protein-folding tools help scientists design targeted cancer medicines—and inspect a real protein sequence right here.'
                : 'Analyze amino acid biophysical properties in real time and curate open-source folding, docking, and clinical NLP models.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenAddTool}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add AI / Protein Tool
          </button>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
            <div className="relative h-56 w-full bg-slate-100 border-b border-slate-200">
              {!imageError ? (
                <img
                  src={PROTEIN_IMAGE}
                  alt="Isometric macromolecular protein alpha-helix and beta-sheet complex with small-molecule ligand binding pocket"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-slate-100 p-6 text-center">
                  <Dna className="h-8 w-8 text-blue-700" />
                  <p className="mt-2 font-display text-sm font-semibold text-slate-900">
                    Protein Folding &amp; Ligand Binding
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    Registered AI &amp; Protein Tools
                  </h3>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {tools.length} {tools.length === 1 ? 'tool' : 'tools'}
                  </span>
                </div>

                {tools.length === 0 ? (
                  <div className="mt-4 rounded-lg border border-slate-200 bg-white p-4" data-testid="tools-empty-state">
                    <p className="text-sm font-medium text-slate-900">No external tools curated yet</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Index open-source protein folding, de novo binder design, molecular docking, or trial-matching AI tools into{' '}
                      <code className="font-mono text-slate-800">data/tools.json</code> as you explore them.
                    </p>
                    <button
                      type="button"
                      onClick={onOpenAddTool}
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:underline cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Register your first AI or protein tool
                    </button>
                  </div>
                ) : (
                  <ul className="mt-4 space-y-3" data-testid="tools-list">
                    {tools.map((tool) => (
                      <li
                        key={tool.id}
                        className="rounded-lg border border-slate-200 bg-white p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs text-slate-500">
                              <span>{tool.category}</span>
                              <span aria-hidden="true"> · </span>
                              <span className="font-mono">{tool.license}</span>
                            </p>
                            <h4 className="mt-1 font-display text-sm font-semibold text-slate-900">
                              {tool.name}
                            </h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDelete(tool.id)}
                            disabled={deletingId === tool.id}
                            aria-label={`Delete tool '${tool.name}'`}
                            className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-slate-600">
                          {audienceMode === 'everyone' ? tool.plain_purpose : tool.technical_spec}
                        </p>
                        <div className="mt-3 flex items-center justify-between text-xs">
                          <span className="text-slate-500">By {tool.contributor}</span>
                          <a
                            href={tool.repo_or_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-mono font-medium text-blue-700 hover:underline"
                          >
                            Repository
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-6 border-t border-slate-200 pt-4 text-xs text-slate-600">
                Public databases you can link in contributions: RCSB Protein Data Bank, AlphaFold DB, ClinicalTrials.gov, and Europe PMC.
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div className="flex items-center gap-2.5">
                <FlaskConical className="h-5 w-5 text-blue-700" />
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    Interactive Protein Sequence Analyzer
                  </h3>
                  <p className="text-xs text-slate-500">
                    Deterministic biophysical calculation from FASTA or single-letter amino acid input
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSequenceInput(SAMPLE_TP53_FRAGMENT)}
                  className="rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Load TP53 Sample
                </button>
                <button
                  type="button"
                  onClick={() => setSequenceInput('')}
                  className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="fasta-input" className="block text-xs font-medium text-slate-700">
                FASTA or Amino Acid Sequence (20 Standard IUPAC Residues)
              </label>
              <textarea
                id="fasta-input"
                rows={4}
                value={sequenceInput}
                onChange={(e) => setSequenceInput(e.target.value)}
                placeholder=">Protein_Name&#10;MVLSPADKTNVKAAWGKVGA..."
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            {!analysis.valid ? (
              <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900" role="alert">
                {analysis.error}
              </div>
            ) : (
              <div className="mt-5 space-y-5" data-testid="protein-metrics">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <span className="font-mono font-medium text-slate-900 truncate max-w-md">
                    {analysis.header}
                  </span>
                  <span className="font-mono tabular-nums">
                    {analysis.length} aa · {analysis.molecularWeightDa.toLocaleString()} Da
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                    <p className="text-xs text-slate-500">Length</p>
                    <p className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums">
                      {analysis.length}
                      <span className="ml-1 text-xs font-normal text-slate-500">aa</span>
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                    <p className="text-xs text-slate-500">Molecular Weight</p>
                    <p className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums">
                      {analysis.molecularWeightKda}
                      <span className="ml-1 text-xs font-normal text-slate-500">kDa</span>
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                    <p className="text-xs text-slate-500">Net Charge (pH 7.4)</p>
                    <p className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums">
                      {analysis.netChargePh74 > 0 ? `+${analysis.netChargePh74}` : analysis.netChargePh74}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                    <p className="text-xs text-slate-500">GRAVY Hydropathy</p>
                    <p className="mt-1 font-mono text-xl font-semibold text-slate-900 tabular-nums">
                      {analysis.gravyScore}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="rounded-lg border border-slate-200 px-3 py-2.5 flex items-center justify-between">
                    <span className="text-slate-600">Hydrophobic</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {analysis.hydrophobicPercent}%
                    </span>
                  </div>
                  <div className="rounded-lg border border-slate-200 px-3 py-2.5 flex items-center justify-between">
                    <span className="text-slate-600">Charged</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {analysis.chargedPercent}%
                    </span>
                  </div>
                  <div className="rounded-lg border border-slate-200 px-3 py-2.5 flex items-center justify-between">
                    <span className="text-slate-600">Aromatic (F/W/Y)</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {analysis.aromaticPercent}%
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Top Amino Acid Composition
                  </p>
                  <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                    {analysis.breakdown.slice(0, 8).map((aa) => (
                      <div key={aa.code} className="flex items-center gap-3 text-xs">
                        <span className="w-7 font-mono font-semibold text-slate-900">{aa.code}</span>
                        <span className="w-24 truncate text-slate-600">{aa.name}</span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-blue-700"
                            style={{ width: `${Math.min(100, aa.percentage * 4)}%` }}
                          />
                        </div>
                        <span className="w-16 text-right font-mono text-slate-700 tabular-nums">
                          {aa.count} ({aa.percentage}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
