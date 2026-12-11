import { ArrowRight, Star } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AboutSection, Footer } from './components/AboutFooter';
import { AiProteinSection } from './components/AiProteinSection';
import { ContributeModal, type ContributeTab } from './components/ContributeModal';
import { FlaskGithubSection } from './components/FlaskGithubSection';
import { Header } from './components/Header';
import { PapersSection } from './components/PapersSection';
import { TreatmentsSection } from './components/TreatmentsSection';
import type {
  AudienceMode,
  FlaskFileEntry,
  GithubRepoStats,
  RegistryPayload,
} from './types/oncocure';

const HERO_IMAGE = '/src/assets/images/hero_molecular_structure_1797004992607.jpg';

const INITIAL_REGISTRY: RegistryPayload = {
  treatments: [],
  papers: [],
  tools: [],
  config: {
    githubRepo: 'oncocure/oncocure',
    contactEmail: 'info.oncocure@gmail.com',
    license: 'MIT',
    motto: 'The latest cancer treatments, explained for everyone and open to clinical science.',
  },
};

export default function App() {
  const [registry, setRegistry] = useState<RegistryPayload>(INITIAL_REGISTRY);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [audienceMode, setAudienceMode] = useState<AudienceMode>('everyone');
  const [githubStats, setGithubStats] = useState<GithubRepoStats | null>(null);
  const [flaskFiles, setFlaskFiles] = useState<FlaskFileEntry[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<ContributeTab>('treatment');
  const [heroImageError, setHeroImageError] = useState(false);

  const loadRegistry = useCallback(async () => {
    try {
      setLoadError(null);
      const res = await fetch('/api/registry');
      if (!res.ok) throw new Error('Failed to load registry');
      const data = (await res.json()) as RegistryPayload;
      setRegistry(data);
      return data;
    } catch {
      setLoadError('Unable to load registry from local server.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const loadGithubStats = useCallback(async (repoSlug: string) => {
    try {
      const res = await fetch(`/api/github/stats?repo=${encodeURIComponent(repoSlug)}`);
      if (!res.ok) return;
      const stats = (await res.json()) as GithubRepoStats;
      setGithubStats(stats);
    } catch {
      // Ignore network issues in offline mode
    }
  }, []);

  useEffect(() => {
    (async () => {
      const data = await loadRegistry();
      if (data?.config?.githubRepo) {
        loadGithubStats(data.config.githubRepo);
      }
      try {
        const flaskRes = await fetch('/api/flask-bundle');
        if (flaskRes.ok) {
          const bundle = (await flaskRes.json()) as { files: FlaskFileEntry[] };
          setFlaskFiles(bundle.files);
        }
      } catch {
        // Ignore if unavailable
      }
    })();
  }, [loadRegistry, loadGithubStats]);

  const openModal = (tab: ContributeTab) => {
    setModalTab(tab);
    setModalOpen(true);
  };

  const handleDeleteTreatment = async (id: string) => {
    const res = await fetch(`/api/treatments/${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) await loadRegistry();
  };

  const handleDeletePaper = async (id: string) => {
    const res = await fetch(`/api/papers/${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) await loadRegistry();
  };

  const handleDeleteTool = async (id: string) => {
    const res = await fetch(`/api/tools/${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) await loadRegistry();
  };

  const handleSaveGithubRepo = async (repoInput: string): Promise<string | null> => {
    const res = await fetch('/api/config', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ githubRepo: repoInput }),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      return err.error ?? 'Could not update GitHub repository.';
    }
    const updated = await loadRegistry();
    if (updated?.config?.githubRepo) {
      await loadGithubStats(updated.config.githubRepo);
    }
    return null;
  };

  return (
    <div id="top" className="min-h-screen bg-white text-slate-900">
      <Header onOpenContribute={() => openModal('treatment')} />

      <main>
        <section className="border-b border-slate-200 bg-slate-50">
          <div className="mx-auto max-w-6xl px-6 py-12 lg:py-16">
            <div className="grid gap-10 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-center">
                <p className="text-xs font-medium tracking-wider uppercase text-blue-700">
                  Open-Source Oncology Knowledge Platform
                </p>
                <h1
                  className="mt-3 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl"
                  style={{ textWrap: 'balance' }}
                >
                  The latest cure &amp; treatments for cancer, open to everyone.
                </h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
                  {registry.config.motto} Read verified therapies in plain language, inspect clinical endpoints and research papers, and explore AI &amp; protein tools built to accelerate discovery.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a
                    href="#treatments"
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 hover:bg-blue-800 transition-colors"
                  >
                    Explore Latest Treatments
                    <ArrowRight className="h-4 w-4" />
                  </a>

                  <button
                    type="button"
                    onClick={() => openModal('treatment')}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-900 whitespace-nowrap shrink-0 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Contribute Research
                  </button>

                  <a
                    href={`https://github.com/${registry.config.githubRepo}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 font-mono text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 hover:bg-slate-50 transition-colors"
                  >
                    <Star className="h-3.5 w-3.5 text-amber-600" />
                    <span>
                      {githubStats?.connected && githubStats.stars !== null
                        ? `${githubStats.stars} Stars`
                        : 'Star on GitHub'}
                    </span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="h-full min-h-64 overflow-hidden rounded-xl border border-slate-200 bg-white">
                  {!heroImageError ? (
                    <img
                      src={HERO_IMAGE}
                      alt="Scientific visualization of a therapeutic monoclonal antibody engaging a target protein structure"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImageError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-slate-100 p-8 text-center">
                      <p className="font-display text-base font-semibold text-slate-800">
                        OncoCure Open Structural &amp; Clinical Registry
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs text-slate-500">Latest Treatments</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums" data-testid="kpi-treatments">
                  {loading ? '—' : registry.treatments.length}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs text-slate-500">Research Papers</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums" data-testid="kpi-papers">
                  {loading ? '—' : registry.papers.length}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs text-slate-500">AI &amp; Protein Tools</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums" data-testid="kpi-tools">
                  {loading ? '—' : registry.tools.length}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <p className="text-xs text-slate-500">Backend Framework</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-slate-900">
                  Flask + JSON
                </p>
              </div>
            </div>

            {loadError && (
              <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800" role="alert">
                {loadError}
              </div>
            )}
          </div>
        </section>

        <TreatmentsSection
          treatments={registry.treatments}
          audienceMode={audienceMode}
          onAudienceChange={setAudienceMode}
          onOpenAddTreatment={() => openModal('treatment')}
          onDeleteTreatment={handleDeleteTreatment}
        />

        <PapersSection
          papers={registry.papers}
          audienceMode={audienceMode}
          onOpenAddPaper={() => openModal('paper')}
          onDeletePaper={handleDeletePaper}
        />

        <AiProteinSection
          tools={registry.tools}
          audienceMode={audienceMode}
          onOpenAddTool={() => openModal('tool')}
          onDeleteTool={handleDeleteTool}
        />

        <FlaskGithubSection
          config={registry.config}
          githubStats={githubStats}
          flaskFiles={flaskFiles}
          onSaveGithubRepo={handleSaveGithubRepo}
        />

        <AboutSection config={registry.config} onOpenContribute={() => openModal('treatment')} />
      </main>

      <Footer config={registry.config} />

      <ContributeModal
        isOpen={modalOpen}
        initialTab={modalTab}
        onClose={() => setModalOpen(false)}
        onSuccess={async () => {
          await loadRegistry();
        }}
      />
    </div>
  );
}
