import assert from 'node:assert/strict';
import test from 'node:test';
import {
  analyzeProteinSequence,
  parseFastaSequence,
  SAMPLE_TP53_FRAGMENT,
} from './proteinAnalysis';

test('parseFastaSequence strips FASTA header and whitespace cleanly', () => {
  const parsed = parseFastaSequence('>P53_TEST\nMVLSPADKTN\nVKAAWGKVGA');
  assert.equal(parsed.header, 'P53_TEST');
  assert.equal(parsed.sequence, 'MVLSPADKTNVKAAWGKVGA');
  assert.deepEqual(parsed.invalidChars, []);
});

test('parseFastaSequence flags invalid amino acid symbols', () => {
  const parsed = parseFastaSequence('MVLX123');
  assert.deepEqual(parsed.invalidChars, ['X', '1', '2', '3']);
});

test('analyzeProteinSequence computes accurate metrics for sample p53 fragment', () => {
  const result = analyzeProteinSequence(SAMPLE_TP53_FRAGMENT);
  assert.equal(result.valid, true);
  assert.equal(result.length, 219);
  assert.ok(result.molecularWeightKda > 22 && result.molecularWeightKda < 26);
  assert.ok(result.breakdown.length > 10);
  assert.ok(result.hydrophobicPercent > 0);
});

test('analyzeProteinSequence rejects empty or too-short sequences', () => {
  const empty = analyzeProteinSequence('   ');
  assert.equal(empty.valid, false);
  assert.ok(empty.error);

  const short = analyzeProteinSequence('MV');
  assert.equal(short.valid, false);
  assert.ok(short.error);
});
