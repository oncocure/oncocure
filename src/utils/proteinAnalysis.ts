export interface AminoAcidStat {
  code: string;
  name: string;
  count: number;
  percentage: number;
  classLabel: 'Hydrophobic' | 'Polar' | 'Positively Charged' | 'Negatively Charged' | 'Special';
}

export interface ProteinAnalysisResult {
  valid: boolean;
  error?: string;
  header: string;
  sequence: string;
  length: number;
  molecularWeightDa: number;
  molecularWeightKda: number;
  netChargePh74: number;
  gravyScore: number;
  hydrophobicPercent: number;
  chargedPercent: number;
  aromaticPercent: number;
  breakdown: AminoAcidStat[];
}

interface ResidueMeta {
  name: string;
  mass: number; // monoisotopic residue mass + water accounted separately
  hydropathy: number; // Kyte-Doolittle
  chargePh74: number;
  classLabel: AminoAcidStat['classLabel'];
}

const AMINO_ACIDS: Record<string, ResidueMeta> = {
  A: { name: 'Alanine', mass: 71.03711, hydropathy: 1.8, chargePh74: 0, classLabel: 'Hydrophobic' },
  R: { name: 'Arginine', mass: 156.10111, hydropathy: -4.5, chargePh74: 1, classLabel: 'Positively Charged' },
  N: { name: 'Asparagine', mass: 114.04293, hydropathy: -3.5, chargePh74: 0, classLabel: 'Polar' },
  D: { name: 'Aspartate', mass: 115.02694, hydropathy: -3.5, chargePh74: -1, classLabel: 'Negatively Charged' },
  C: { name: 'Cysteine', mass: 103.00919, hydropathy: 2.5, chargePh74: 0, classLabel: 'Special' },
  Q: { name: 'Glutamine', mass: 128.05858, hydropathy: -3.5, chargePh74: 0, classLabel: 'Polar' },
  E: { name: 'Glutamate', mass: 129.04259, hydropathy: -3.5, chargePh74: -1, classLabel: 'Negatively Charged' },
  G: { name: 'Glycine', mass: 57.02146, hydropathy: -0.4, chargePh74: 0, classLabel: 'Special' },
  H: { name: 'Histidine', mass: 137.05891, hydropathy: -3.2, chargePh74: 0.1, classLabel: 'Positively Charged' },
  I: { name: 'Isoleucine', mass: 113.08406, hydropathy: 4.5, chargePh74: 0, classLabel: 'Hydrophobic' },
  L: { name: 'Leucine', mass: 113.08406, hydropathy: 3.8, chargePh74: 0, classLabel: 'Hydrophobic' },
  K: { name: 'Lysine', mass: 128.09496, hydropathy: -3.9, chargePh74: 1, classLabel: 'Positively Charged' },
  M: { name: 'Methionine', mass: 131.04049, hydropathy: 1.9, chargePh74: 0, classLabel: 'Hydrophobic' },
  F: { name: 'Phenylalanine', mass: 147.06841, hydropathy: 2.8, chargePh74: 0, classLabel: 'Hydrophobic' },
  P: { name: 'Proline', mass: 97.05276, hydropathy: -1.6, chargePh74: 0, classLabel: 'Special' },
  S: { name: 'Serine', mass: 87.03203, hydropathy: -0.8, chargePh74: 0, classLabel: 'Polar' },
  T: { name: 'Threonine', mass: 101.04768, hydropathy: -0.7, chargePh74: 0, classLabel: 'Polar' },
  W: { name: 'Tryptophan', mass: 186.07931, hydropathy: -0.9, chargePh74: 0, classLabel: 'Hydrophobic' },
  Y: { name: 'Tyrosine', mass: 163.06333, hydropathy: -1.3, chargePh74: 0, classLabel: 'Polar' },
  V: { name: 'Valine', mass: 99.06841, hydropathy: 4.2, chargePh74: 0, classLabel: 'Hydrophobic' },
};

const WATER_MASS_DA = 18.01056;
const AROMATIC_CODES = new Set(['F', 'W', 'Y']);

export const SAMPLE_TP53_FRAGMENT = `>TP53_DNA_BINDING_CORE | Human Tumor Suppressor p53 (Residues 94-312)
SSSVPSQKTYQGSYGFRLGFLHSGTAKSVTCTYSPALNKMFCQLAKTCPVQLWVDSTPPPGTRVRAMAIYKQSQHMTEVVRRCPHHERCSDSDGLAPPQHLIRVEGNLRVEYLDDRNTFRHSVVVPYEPPEVGSDCTTIHYNYMCNSSCMGGMNRRPILTIITLEDSSGNLLGRNSFEVRVCACPGRDRRTEEENLRKKGEPHHELPPGSTKRALPNNT`;

