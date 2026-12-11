const SAMPLE_TP53 = `>TP53_DNA_BINDING_CORE | Human Tumor Suppressor p53 (Residues 94-312)
SSSVPSQKTYQGSYGFRLGFLHSGTAKSVTCTYSPALNKMFCQLAKTCPVQLWVDSTPPPGTRVRAMAIYKQSQHMTEVVRRCPHHERCSDSDGLAPPQHLIRVEGNLRVEYLDDRNTFRHSVVVPYEPPEVGSDCTTIHYNYMCNSSCMGGMNRRPILTIITLEDSSGNLLGRNSFEVRVCACPGRDRRTEEENLRKKGEPHHELPPGSTKRALPNNT`;

const AMINO_ACIDS = {
  A: { name: 'Alanine', mass: 71.03711, hydropathy: 1.8, charge: 0, cls: 'Hydrophobic' },
  R: { name: 'Arginine', mass: 156.10111, hydropathy: -4.5, charge: 1, cls: 'Positively Charged' },
  N: { name: 'Asparagine', mass: 114.04293, hydropathy: -3.5, charge: 0, cls: 'Polar' },
  D: { name: 'Aspartate', mass: 115.02694, hydropathy: -3.5, charge: -1, cls: 'Negatively Charged' },
  C: { name: 'Cysteine', mass: 103.00919, hydropathy: 2.5, charge: 0, cls: 'Special' },
  Q: { name: 'Glutamine', mass: 128.05858, hydropathy: -3.5, charge: 0, cls: 'Polar' },
  E: { name: 'Glutamate', mass: 129.04259, hydropathy: -3.5, charge: -1, cls: 'Negatively Charged' },
  G: { name: 'Glycine', mass: 57.02146, hydropathy: -0.4, charge: 0, cls: 'Special' },
  H: { name: 'Histidine', mass: 137.05891, hydropathy: -3.2, charge: 0.1, cls: 'Positively Charged' },
  I: { name: 'Isoleucine', mass: 113.08406, hydropathy: 4.5, charge: 0, cls: 'Hydrophobic' },
  L: { name: 'Leucine', mass: 113.08406, hydropathy: 3.8, charge: 0, cls: 'Hydrophobic' },
  K: { name: 'Lysine', mass: 128.09496, hydropathy: -3.9, charge: 1, cls: 'Positively Charged' },
  M: { name: 'Methionine', mass: 131.04049, hydropathy: 1.9, charge: 0, cls: 'Hydrophobic' },
  F: { name: 'Phenylalanine', mass: 147.06841, hydropathy: 2.8, charge: 0, cls: 'Hydrophobic' },
  P: { name: 'Proline', mass: 97.05276, hydropathy: -1.6, charge: 0, cls: 'Special' },
  S: { name: 'Serine', mass: 87.03203, hydropathy: -0.8, charge: 0, cls: 'Polar' },
  T: { name: 'Threonine', mass: 101.04768, hydropathy: -0.7, charge: 0, cls: 'Polar' },
  W: { name: 'Tryptophan', mass: 186.07931, hydropathy: -0.9, charge: 0, cls: 'Hydrophobic' },
  Y: { name: 'Tyrosine', mass: 163.06333, hydropathy: -1.3, charge: 0, cls: 'Polar' },
  V: { name: 'Valine', mass: 99.06841, hydropathy: 4.2, charge: 0, cls: 'Hydrophobic' },
};

const SCHEMA_TRACKS = [
  {
    title: 'Immunotherapy & CAR-T',
    plain: 'Checkpoint inhibitors, bispecific antibodies, and engineered immune cells.',
    clinical: 'PD-1/PD-L1/CTLA-4 blockade, CD19/BCMA CAR-T, TCR-T and tumor-infiltrating lymphocytes.',
  },
  {
    title: 'Targeted Small Molecules',
    plain: 'Daily oral medicines designed to block mutated cancer growth switches.',
    clinical: 'Allosteric and covalent kinase inhibitors (KRAS G12C, EGFR, ALK, PARP, PROTAC degraders).',
  },
  {
    title: 'mRNA & Cancer Vaccines',
    plain: 'Personalized instructions teaching the immune system to spot tumor markers.',
    clinical: 'Patient-specific neoantigen mRNA-LNP platforms and adjuvant peptide immunizations.',
  },
  {
    title: 'Protein & Gene Editing',
    plain: 'CRISPR and designed proteins correcting or silencing cancer-driving targets.',
    clinical: 'Base/prime editing, de novo protein binders, and antibody-drug conjugates (ADCs).',
  },
];

