export type AudienceMode = 'everyone' | 'professional';

export type TreatmentModality =
  | 'Immunotherapy & CAR-T'
  | 'Targeted Small Molecule'
  | 'mRNA & Cancer Vaccine'
  | 'Protein & Gene Editing'
  | 'Radiation & Combination';

export type EvidenceStage =
  | 'FDA / EMA Approved'
  | 'Phase III Trial'
  | 'Phase II Trial'
  | 'Phase I / Preclinical';

export interface TreatmentRecord {
  id: string;
  name: string;
  cancer_type: string;
  modality: TreatmentModality;
  evidence_stage: EvidenceStage;
  effectiveness_headline: string;
  plain_summary: string;
  clinical_mechanism: string;
  primary_endpoint: string;
  target_protein?: string;
  source_doi_or_url: string;
  contributor: string;
  created_at: string;
}

export interface PaperRecord {
  id: string;
  title: string;
  authors: string;
  journal_year: string;
  cancer_focus: string;
  plain_takeaway: string;
  technical_notes: string;
  doi_or_url: string;
  contributor: string;
  created_at: string;
}

export type ToolCategory =
  | 'Protein Structure & Folding'
  | 'De Novo Protein Design'
  | 'Molecular Docking & Drug AI'
  | 'Clinical Literature & Trials AI'
  | 'Genomics & Variant Interpretation';

export interface ToolRecord {
  id: string;
  name: string;
  category: ToolCategory;
  plain_purpose: string;
  technical_spec: string;
  repo_or_url: string;
  license: string;
  contributor: string;
  created_at: string;
}

export interface SiteConfig {
  githubRepo: string;
  contactEmail: string;
  license: string;
  motto: string;
}

export interface RegistryPayload {
  treatments: TreatmentRecord[];
  papers: PaperRecord[];
  tools: ToolRecord[];
  config: SiteConfig;
}

export interface GithubRepoStats {
  connected: boolean;
  repo: string;
  stars: number | null;
  forks: number | null;
  openIssues: number | null;
  htmlUrl: string;
  description: string | null;
  message?: string;
}

export interface FlaskFileEntry {
  path: string;
  language: string;
  content: string;
}