export function parseFastaSequence(rawInput: string): { header: string; sequence: string; invalidChars: string[] } {
  const lines = rawInput
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  let header = 'Custom Amino Acid Sequence';
  const seqParts: string[] = [];

  for (const line of lines) {
    if (line.startsWith('>')) {
      header = line.slice(1).trim() || header;
    } else {
      seqParts.push(line.replace(/\s+/g, '').toUpperCase());
    }
  }

  const joined = seqParts.join('');
  const invalidSet = new Set<string>();
  const validChars: string[] = [];

  for (const ch of joined) {
    if (AMINO_ACIDS[ch]) {
      validChars.push(ch);
    } else {
      invalidSet.add(ch);
    }
  }

  return {
    header,
    sequence: validChars.join(''),
    invalidChars: Array.from(invalidSet),
  };
}

export function analyzeProteinSequence(rawInput: string): ProteinAnalysisResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      valid: false,
      error: 'Paste an amino acid sequence or FASTA block to analyze.',
      header: '',
      sequence: '',
      length: 0,
      molecularWeightDa: 0,
      molecularWeightKda: 0,
      netChargePh74: 0,
      gravyScore: 0,
      hydrophobicPercent: 0,
      chargedPercent: 0,
      aromaticPercent: 0,
      breakdown: [],
    };
  }

  const { header, sequence, invalidChars } = parseFastaSequence(trimmed);
  if (invalidChars.length > 0) {
    return {
      valid: false,
      error: `Unsupported residue symbol(s): ${invalidChars.join(', ')}. Use standard 20 single-letter IUPAC amino acid codes.`,
      header,
      sequence,
      length: 0,
      molecularWeightDa: 0,
      molecularWeightKda: 0,
      netChargePh74: 0,
      gravyScore: 0,
      hydrophobicPercent: 0,
      chargedPercent: 0,
      aromaticPercent: 0,
      breakdown: [],
    };
  }

  if (sequence.length < 3) {
    return {
      valid: false,
      error: 'Enter at least 3 amino acid residues to compute biophysical metrics.',
      header,
      sequence,
      length: sequence.length,
      molecularWeightDa: 0,
      molecularWeightKda: 0,
      netChargePh74: 0,
      gravyScore: 0,
      hydrophobicPercent: 0,
      chargedPercent: 0,
      aromaticPercent: 0,
      breakdown: [],
    };
  }

  const counts: Record<string, number> = {};
  let totalMass = WATER_MASS_DA;
  let totalHydropathy = 0;
  let totalCharge = 0;
  let hydrophobicCount = 0;
  let chargedCount = 0;
  let aromaticCount = 0;

  for (const ch of sequence) {
    const meta = AMINO_ACIDS[ch];
    counts[ch] = (counts[ch] ?? 0) + 1;
    totalMass += meta.mass;
    totalHydropathy += meta.hydropathy;
    totalCharge += meta.chargePh74;

    if (meta.classLabel === 'Hydrophobic') hydrophobicCount += 1;
    if (meta.classLabel === 'Positively Charged' || meta.classLabel === 'Negatively Charged') {
      chargedCount += 1;
    }
    if (AROMATIC_CODES.has(ch)) aromaticCount += 1;
  }

  const length = sequence.length;
  const breakdown: AminoAcidStat[] = Object.entries(counts)
    .map(([code, count]) => ({
      code,
      name: AMINO_ACIDS[code].name,
      count,
      percentage: Number(((count / length) * 100).toFixed(1)),
      classLabel: AMINO_ACIDS[code].classLabel,
    }))
    .sort((a, b) => b.count - a.count || a.code.localeCompare(b.code));

  return {
    valid: true,
    header,
    sequence,
    length,
    molecularWeightDa: Number(totalMass.toFixed(2)),
    molecularWeightKda: Number((totalMass / 1000).toFixed(3)),
    netChargePh74: Number(totalCharge.toFixed(1)),
    gravyScore: Number((totalHydropathy / length).toFixed(3)),
    hydrophobicPercent: Number(((hydrophobicCount / length) * 100).toFixed(1)),
    chargedPercent: Number(((chargedCount / length) * 100).toFixed(1)),
    aromaticPercent: Number(((aromaticCount / length) * 100).toFixed(1)),
    breakdown,
  };
}