const state = {
  registry: {
    treatments: [],
    papers: [],
    tools: [],
    config: {
      githubRepo: 'oncocure/oncocure',
      contactEmail: 'info.oncocure@gmail.com',
      license: 'MIT',
      motto: 'The latest cancer treatments, explained for everyone and open to clinical science.',
    },
  },
  audienceMode: 'everyone',
  treatmentQuery: '',
  modalityFilter: 'all',
  paperQuery: '',
  githubStats: null,
  flaskFiles: [],
  activeFlaskFileIndex: 0,
  modalOpen: false,
  modalTab: 'treatment',
};

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeUrl(raw) {
  const s = String(raw ?? '').trim();
  if (s.startsWith('http://') || s.startsWith('https://')) return s;
  return `https://doi.org/${s.replace(/^doi:\s*/i, '')}`;
}

function analyzeProtein(rawInput) {
  const trimmed = rawInput.trim();
  if (!trimmed) return { valid: false, error: 'Paste an amino acid sequence or FASTA block to analyze.' };
  const lines = trimmed.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  let header = 'Custom Amino Acid Sequence';
  const parts = [];
  for (const line of lines) {
    if (line.startsWith('>')) header = line.slice(1).trim() || header;
    else parts.push(line.replace(/\s+/g, '').toUpperCase());
  }
  const joined = parts.join('');
  const invalid = new Set();
  const valid = [];
  for (const ch of joined) {
    if (AMINO_ACIDS[ch]) valid.push(ch);
    else invalid.add(ch);
  }
  if (invalid.size > 0) {
    return { valid: false, error: `Unsupported residue symbol(s): ${Array.from(invalid).join(', ')}. Use standard 20 single-letter IUPAC amino acid codes.` };
  }
  if (valid.length < 3) {
    return { valid: false, error: 'Enter at least 3 amino acid residues to compute biophysical metrics.' };
  }
  const counts = {};
  let mass = 18.01056;
  let hydro = 0;
  let charge = 0;
  let hydrophobic = 0;
  let charged = 0;
  let aromatic = 0;
  for (const ch of valid) {
    const meta = AMINO_ACIDS[ch];
    counts[ch] = (counts[ch] || 0) + 1;
    mass += meta.mass;
    hydro += meta.hydropathy;
    charge += meta.charge;
    if (meta.cls === 'Hydrophobic') hydrophobic += 1;
    if (meta.cls === 'Positively Charged' || meta.cls === 'Negatively Charged') charged += 1;
    if (ch === 'F' || ch === 'W' || ch === 'Y') aromatic += 1;
  }
  const length = valid.length;
  const breakdown = Object.entries(counts)
    .map(([code, count]) => ({
      code,
      name: AMINO_ACIDS[code].name,
      count,
      percentage: Number(((count / length) * 100).toFixed(1)),
    }))
    .sort((a, b) => b.count - a.count || a.code.localeCompare(b.code));
  return {
    valid: true,
    header,
    length,
    mwDa: Number(mass.toFixed(2)),
    mwKda: Number((mass / 1000).toFixed(3)),
    netCharge: Number(charge.toFixed(1)),
    gravy: Number((hydro / length).toFixed(3)),
    hydrophobicPct: Number(((hydrophobic / length) * 100).toFixed(1)),
    chargedPct: Number(((charged / length) * 100).toFixed(1)),
    aromaticPct: Number(((aromatic / length) * 100).toFixed(1)),
    breakdown,
  };
}

function renderKpisAndConfig() {
  const { treatments, papers, tools, config } = state.registry;
  document.getElementById('kpi-treatments').textContent = String(treatments.length);
  document.getElementById('kpi-papers').textContent = String(papers.length);
  document.getElementById('kpi-tools').textContent = String(tools.length);
  document.getElementById('hero-motto').textContent =
    `${config.motto} Read verified therapies in plain language, inspect clinical endpoints and research papers, and explore AI & protein tools built to accelerate discovery.`;

  const repoUrl = `https://github.com/${config.githubRepo}`;
  document.getElementById('hero-github-link').setAttribute('href', repoUrl);
  document.getElementById('flask-github-open').setAttribute('href', repoUrl);
  document.getElementById('flask-repo-slug').textContent = config.githubRepo;
  document.getElementById('github-repo-input').value = config.githubRepo;
  document.getElementById('footer-github-link').setAttribute('href', repoUrl);
  document.getElementById('footer-github-link').textContent = `github.com/${config.githubRepo}`;
  document.getElementById('footer-license-email').textContent = `${config.license} License · ${config.contactEmail}`;

  const starsLabel = document.getElementById('hero-stars-label');
  const cardStars = document.getElementById('github-stars-count');
  const cardForks = document.getElementById('github-forks-count');
  const statusMsg = document.getElementById('github-status-msg');
  if (state.githubStats && state.githubStats.connected && state.githubStats.stars !== null) {
    starsLabel.textContent = `${state.githubStats.stars} Stars`;
    cardStars.textContent = state.githubStats.stars.toLocaleString();
    cardForks.textContent = (state.githubStats.forks ?? 0).toLocaleString();
    statusMsg.textContent = '';
  } else {
    starsLabel.textContent = 'Star on GitHub';
    cardStars.textContent = '—';
    cardForks.textContent = '—';
    statusMsg.textContent = state.githubStats?.message ?? '';
  }
}

