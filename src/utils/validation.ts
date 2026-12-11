import type {
  EvidenceStage,
  PaperRecord,
  ToolCategory,
  ToolRecord,
  TreatmentModality,
  TreatmentRecord,
} from '../types/oncocure';

export const TREATMENT_MODALITIES: TreatmentModality[] = [
  'Immunotherapy & CAR-T',
  'Targeted Small Molecule',
  'mRNA & Cancer Vaccine',
  'Protein & Gene Editing',
  'Radiation & Combination',
];

export const EVIDENCE_STAGES: EvidenceStage[] = [
  'FDA / EMA Approved',
  'Phase III Trial',
  'Phase II Trial',
  'Phase I / Preclinical',
];

export const TOOL_CATEGORIES: ToolCategory[] = [
  'Protein Structure & Folding',
  'De Novo Protein Design',
  'Molecular Docking & Drug AI',
  'Clinical Literature & Trials AI',
  'Genomics & Variant Interpretation',
];

export interface ValidationResult<T> {
  valid: boolean;
  errors: Record<string, string>;
  data?: T;
}

export type TreatmentInput = Omit<TreatmentRecord, 'id' | 'created_at'>;
export type PaperInput = Omit<PaperRecord, 'id' | 'created_at'>;
export type ToolInput = Omit<ToolRecord, 'id' | 'created_at'>;

export function validateTreatmentInput(
  raw: Partial<TreatmentInput>
): ValidationResult<TreatmentInput> {
  const errors: Record<string, string> = {};
  const name = (raw.name ?? '').trim();
  const cancer_type = (raw.cancer_type ?? '').trim();
  const effectiveness_headline = (raw.effectiveness_headline ?? '').trim();
  const plain_summary = (raw.plain_summary ?? '').trim();
  const clinical_mechanism = (raw.clinical_mechanism ?? '').trim();
  const primary_endpoint = (raw.primary_endpoint ?? '').trim();
  const source_doi_or_url = (raw.source_doi_or_url ?? '').trim();
  const contributor = (raw.contributor ?? '').trim();
  const target_protein = (raw.target_protein ?? '').trim();

  if (name.length < 2) errors.name = 'Enter the treatment or drug name (min 2 characters).';
  if (cancer_type.length < 2) errors.cancer_type = 'Specify the cancer type or indication.';
  if (!raw.modality || !TREATMENT_MODALITIES.includes(raw.modality)) {
    errors.modality = 'Select a valid treatment modality.';
  }
  if (!raw.evidence_stage || !EVIDENCE_STAGES.includes(raw.evidence_stage)) {
    errors.evidence_stage = 'Select an evidence stage.';
  }
  if (effectiveness_headline.length < 3) {
    errors.effectiveness_headline = 'Provide an effectiveness headline (e.g. trial response or survival outcome).';
  }
  if (plain_summary.length < 10) {
    errors.plain_summary = 'Write a plain-language explanation at least 10 characters long.';
  }
  if (clinical_mechanism.length < 10) {
    errors.clinical_mechanism = 'Write the clinical/molecular mechanism (min 10 characters).';
  }
  if (primary_endpoint.length < 2) {
    errors.primary_endpoint = 'Specify the primary clinical endpoint or readout.';
  }
  if (source_doi_or_url.length < 4) {
    errors.source_doi_or_url = 'Include a DOI, PubMed ID, or official trial URL.';
  }
  if (contributor.length < 2) {
    errors.contributor = 'Provide contributor name, handle, or affiliation.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    data: {
      name,
      cancer_type,
      modality: raw.modality as TreatmentModality,
      evidence_stage: raw.evidence_stage as EvidenceStage,
      effectiveness_headline,
      plain_summary,
      clinical_mechanism,
      primary_endpoint,
      target_protein: target_protein || undefined,
      source_doi_or_url,
      contributor,
    },
  };
}

export function validatePaperInput(raw: Partial<PaperInput>): ValidationResult<PaperInput> {
  const errors: Record<string, string> = {};
  const title = (raw.title ?? '').trim();
  const authors = (raw.authors ?? '').trim();
  const journal_year = (raw.journal_year ?? '').trim();
  const cancer_focus = (raw.cancer_focus ?? '').trim();
  const plain_takeaway = (raw.plain_takeaway ?? '').trim();
  const technical_notes = (raw.technical_notes ?? '').trim();
  const doi_or_url = (raw.doi_or_url ?? '').trim();
  const contributor = (raw.contributor ?? '').trim();

  if (title.length < 4) errors.title = 'Enter the full paper title (min 4 characters).';
  if (authors.length < 2) errors.authors = 'Enter lead authors or consortium.';
  if (journal_year.length < 4) errors.journal_year = 'Enter journal and publication year.';
  if (cancer_focus.length < 2) errors.cancer_focus = 'Enter the cancer focus or biological pathway.';
  if (plain_takeaway.length < 10) {
    errors.plain_takeaway = 'Provide a plain-language takeaway for non-specialists (min 10 characters).';
  }
  if (technical_notes.length < 10) {
    errors.technical_notes = 'Provide technical study notes or methodology (min 10 characters).';
  }
  if (doi_or_url.length < 4) errors.doi_or_url = 'Provide a valid DOI, PubMed, or arXiv link.';
  if (contributor.length < 2) errors.contributor = 'Provide your contributor name or ORCID.';

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    data: {
      title,
      authors,
      journal_year,
      cancer_focus,
      plain_takeaway,
      technical_notes,
      doi_or_url,
      contributor,
    },
  };
}

export function validateToolInput(raw: Partial<ToolInput>): ValidationResult<ToolInput> {
  const errors: Record<string, string> = {};
  const name = (raw.name ?? '').trim();
  const plain_purpose = (raw.plain_purpose ?? '').trim();
  const technical_spec = (raw.technical_spec ?? '').trim();
  const repo_or_url = (raw.repo_or_url ?? '').trim();
  const license = (raw.license ?? '').trim() || 'MIT';
  const contributor = (raw.contributor ?? '').trim();

  if (name.length < 2) errors.name = 'Enter the AI or protein tool name.';
  if (!raw.category || !TOOL_CATEGORIES.includes(raw.category)) {
    errors.category = 'Select a valid tool category.';
  }
  if (plain_purpose.length < 8) {
    errors.plain_purpose = 'Describe what the tool does in plain language (min 8 characters).';
  }
  if (technical_spec.length < 8) {
    errors.technical_spec = 'Describe model architecture, inputs, or outputs (min 8 characters).';
  }
  if (repo_or_url.length < 4) errors.repo_or_url = 'Provide the GitHub repository or documentation URL.';
  if (contributor.length < 2) errors.contributor = 'Provide contributor name or handle.';

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    data: {
      name,
      category: raw.category as ToolCategory,
      plain_purpose,
      technical_spec,
      repo_or_url,
      license,
      contributor,
    },
  };
}

export function normalizeGithubSlug(input: string): string | null {
  const cleaned = input
    .trim()
    .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
    .replace(/\.git$/i, '')
    .replace(/^\/+|\/+$/g, '');
  const parts = cleaned.split('/').filter(Boolean);
  if (parts.length !== 2) return null;
  if (!/^[A-Za-z0-9_.-]+$/.test(parts[0]) || !/^[A-Za-z0-9_.-]+$/.test(parts[1])) {
    return null;
  }
  return `${parts[0]}/${parts[1]}`;
}
