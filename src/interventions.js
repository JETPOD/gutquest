// Définitions des interventions visibles côté UI (GDD §2)
import { applyProbiotic, startAtb, applyFmt } from './model.js';

export const ATB_LIST = [
  { id: 'amox', label: 'Amoxicilline', desc: 'Spectre modéré (Gram+ et certains Gram−)', risk: 'modéré' },
  { id: 'amoxclav', label: 'Amoxicilline–clavulanate', desc: 'Large spectre', risk: 'élevé (C. difficile)' },
  { id: 'cipro', label: 'Ciprofloxacine', desc: 'Large spectre, Gram−', risk: 'élevé' },
  { id: 'clindamycine', label: 'Clindamycine', desc: 'Anaérobies', risk: 'très élevé (C. difficile)' },
  { id: 'vancomycine', label: 'Vancomycine PO', desc: 'Gram+ luminal', risk: 'élevé (ERV)' },
  { id: 'metronidazole', label: 'Métronidazole', desc: 'Anaérobies', risk: 'modéré' },
  { id: 'fidaxomicine', label: 'Fidaxomicine', desc: 'Spectre étroit C. difficile', risk: 'faible' },
];

export const PROBIOTICS = [
  { id: 'lacto', label: 'Probiotique Lactobacillus', desc: 'Boost transitoire (2 semaines)', method: (s) => applyProbiotic(s, 'lacto') },
  { id: 'bifido', label: 'Probiotique Bifidobacterium', desc: 'Boost transitoire (2 semaines)', method: (s) => applyProbiotic(s, 'bifido') },
  { id: 'sboulardii', label: 'Saccharomyces boulardii', desc: 'Protection anti C. difficile pendant ATB', method: (s) => applyProbiotic(s, 'sboulardii') },
  { id: 'inuline', label: 'Inuline (prébiotique)', desc: 'Nourrit Bifidobacterium et F. prausnitzii', method: (s) => applyProbiotic(s, 'inuline') },
  { id: 'gos', label: 'GOS (prébiotique)', desc: 'Galacto-oligosaccharides', method: (s) => applyProbiotic(s, 'gos') },
  { id: 'butyrate', label: 'Butyrate exogène', desc: 'Postbiotique — restaure la barrière à court terme', method: (s) => applyProbiotic(s, 'butyrate') },
];

export function startAntibiotic(state, molecule, duree) {
  startAtb(state, molecule, duree);
}

export function fmt(state) {
  return applyFmt(state);
}