function renderTreatments() {
  const isEveryone = state.audienceMode === 'everyone';
  document.getElementById('mode-everyone-btn').setAttribute('aria-pressed', String(isEveryone));
  document.getElementById('mode-everyone-btn').classList.toggle('active', isEveryone);
  document.getElementById('mode-pro-btn').setAttribute('aria-pressed', String(!isEveryone));
  document.getElementById('mode-pro-btn').classList.toggle('active', !isEveryone);

  document.getElementById('treatments-subtitle').textContent = isEveryone
    ? 'Clear, plain-language summaries of verified cancer therapies, showing who they help and how effective they are.'
    : 'Peer-reviewed clinical endpoints, mechanism of action, protein targets, and regulatory trial stages.';

  const q = state.treatmentQuery.trim().toLowerCase();
  const all = state.registry.treatments;
  const filtered = all.filter((item) => {
    if (state.modalityFilter !== 'all' && item.modality !== state.modalityFilter) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.cancer_type.toLowerCase().includes(q) ||
      item.plain_summary.toLowerCase().includes(q) ||
      item.clinical_mechanism.toLowerCase().includes(q) ||
      (item.target_protein || '').toLowerCase().includes(q)
    );
  });

  const container = document.getElementById('treatments-container');
  if (all.length === 0) {
    const tracksHtml = SCHEMA_TRACKS.map(
      (t) => `<div class="track-card">
        <p style="font-family:var(--font-display);font-size:0.875rem;font-weight:600;color:var(--text-ink);">${esc(t.title)}</p>
        <p style="margin-top:0.5rem;font-size:0.875rem;line-height:1.6;color:#475569;">${esc(isEveryone ? t.plain : t.clinical)}</p>
      </div>`
    ).join('');
    container.innerHTML = `
      <div class="empty-panel" data-testid="treatments-empty-state">
        <div class="empty-header">
          <div>
            <p class="font-mono tabular-nums" style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);">Registry Status · 0 Published Treatments</p>
            <h3 style="margin-top:0.35rem;font-size:1.25rem;font-weight:600;color:var(--text-ink);">Open Treatment Framework Ready for Your Curated Evidence</h3>
            <p style="margin-top:0.4rem;max-width:42rem;font-size:0.875rem;color:#475569;">
              No placeholder or unverified medical claims are pre-loaded. Read primary research papers and submit verified entries below, or push directly to
              <code style="background:#e2e8f0;padding:0.1rem 0.35rem;border-radius:0.25rem;font-size:0.75rem;">data/treatments.json</code> on GitHub.
            </p>
          </div>
          <button type="button" class="btn btn-primary" data-open-modal="treatment">+ Add First Treatment</button>
        </div>
        <div class="tracks-grid">${tracksHtml}</div>
      </div>`;
    return;
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-panel" style="text-align:center;">
        <p style="font-size:0.875rem;font-weight:500;">No treatments match the current search or filter.</p>
        <button type="button" id="reset-treatment-filters" style="margin-top:0.75rem;background:none;border:none;color:var(--cobalt);font-size:0.75rem;font-weight:500;cursor:pointer;text-decoration:underline;">Reset filters</button>
      </div>`;
    document.getElementById('reset-treatment-filters')?.addEventListener('click', () => {
      state.treatmentQuery = '';
      state.modalityFilter = 'all';
      document.getElementById('treatment-search').value = '';
      document.querySelectorAll('[data-modality]').forEach((b) => b.classList.toggle('active', b.getAttribute('data-modality') === 'all'));
      renderTreatments();
    });
    return;
  }

  const cardsHtml = filtered
    .map(
      (item) => `<article class="card">
        <div>
          <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:1rem;">
            <div>
              <p class="meta-line">
                <span>${esc(item.modality)}</span> · <span class="meta-stage">${esc(item.evidence_stage)}</span> · <span>${esc(item.cancer_type)}</span>
              </p>
              <h3 style="margin-top:0.35rem;font-size:1.25rem;font-weight:600;color:var(--text-ink);">${esc(item.name)}</h3>
            </div>
            <button type="button" class="btn-icon-danger" data-delete-treatment="${esc(item.id)}" aria-label="Delete treatment '${esc(item.name)}'">Delete</button>
          </div>
          <div class="outcome-box">
            <p class="font-mono" style="font-size:0.7rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);">Effectiveness Outcome</p>
            <p style="margin-top:0.25rem;font-size:0.875rem;font-weight:600;color:var(--text-ink);">${esc(item.effectiveness_headline)}</p>
          </div>
          <div style="margin-top:1rem;">
            <p style="font-size:0.75rem;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);">${isEveryone ? 'Plain-Language Guide' : 'Clinical Mechanism'}</p>
            <p style="margin-top:0.35rem;font-size:0.875rem;line-height:1.6;color:var(--text-body);">${esc(isEveryone ? item.plain_summary : item.clinical_mechanism)}</p>
          </div>
          ${
            !isEveryone
              ? `<dl class="dl-grid">
                  <div><dt style="color:var(--text-muted);">Primary Endpoint</dt><dd class="font-mono tabular-nums" style="margin:0.15rem 0 0;font-weight:500;">${esc(item.primary_endpoint)}</dd></div>
                  <div><dt style="color:var(--text-muted);">Target Protein / Gene</dt><dd class="font-mono" style="margin:0.15rem 0 0;font-weight:500;">${esc(item.target_protein || 'Not specified')}</dd></div>
                </dl>`
              : ''
          }
        </div>
        <div class="card-footer">
          <span>Contributed by ${esc(item.contributor)}</span>
          <a class="link-doi" href="${esc(normalizeUrl(item.source_doi_or_url))}" target="_blank" rel="noreferrer">Source DOI ↗</a>
        </div>
      </article>`
    )
    .join('');
  container.innerHTML = `<div class="cards-grid-2" data-testid="treatments-list">${cardsHtml}</div>`;
}

function renderPapers() {
  const isEveryone = state.audienceMode === 'everyone';
  document.getElementById('papers-subtitle').textContent = isEveryone
    ? 'Every scientific paper indexed here pairs a verified source DOI with an everyday summary anyone can read.'
    : 'Structured index of peer-reviewed oncology manuscripts, study cohorts, methodology notes, and primary DOIs.';
  const q = state.paperQuery.trim().toLowerCase();
  const all = state.registry.papers;
  const filtered = q
    ? all.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.authors.toLowerCase().includes(q) ||
          p.cancer_focus.toLowerCase().includes(q) ||
          p.plain_takeaway.toLowerCase().includes(q) ||
          p.technical_notes.toLowerCase().includes(q)
      )
    : all;
  const container = document.getElementById('papers-container');
  if (all.length === 0) {
    container.innerHTML = `
      <div class="empty-panel empty-panel-white" data-testid="papers-empty-state">
        <div class="empty-header">
          <div>
            <p class="font-mono tabular-nums" style="font-size:0.75rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--text-muted);">Archive Status · 0 Indexed Papers</p>
            <h3 style="margin-top:0.35rem;font-size:1.125rem;font-weight:600;color:var(--text-ink);">Your Literature Reading Queue Is Clean</h3>
            <p style="margin-top:0.35rem;max-width:42rem;font-size:0.875rem;color:#475569;">
              Add studies as you read them—each paper stores a plain-language takeaway for families alongside technical study notes for clinicians in
              <code style="background:var(--bg-panel);padding:0.1rem 0.35rem;border-radius:0.25rem;font-size:0.75rem;">data/papers.json</code>.
            </p>
          </div>
          <button type="button" class="btn btn-outline" data-open-modal="paper">+ Index First Paper</button>
        </div>
      </div>`;
    return;
  }
  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-panel empty-panel-white" style="text-align:center;"><p style="font-size:0.875rem;font-weight:500;">No indexed papers match "${esc(state.paperQuery)}".</p></div>`;
    return;
  }
  const rows = filtered
    .map(
      (p) => `<article class="paper-row">
        <div style="max-width:48rem;">
          <p class="meta-line"><span>${esc(p.cancer_focus)}</span> · <span class="font-mono">${esc(p.journal_year)}</span> · <span>${esc(p.authors)}</span></p>
          <h3 style="margin-top:0.35rem;font-size:1.125rem;font-weight:600;color:var(--text-ink);">${esc(p.title)}</h3>
          <p style="margin-top:0.5rem;font-size:0.875rem;line-height:1.6;color:var(--text-body);">${esc(isEveryone ? p.plain_takeaway : p.technical_notes)}</p>
          <p style="margin-top:0.6rem;font-size:0.75rem;color:var(--text-muted);">Curated by ${esc(p.contributor)}</p>
        </div>
        <div style="display:flex;align-items:center;gap:0.5rem;flex-shrink:0;">
          <a class="btn btn-subtle font-mono" style="color:var(--cobalt);" href="${esc(normalizeUrl(p.doi_or_url))}" target="_blank" rel="noreferrer">Read Source ↗</a>
          <button type="button" class="btn-icon-danger" data-delete-paper="${esc(p.id)}" aria-label="Delete paper '${esc(p.title)}'">Delete</button>
        </div>
      </article>`
    )
    .join('');
  container.innerHTML = `<div class="papers-list" data-testid="papers-list">${rows}</div>`;
}

