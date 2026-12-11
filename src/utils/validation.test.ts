import assert from 'node:assert/strict';
import test from 'node:test';
import {
  normalizeGithubSlug,
  validatePaperInput,
  validateToolInput,
  validateTreatmentInput,
} from './validation';

test('normalizeGithubSlug accepts owner/repo and full GitHub URLs', () => {
  assert.equal(normalizeGithubSlug('oncocure/oncocure'), 'oncocure/oncocure');
  assert.equal(normalizeGithubSlug('https://github.com/oncocure/oncocure.git'), 'oncocure/oncocure');
  assert.equal(normalizeGithubSlug('https://github.com/rajan/cancer-data/'), 'rajan/cancer-data');
  assert.equal(normalizeGithubSlug('invalid-slug'), null);
});

test('validateTreatmentInput enforces required plain-language and clinical fields', () => {
  const invalid = validateTreatmentInput({ name: 'A' });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.cancer_type);

  const valid = validateTreatmentInput({
    name: 'Example Targeted Therapy',
    cancer_type: 'Non-Small Cell Lung Cancer',
    modality: 'Targeted Small Molecule',
    evidence_stage: 'Phase III Trial',
    effectiveness_headline: 'Improved progression-free survival in EGFR-mutant cohort',
    plain_summary: 'An oral daily tablet engineered to block mutated tumor growth signals.',
    clinical_mechanism: 'Selective third-generation ATP-competitive tyrosine kinase inhibitor.',
    primary_endpoint: 'PFS HR 0.46 (95% CI 0.37-0.57)',
    target_protein: 'EGFR T790M',
    source_doi_or_url: 'https://doi.org/10.1000/example',
    contributor: 'Dr. Test Contributor',
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.data?.target_protein, 'EGFR T790M');
});

test('validatePaperInput and validateToolInput reject empty payloads and accept valid ones', () => {
  const badPaper = validatePaperInput({});
  assert.equal(badPaper.valid, false);

  const goodPaper = validatePaperInput({
    title: 'Sample Oncology Study Record',
    authors: 'Smith et al.',
    journal_year: 'Nature Medicine, 2026',
    cancer_focus: 'Melanoma',
    plain_takeaway: 'Personalized mRNA vaccine reduced recurrence risk after surgery.',
    technical_notes: 'Randomized Phase IIb adjuvant trial evaluating neoantigen mRNA + PD-1.',
    doi_or_url: '10.1000/test-paper',
    contributor: 'OncoCure Maintainer',
  });
  assert.equal(goodPaper.valid, true);

  const badTool = validateToolInput({ name: '' });
  assert.equal(badTool.valid, false);

  const goodTool = validateToolInput({
    name: 'ESMFold Open Inference',
    category: 'Protein Structure & Folding',
    plain_purpose: 'Predicts 3D protein structure directly from a single amino acid sequence.',
    technical_spec: 'ESM-2 language model paired with equivariant folding trunk.',
    repo_or_url: 'https://github.com/facebookresearch/esm',
    license: 'MIT',
    contributor: 'BioAI Researcher',
  });
  assert.equal(goodTool.valid, true);
});