function renderTools() {
  const isEveryone = state.audienceMode === 'everyone';
  document.getElementById('ai-subtitle').textContent = isEveryone
    ? 'Explore how artificial intelligence and protein-folding tools help scientists design targeted cancer medicines—and inspect a real protein sequence right here.'
    : 'Analyze amino acid biophysical properties in real time and curate open-source folding, docking, and clinical NLP models.';
  const tools = state.registry.tools;
  document.getElementById('tools-count-label').textContent = `${tools.length} ${tools.length === 1 ? 'tool' : 'tools'}`;
  const container = document.getElementById('tools-container');
  if (tools.length === 0) {
    container.innerHTML = `
      <div style="margin-top:1rem;border:1px solid var(--border);border-radius:0.5rem;background:var(--bg-white);padding:1rem;" data-testid="tools-empty-state">
        <p style="font-size:0.875rem;font-weight:500;">No external tools curated yet</p>
        <p style="margin-top:0.25rem;font-size:0.75rem;line-height:1.6;color:#475569;">
          Index open-source protein folding, de novo binder design, molecular docking, or trial-matching AI tools into
          <code style="font-size:0.75rem;">data/tools.json</code> as you explore them.
        </p>
        <button type="button" data-open-modal="tool" style="margin-top:0.75rem;background:none;border:none;padding:0;font-size:0.75rem;font-weight:500;color:var(--cobalt);cursor:pointer;">+ Register your first AI or protein tool</button>
      </div>`;
    return;
  }
  const items = tools
    .map(
      (tool) => `<li style="border:1px solid var(--border);border-radius:0.5rem;background:var(--bg-white);padding:1rem;">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:0.75rem;">
          <div>
            <p class="meta-line"><span>${esc(tool.category)}</span> · <span class="font-mono">${esc(tool.license)}</span></p>
            <h4 style="margin-top:0.25rem;font-size:0.875rem;font-weight:600;">${esc(tool.name)}</h4>
          </div>
          <button type="button" class="btn-icon-danger" data-delete-tool="${esc(tool.id)}" aria-label="Delete tool '${esc(tool.name)}'">Delete</button>
        </div>
        <p style="margin-top:0.5rem;font-size:0.75rem;line-height:1.6;color:#475569;">${esc(isEveryone ? tool.plain_purpose : tool.technical_spec)}</p>
        <div style="margin-top:0.75rem;display:flex;align-items:center;justify-content:space-between;font-size:0.75rem;">
          <span style="color:var(--text-muted);">By ${esc(tool.contributor)}</span>
          <a class="link-doi" href="${esc(tool.repo_or_url)}" target="_blank" rel="noreferrer">Repository ↗</a>
        </div>
      </li>`
    )
    .join('');
  container.innerHTML = `<ul style="margin:1rem 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:0.75rem;" data-testid="tools-list">${items}</ul>`;
}

function renderProteinMetrics() {
  const input = document.getElementById('fasta-input').value;
  const res = analyzeProtein(input);
  const out = document.getElementById('protein-results');
  if (!res.valid) {
    out.innerHTML = `<div class="alert-warn" role="alert">${esc(res.error)}</div>`;
    return;
  }
  const bars = res.breakdown
    .slice(0, 8)
    .map(
      (aa) => `<div class="aa-row">
        <span class="font-mono" style="width:1.5rem;font-weight:600;">${esc(aa.code)}</span>
        <span style="width:5.5rem;color:#475569;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(aa.name)}</span>
        <div class="aa-bar-track"><div class="aa-bar-fill" style="width:${Math.min(100, aa.percentage * 4)}%;"></div></div>
        <span class="font-mono tabular-nums" style="width:4.2rem;text-align:right;color:var(--text-body);">${aa.count} (${aa.percentage}%)</span>
      </div>`
    )
    .join('');
  out.innerHTML = `
    <div style="margin-top:1.25rem;display:flex;flex-direction:column;gap:1.15rem;" data-testid="protein-metrics">
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.5rem;font-size:0.75rem;color:#475569;">
        <span class="font-mono" style="font-weight:500;color:var(--text-ink);">${esc(res.header)}</span>
        <span class="font-mono tabular-nums">${res.length} aa · ${res.mwDa.toLocaleString()} Da</span>
      </div>
      <div class="metrics-grid-4">
        <div class="metric-box"><p class="kpi-label">Length</p><p class="font-mono tabular-nums" style="margin-top:0.25rem;font-size:1.25rem;font-weight:600;">${res.length}<span style="font-size:0.75rem;font-weight:400;color:var(--text-muted);margin-left:0.2rem;">aa</span></p></div>
        <div class="metric-box"><p class="kpi-label">Molecular Weight</p><p class="font-mono tabular-nums" style="margin-top:0.25rem;font-size:1.25rem;font-weight:600;">${res.mwKda}<span style="font-size:0.75rem;font-weight:400;color:var(--text-muted);margin-left:0.2rem;">kDa</span></p></div>
        <div class="metric-box"><p class="kpi-label">Net Charge (pH 7.4)</p><p class="font-mono tabular-nums" style="margin-top:0.25rem;font-size:1.25rem;font-weight:600;">${res.netCharge > 0 ? `+${res.netCharge}` : res.netCharge}</p></div>
        <div class="metric-box"><p class="kpi-label">GRAVY Hydropathy</p><p class="font-mono tabular-nums" style="margin-top:0.25rem;font-size:1.25rem;font-weight:600;">${res.gravy}</p></div>
      </div>
      <div class="metrics-grid-3" style="font-size:0.75rem;">
        <div style="border:1px solid var(--border);border-radius:0.5rem;padding:0.65rem 0.75rem;display:flex;justify-content:space-between;"><span style="color:#475569;">Hydrophobic</span><span class="font-mono tabular-nums" style="font-weight:600;">${res.hydrophobicPct}%</span></div>
        <div style="border:1px solid var(--border);border-radius:0.5rem;padding:0.65rem 0.75rem;display:flex;justify-content:space-between;"><span style="color:#475569;">Charged</span><span class="font-mono tabular-nums" style="font-weight:600;">${res.chargedPct}%</span></div>
        <div style="border:1px solid var(--border);border-radius:0.5rem;padding:0.65rem 0.75rem;display:flex;justify-content:space-between;"><span style="color:#475569;">Aromatic (F/W/Y)</span><span class="font-mono tabular-nums" style="font-weight:600;">${res.aromaticPct}%</span></div>
      </div>
      <div>
        <p style="font-size:0.75rem;font-weight:600;text-transform:uppercase;letter-spacing:0.05em;color:var(--text-muted);">Top Amino Acid Composition</p>
        <div class="aa-grid" style="margin-top:0.65rem;">${bars}</div>
      </div>
    </div>`;
}

function renderFlaskViewer() {
  const tabsEl = document.getElementById('flask-file-tabs');
  const codeEl = document.getElementById('flask-code-content');
  if (!state.flaskFiles.length) {
    codeEl.textContent = 'Loading Flask files...';
    return;
  }
  tabsEl.innerHTML = state.flaskFiles
    .map(
      (f, i) => `<button type="button" role="tab" aria-selected="${i === state.activeFlaskFileIndex}" data-flask-tab="${i}" class="filter-tab font-mono ${i === state.activeFlaskFileIndex ? 'active' : ''}">${esc(f.path)}</button>`
    )
    .join('');
  codeEl.textContent = state.flaskFiles[state.activeFlaskFileIndex]?.content ?? '';
}

function openContributeModal(tab) {
  state.modalOpen = true;
  state.modalTab = tab || 'treatment';
  document.getElementById('contribute-modal').classList.remove('hidden');
  syncModalTabUi();
}

function closeContributeModal() {
  state.modalOpen = false;
  document.getElementById('contribute-modal').classList.add('hidden');
}

function syncModalTabUi() {
  document.querySelectorAll('[data-modal-tab]').forEach((btn) => {
    const active = btn.getAttribute('data-modal-tab') === state.modalTab;
    btn.setAttribute('aria-selected', String(active));
    btn.classList.toggle('btn-primary', active);
    btn.classList.toggle('btn-subtle', !active);
  });
  document.getElementById('fields-treatment').classList.toggle('hidden', state.modalTab !== 'treatment');
  document.getElementById('fields-paper').classList.toggle('hidden', state.modalTab !== 'paper');
  document.getElementById('fields-tool').classList.toggle('hidden', state.modalTab !== 'tool');
  document.getElementById('modal-error-banner').classList.add('hidden');
  document.querySelectorAll('.field-error').forEach((el) => {
    el.textContent = '';
  });
}

async function fetchRegistry() {
  const res = await fetch('/api/registry');
  if (!res.ok) throw new Error('Failed to load registry');
  state.registry = await res.json();
  renderKpisAndConfig();
  renderTreatments();
  renderPapers();
  renderTools();
}

async function fetchGithubStats(repoSlug) {
  try {
    const res = await fetch(`/api/github/stats?repo=${encodeURIComponent(repoSlug)}`);
    if (!res.ok) return;
    state.githubStats = await res.json();
    renderKpisAndConfig();
  } catch {
    // offline fallback
  }
}

async function fetchFlaskBundle() {
  try {
    const res = await fetch('/api/flask-bundle');
    if (!res.ok) return;
    const bundle = await res.json();
    state.flaskFiles = bundle.files || [];
    renderFlaskViewer();
  } catch {
    // ignore
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  document.getElementById('fasta-input').value = SAMPLE_TP53;
  renderProteinMetrics();

  try {
    await fetchRegistry();
    await fetchGithubStats(state.registry.config.githubRepo);
    await fetchFlaskBundle();
  } catch {
    const errBox = document.getElementById('global-load-error');
    errBox.textContent = 'Unable to load registry from Flask backend.';
    errBox.classList.remove('hidden');
  }

  document.getElementById('mobile-menu-toggle').addEventListener('click', () => {
    const drawer = document.getElementById('mobile-drawer');
    const isHidden = drawer.classList.toggle('hidden');
    document.getElementById('mobile-menu-toggle').setAttribute('aria-expanded', String(!isHidden));
  });

  document.querySelectorAll('#mobile-drawer a').forEach((link) => {
    link.addEventListener('click', () => {
      document.getElementById('mobile-drawer').classList.add('hidden');
    });
  });

  document.getElementById('mode-everyone-btn').addEventListener('click', () => {
    state.audienceMode = 'everyone';
    renderTreatments();
    renderPapers();
    renderTools();
  });

  document.getElementById('mode-pro-btn').addEventListener('click', () => {
    state.audienceMode = 'professional';
    renderTreatments();
    renderPapers();
    renderTools();
  });

  document.getElementById('treatment-search').addEventListener('input', (e) => {
    state.treatmentQuery = e.target.value;
    renderTreatments();
  });

  document.querySelectorAll('[data-modality]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.modalityFilter = btn.getAttribute('data-modality');
      document.querySelectorAll('[data-modality]').forEach((b) => b.classList.toggle('active', b === btn));
      renderTreatments();
    });
  });

  document.getElementById('paper-search').addEventListener('input', (e) => {
    state.paperQuery = e.target.value;
    renderPapers();
  });

  document.getElementById('fasta-input').addEventListener('input', renderProteinMetrics);
  document.getElementById('load-tp53-btn').addEventListener('click', () => {
    document.getElementById('fasta-input').value = SAMPLE_TP53;
    renderProteinMetrics();
  });
  document.getElementById('clear-fasta-btn').addEventListener('click', () => {
    document.getElementById('fasta-input').value = '';
    renderProteinMetrics();
  });

  document.getElementById('github-repo-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('github-repo-input').value;
    const msgEl = document.getElementById('repo-save-msg');
    msgEl.textContent = '';
    const res = await fetch('/api/config', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ githubRepo: input }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      msgEl.textContent = err.error || 'Could not update GitHub repository.';
      return;
    }
    await fetchRegistry();
    await fetchGithubStats(state.registry.config.githubRepo);
    msgEl.textContent = 'GitHub repository updated.';
  });

  document.getElementById('flask-file-tabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-flask-tab]');
    if (!btn) return;
    state.activeFlaskFileIndex = Number(btn.getAttribute('data-flask-tab'));
    renderFlaskViewer();
  });

  document.getElementById('copy-flask-btn').addEventListener('click', async () => {
    const active = state.flaskFiles[state.activeFlaskFileIndex];
    if (!active) return;
    try {
      await navigator.clipboard.writeText(active.content);
      const btn = document.getElementById('copy-flask-btn');
      btn.textContent = 'Copied';
      setTimeout(() => {
        btn.textContent = 'Copy File';
      }, 1600);
    } catch {
      // ignore
    }
  });

  document.body.addEventListener('click', async (e) => {
    const openBtn = e.target.closest('[data-open-modal]');
    if (openBtn) {
      openContributeModal(openBtn.getAttribute('data-open-modal'));
      return;
    }
    const delTrt = e.target.closest('[data-delete-treatment]');
    if (delTrt) {
      const id = delTrt.getAttribute('data-delete-treatment');
      const res = await fetch(`/api/treatments/${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (res.ok) await fetchRegistry();
      return;
    }
    const delPap = e.target.closest('[data-delete-paper]');
    if (delPap) {
      const id = delPap.getAttribute('data-delete-paper');
      const res = await fetch(`/api/papers/${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (res.ok) await fetchRegistry();
      return;
    }
    const delTool = e.target.closest('[data-delete-tool]');
    if (delTool) {
      const id = delTool.getAttribute('data-delete-tool');
      const res = await fetch(`/api/tools/${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (res.ok) await fetchRegistry();
    }
  });

  document.querySelectorAll('[data-modal-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.modalTab = btn.getAttribute('data-modal-tab');
      syncModalTabUi();
    });
  });

  document.getElementById('close-modal-btn').addEventListener('click', closeContributeModal);
  document.getElementById('cancel-modal-btn').addEventListener('click', closeContributeModal);

  document.getElementById('contribute-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const banner = document.getElementById('modal-error-banner');
    banner.classList.add('hidden');
    document.querySelectorAll('.field-error').forEach((el) => {
      el.textContent = '';
    });

    const errors = {};
    let endpoint = '/api/treatments';
    let payload = {};

    if (state.modalTab === 'treatment') {
      const name = document.getElementById('trt-name').value.trim();
      const cancer_type = document.getElementById('trt-cancer').value.trim();
      const modality = document.getElementById('trt-modality').value;
      const evidence_stage = document.getElementById('trt-stage').value;
      const effectiveness_headline = document.getElementById('trt-headline').value.trim();
      const plain_summary = document.getElementById('trt-plain').value.trim();
      const clinical_mechanism = document.getElementById('trt-clinical').value.trim();
      const primary_endpoint = document.getElementById('trt-endpoint').value.trim();
      const target_protein = document.getElementById('trt-protein').value.trim();
      const source_doi_or_url = document.getElementById('trt-doi').value.trim();
      const contributor = document.getElementById('trt-contributor').value.trim();

      if (name.length < 2) errors['trt-name'] = 'Enter the treatment or drug name (min 2 characters).';
      if (cancer_type.length < 2) errors['trt-cancer'] = 'Specify the cancer type or indication.';
      if (effectiveness_headline.length < 3) errors['trt-headline'] = 'Provide an effectiveness headline.';
      if (plain_summary.length < 10) errors['trt-plain'] = 'Write a plain-language explanation at least 10 characters long.';
      if (clinical_mechanism.length < 10) errors['trt-clinical'] = 'Write the clinical/molecular mechanism (min 10 characters).';
      if (primary_endpoint.length < 2) errors['trt-endpoint'] = 'Specify the primary clinical endpoint.';
      if (source_doi_or_url.length < 4) errors['trt-doi'] = 'Include a DOI, PubMed ID, or official trial URL.';
      if (contributor.length < 2) errors['trt-contributor'] = 'Provide contributor name or handle.';
      payload = { name, cancer_type, modality, evidence_stage, effectiveness_headline, plain_summary, clinical_mechanism, primary_endpoint, target_protein: target_protein || null, source_doi_or_url, contributor };
    } else if (state.modalTab === 'paper') {
      endpoint = '/api/papers';
      const title = document.getElementById('pap-title').value.trim();
      const authors = document.getElementById('pap-authors').value.trim();
      const journal_year = document.getElementById('pap-journal').value.trim();
      const cancer_focus = document.getElementById('pap-focus').value.trim();
      const plain_takeaway = document.getElementById('pap-plain').value.trim();
      const technical_notes = document.getElementById('pap-tech').value.trim();
      const doi_or_url = document.getElementById('pap-doi').value.trim();
      const contributor = document.getElementById('pap-contributor').value.trim();

      if (title.length < 4) errors['pap-title'] = 'Enter the full paper title (min 4 characters).';
      if (authors.length < 2) errors['pap-authors'] = 'Enter lead authors or consortium.';
      if (journal_year.length < 4) errors['pap-journal'] = 'Enter journal and publication year.';
      if (cancer_focus.length < 2) errors['pap-focus'] = 'Enter the cancer focus or pathway.';
      if (plain_takeaway.length < 10) errors['pap-plain'] = 'Provide a plain-language takeaway (min 10 characters).';
      if (technical_notes.length < 10) errors['pap-tech'] = 'Provide technical study notes (min 10 characters).';
      if (doi_or_url.length < 4) errors['pap-doi'] = 'Provide a valid DOI, PubMed, or arXiv link.';
      if (contributor.length < 2) errors['pap-contributor'] = 'Provide contributor name or ORCID.';
      payload = { title, authors, journal_year, cancer_focus, plain_takeaway, technical_notes, doi_or_url, contributor };
    } else {
      endpoint = '/api/tools';
      const name = document.getElementById('tool-name').value.trim();
      const category = document.getElementById('tool-cat').value;
      const plain_purpose = document.getElementById('tool-plain').value.trim();
      const technical_spec = document.getElementById('tool-spec').value.trim();
      const repo_or_url = document.getElementById('tool-url').value.trim();
      const license = document.getElementById('tool-license').value.trim() || 'MIT';
      const contributor = document.getElementById('tool-contributor').value.trim();

      if (name.length < 2) errors['tool-name'] = 'Enter the AI or protein tool name.';
      if (plain_purpose.length < 8) errors['tool-plain'] = 'Describe what the tool does (min 8 characters).';
      if (technical_spec.length < 8) errors['tool-spec'] = 'Describe model architecture or inputs/outputs (min 8 characters).';
      if (repo_or_url.length < 4) errors['tool-url'] = 'Provide the GitHub repository or documentation URL.';
      if (contributor.length < 2) errors['tool-contributor'] = 'Provide contributor name or handle.';
      payload = { name, category, plain_purpose, technical_spec, repo_or_url, license, contributor };
    }

    if (Object.keys(errors).length > 0) {
      banner.textContent = 'Please complete the highlighted required fields before saving.';
      banner.classList.remove('hidden');
      for (const [fieldId, msg] of Object.entries(errors)) {
        const errEl = document.getElementById(`err-${fieldId}`);
        if (errEl) errEl.textContent = msg;
      }
      return;
    }

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      banner.textContent = body.error || 'Failed to save record.';
      banner.classList.remove('hidden');
      return;
    }
    document.getElementById('contribute-form').reset();
    document.getElementById('tool-license').value = 'MIT';
    closeContributeModal();
    await fetchRegistry();
  });
});
