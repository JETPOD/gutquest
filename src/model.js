// Modèle écologique GutQuest — formule GDD §1.3
import { SPECIES } from './data/species.js';

export const K_MAX = 100; // capacité de charge globale (somme des populations)

// État de l'environnement : pools de substrats, état de la barrière, lifestyle...
export function makeInitialState() {
  const pops = {};
  for (const s of SPECIES) pops[s.id] = s.initial;
  return {
    day: 0,
    pops,
    // Pools de substrats (0..2 ; 1 = baseline)
    substrats: {
      fibres: 0.6,           // fibres fermentescibles
      amidon_resistant: 0.4,
      mucine: 1.0,
      polyphenols: 0.3,
      fos: 0.2,
      gos: 0.2,
      hmo: 0,
      sucres_simples: 0.8,
      proteines: 0.8,
      lactate_input: 0.1,
      taurine_bile: 0.3,      // taurocholate biliaire — ↑ par graisses anim. (carné, UPF)
      niches_libres: 0,       // augmente après ATB
      inflammation: 0.1,
    },
    diet: {
      fibres: 30,
      polyphenols: 20,
      fermentes: 10,
      upf: 40,
      carne: 40,
      jeune: false,
      inuline: false,
      amidon: false,
    },
    lifestyle: {
      stress: 30,
      sommeil: 7,
      exercice: 30,
      voyage: false,
      alcool: false,
      tabac: false,
    },
    atb: null, // { molecule, duree, daysLeft, severity, spectrum }
    interventions: {
      probio_lacto: 0,
      probio_bifido: 0,
      sboulardii: 0,
      inuline: 0,
      gos: 0,
      butyrate_exo: 0,
      fmt_cooldown: 0,
      fmt_active: 0,
    },
    barriere: 0.7,
    history: [],
  };
}

// ------- helpers indicateurs -------

export function totalPop(state) {
  let t = 0;
  for (const id in state.pops) t += state.pops[id];
  return t;
}

export function shannon(state) {
  const t = totalPop(state);
  if (t <= 0) return 0;
  let h = 0;
  for (const id in state.pops) {
    const p = state.pops[id] / t;
    if (p > 0) h -= p * Math.log(p);
  }
  return h;
}

export function richness(state, seuil = 1.0) {
  let r = 0;
  for (const id in state.pops) if (state.pops[id] >= seuil) r++;
  return r;
}

export function ratioFB(state) {
  let firm = 0, bact = 0;
  for (const s of SPECIES) {
    if (s.phylum === 'Firmicutes') firm += state.pops[s.id];
    else if (s.phylum === 'Bacteroidetes') bact += state.pops[s.id];
  }
  if (bact < 0.01) return firm > 0 ? 10 : 1;
  return firm / bact;
}

export function pathobionteShare(state) {
  const t = totalPop(state);
  if (t <= 0) return 0;
  let p = 0;
  for (const s of SPECIES) {
    if (s.role === 'pathobionte') p += state.pops[s.id];
  }
  return p / t;
}

export function butyrateProd(state) {
  let b = 0;
  for (const s of SPECIES) {
    if (s.butyrate_factor) b += state.pops[s.id] * s.butyrate_factor;
  }
  b += state.interventions.butyrate_exo * 0.5;
  return b;
}

// Score Santé 0..100 (GDD §1.4)
export function healthScore(state) {
  const H = shannon(state);
  const div = Math.min(1, H / 3.2);
  const but = Math.min(1, butyrateProd(state) / 25);
  const bar = state.barriere;
  const pat = pathobionteShare(state);
  const ric = Math.min(1, richness(state) / 11);
  const fb = ratioFB(state);
  // pénalité si FB trop haut ou trop bas (idéal ~ 1.5)
  const fbBal = Math.max(0, 1 - Math.abs(Math.log(fb / 1.5)) / 1.5);
  return Math.round(
    100 * (0.25 * div + 0.20 * but + 0.20 * bar + 0.15 * (1 - Math.min(1, pat * 3))
      + 0.10 * ric + 0.10 * fbBal)
  );
}

// ------- mise à jour des substrats depuis l'alimentation et le mode de vie -------
function updateSubstrates(state) {
  const d = state.diet;
  // mapping linéaire des sliders 0..100 -> pools 0..2
  state.substrats.fibres = (d.fibres / 100) * 1.6 + (d.amidon ? 0.4 : 0);
  state.substrats.amidon_resistant = (d.amidon ? 1.0 : 0) + (d.fibres / 100) * 0.4;
  state.substrats.polyphenols = (d.polyphenols / 100) * 1.5;
  state.substrats.fos = (d.inuline ? 1.2 : 0) + state.interventions.inuline * 0.6;
  state.substrats.gos = state.interventions.gos * 0.8;
  state.substrats.sucres_simples = 0.3 + (d.upf / 100) * 1.3;
  state.substrats.proteines = 0.4 + (d.carne / 100) * 1.2;
  // lactate : fermentés + exercice (lactate musculaire diffusé — Scheiman 2019)
  state.substrats.lactate_input = (d.fermentes / 100) * 1.2
    + (state.lifestyle.exercice / 100) * 0.6;
  // taurine_bile : conjugée aux acides biliaires, libérée par graisses anim.
  state.substrats.taurine_bile = 0.1 + (d.carne / 100) * 1.4 + (d.upf / 100) * 0.5;
  // mucine : produite par l'épithélium, dégradée par UPF et stress
  state.substrats.mucine = Math.max(0.2, 1.0 - (d.upf / 100) * 0.4 - (state.lifestyle.stress / 100) * 0.3);
  // jeûne intermittent — pic de mucine accessible aux brouteurs
  if (d.jeune) state.substrats.mucine += 0.3;
  // inflammation pousse par UPF, alcool, pathobiontes
  const pat = pathobionteShare(state);
  state.substrats.inflammation = Math.min(2,
    0.05 + (d.upf / 100) * 0.3 + (state.lifestyle.alcool ? 0.2 : 0) + pat * 1.5
  );
  // niches libres décroissent doucement quand pas d'ATB
  if (!state.atb || state.atb.daysLeft <= 0) {
    state.substrats.niches_libres = Math.max(0, state.substrats.niches_libres - 0.05);
  }
}

// ------- substrate_availability par espèce -------
function substrateAvailability(species, state) {
  if (!species.substrats || species.substrats.length === 0) return 1.0;
  let sum = 0;
  for (const sub of species.substrats) {
    sum += state.substrats[sub] ?? 0;
  }
  const v = sum / species.substrats.length;
  return Math.min(2, Math.max(0.05, v));
}

// ------- intervention_modifier par espèce -------
function interventionModifier(species, state) {
  let m = 1.0;
  const I = state.interventions;
  // bonus spécifique aux producteurs de butyrate sur fibres riches (saturation)
  if (species.butyrate_factor && state.substrats.fibres > 1.0) {
    m *= 1 + Math.min(0.4, (state.substrats.fibres - 1.0) * 0.35);
  }
  if (species.id === 'roseburia' && state.substrats.amidon_resistant > 0.5) {
    m *= 1 + Math.min(0.3, state.substrats.amidon_resistant * 0.25);
  }
  if (species.id === 'bifidobacterium' && (state.substrats.fos > 0.5 || state.substrats.gos > 0.5)) {
    m *= 1 + (state.substrats.fos + state.substrats.gos) * 0.3;
  }
  if (species.id === 'akkermansia' && state.substrats.polyphenols > 0.5) {
    m *= 1 + state.substrats.polyphenols * 0.3;
  }
  // Bactéroides : freiner si Prevotella ou butyrate producteurs sont nombreux
  if (species.id === 'bacteroides' && state.diet.fibres > 60) {
    m *= 0.8;
  }
  // probiotiques : boost transitoire
  if (species.id === 'lactobacillus') m *= 1 + I.probio_lacto * 0.8;
  if (species.id === 'bifidobacterium') m *= 1 + I.probio_bifido * 0.7;
  // S. boulardii : protection vs C. difficile et Enterobacteriaceae
  if (species.role === 'pathobionte' && I.sboulardii > 0.1) m *= 0.6;
  // FMT actif : reset diversité — boost majeur bénéfiques, écrasement pathobiontes
  if (I.fmt_active > 0) {
    if (species.role === 'pathobionte') m *= 0.15;
    if (species.role === 'benefique') m *= 1.6;
    if (species.role === 'commensal') m *= 1.3;
  }
  // ATB actif
  if (state.atb && state.atb.daysLeft > 0) {
    m *= atbEffectOnSpecies(state.atb, species);
  }
  // lifestyle
  const L = state.lifestyle;
  if (species.id === 'lactobacillus' && L.stress > 50) m *= 0.85;
  if (species.id === 'akkermansia' && L.exercice > 50) m *= 1.25;
  // Veillonella : doublement favorisée par l'exercice (lactate cross-feeding)
  if (species.id === 'veillonella' && L.exercice > 50) m *= 1.3;
  // Bilophila : taurine biliaire élevée (régime carné/gras) booste, fibres réduisent
  if (species.id === 'bilophila') {
    if (state.diet.carne > 60) m *= 1.4;
    if (state.diet.fibres > 60) m *= 0.75;
  }
  if (L.sommeil < 6) m *= 0.95;
  if (L.alcool && species.phylum === 'Proteobacteria') m *= 1.25;
  if (L.tabac) m *= 0.97;
  if (L.voyage && species.id === 'ecoli') m *= 1.4;
  if (L.voyage && species.id === 'klebsiella') m *= 1.3;
  // entérotype : régime carné/upf défavorise Prevotella
  if (species.id === 'prevotella') {
    m *= 1 + (state.diet.fibres / 100) * 0.4;
    m *= 1 - (state.diet.carne / 100) * 0.35;
  }
  if (species.id === 'bacteroides' && state.diet.carne > 50) m *= 1.1;
  // UPF → ↓ diversité ↑ Enterobacteriaceae
  if (species.id === 'klebsiella') m *= 1 + (state.diet.upf / 100) * 0.5;
  if (species.id === 'ecoli') m *= 1 + (state.diet.upf / 100) * 0.25;
  // pathobiontes : explosent si Shannon bas OU butyrate bas OU niches libres
  if (species.role === 'pathobionte') {
    const H = shannon(state);
    const B = butyrateProd(state);
    if (H < 2.2) m *= 1.5;
    if (B < 8) m *= 1.4;
    if (state.substrats.niches_libres > 0.3) m *= 1 + state.substrats.niches_libres * 1.5;
  }
  return m;
}

function atbEffectOnSpecies(atb, species) {
  // matrice de sensibilité (multiplicateur de croissance ; <1 = chute)
  // pathobiontes résistants partiellement
  const sens = {
    amox: { Firmicutes: 0.3, Bacteroidetes: 0.5, Actinobacteria: 0.3, Verrucomicrobia: 0.6, Proteobacteria: 0.5, CDifficile: 0.6 },
    amoxclav: { Firmicutes: 0.2, Bacteroidetes: 0.25, Actinobacteria: 0.2, Verrucomicrobia: 0.35, Proteobacteria: 0.3, CDifficile: 0.45 },
    cipro: { Firmicutes: 0.4, Bacteroidetes: 0.35, Actinobacteria: 0.4, Verrucomicrobia: 0.4, Proteobacteria: 0.15, CDifficile: 0.5 },
    clindamycine: { Firmicutes: 0.15, Bacteroidetes: 0.2, Actinobacteria: 0.3, Verrucomicrobia: 0.4, Proteobacteria: 0.55, CDifficile: 0.7 },
    vancomycine: { Firmicutes: 0.2, Bacteroidetes: 0.7, Actinobacteria: 0.3, Verrucomicrobia: 0.6, Proteobacteria: 0.8, CDifficile: 0.05 },
    metronidazole: { Firmicutes: 0.45, Bacteroidetes: 0.3, Actinobacteria: 0.5, Verrucomicrobia: 0.5, Proteobacteria: 0.7, CDifficile: 0.25 },
    fidaxomicine: { Firmicutes: 0.7, Bacteroidetes: 0.85, Actinobacteria: 0.8, Verrucomicrobia: 0.85, Proteobacteria: 0.8, CDifficile: 0.05 },
  };
  const table = sens[atb.molecule] || sens.amox;
  let v = table[species.phylum] ?? 0.5;
  // E. coli, Enterococcus, Klebsiella : résistance opportuniste
  if (species.id === 'enterococcus' && (atb.molecule === 'amox' || atb.molecule === 'amoxclav')) v = Math.min(1, v + 0.5);
  if (species.id === 'klebsiella' && atb.molecule !== 'cipro') v = Math.min(1.1, v + 0.3);
  return v;
}

// ------- compétition de niche -------
function competitionFor(species, state) {
  // somme des pops dans la même niche pondérée par niche_fit
  let c = 0;
  for (const s of SPECIES) {
    if (s.id === species.id) continue;
    if (s.niche === species.niche) c += state.pops[s.id] * (s.niche_fit[species.niche] || 0);
  }
  // pathobiontes ne développent que peu de compétition (ils sont rares)
  if (species.role === 'pathobionte') return Math.min(0.95, c / 70);
  return Math.min(0.85, c / 80);
}

// ------- tick : 1 jour -------
export function stepDay(state) {
  // Décrémenter ATB
  if (state.atb && state.atb.daysLeft > 0) {
    state.atb.daysLeft -= 1;
    state.substrats.niches_libres = Math.min(2, state.substrats.niches_libres + 0.2);
    if (state.atb.daysLeft === 0) {
      // ATB se termine — niches encore libres, décroissent ensuite
    }
  }

  // Decay interventions transitoires
  for (const k of Object.keys(state.interventions)) {
    if (k === 'fmt_cooldown') {
      if (state.interventions[k] > 0) state.interventions[k] -= 1;
    } else if (k === 'fmt_active') {
      if (state.interventions[k] > 0) state.interventions[k] -= 1;
    } else {
      state.interventions[k] *= 0.85;
      if (state.interventions[k] < 0.02) state.interventions[k] = 0;
    }
  }

  updateSubstrates(state);

  // facteur stress global
  const L = state.lifestyle;
  let stressMod = 1.0 - (L.stress / 100) * 0.3;
  if (L.sommeil < 6) stressMod *= 0.95;
  if (L.exercice > 50) stressMod *= 1.05;

  const newPops = { ...state.pops };
  const dt = 1.0;
  // Capacité individuelle par espèce : limite la monoculture (logistique)
  // Plafond plus bas pour bénéfiques/commensaux que pour bactéroides généralistes
  const speciesCap = (sp) => {
    if (sp.id === 'bacteroides') return 22; // entérotype Bacteroides
    if (sp.id === 'prevotella') return 20;
    if (sp.role === 'pathobionte') return 35; // peuvent exploser si dysbiose
    return 18; // bénéfiques et autres
  };

  for (const sp of SPECIES) {
    const pop = state.pops[sp.id];
    const sub = substrateAvailability(sp, state);
    const niche = sp.niche_fit[sp.niche]; // = 1
    const comp = competitionFor(sp, state);
    const im = interventionModifier(sp, state);
    // densité-dépendance logistique : freine la croissance quand pop approche le cap individuel
    const cap = speciesCap(sp);
    const densityBrake = Math.max(0, 1 - pop / cap);
    const growth = sp.base_growth * sub * niche * (1 - comp) * im * stressMod * densityBrake;
    let next = pop * (1 + growth * dt) - sp.death * pop * dt;
    // pathobiontes : germe minimum si tout est mort
    if (sp.role === 'pathobionte' && next < 0.05) next = 0.05;
    next = Math.max(0.005, next);
    newPops[sp.id] = next;
  }

  // capacité de charge globale
  let tot = 0;
  for (const id in newPops) tot += newPops[id];
  if (tot > K_MAX) {
    const k = K_MAX / tot;
    for (const id in newPops) newPops[id] *= k;
  }
  state.pops = newPops;

  // mise à jour barrière
  const akk = state.pops.akkermansia;
  const bif = state.pops.bifidobacterium;
  // H₂S de Bilophila dégrade la barrière proportionnellement
  const bilo = state.pops.bilophila || 0;
  const but = butyrateProd(state);
  let bar = 0.2 + Math.min(0.4, akk / 30) + Math.min(0.25, bif / 30) + Math.min(0.25, but / 30);
  bar -= pathobionteShare(state) * 0.4;
  bar += state.interventions.butyrate_exo * 0.1;
  bar -= (state.lifestyle.stress / 100) * 0.1;
  // H₂S sulfure de Bilophila : altère la muqueuse colique
  bar -= Math.min(0.25, bilo / 40);
  state.barriere = Math.max(0.05, Math.min(1.0, bar));

  state.day += 1;
  // historique
  state.history.push({
    day: state.day,
    shannon: shannon(state),
    butyrate: butyrateProd(state),
    health: healthScore(state),
    pathos: pathobionteShare(state),
    barriere: state.barriere,
  });
  if (state.history.length > 365) state.history.shift();
}

// Démarrer une cure ATB
export function startAtb(state, molecule, duree) {
  state.atb = { molecule, duree, daysLeft: duree };
  state.substrats.niches_libres = Math.min(2, state.substrats.niches_libres + 0.3);
}

// Appliquer probiotique
export function applyProbiotic(state, kind) {
  if (kind === 'lacto') state.interventions.probio_lacto = Math.min(2, state.interventions.probio_lacto + 1.0);
  if (kind === 'bifido') state.interventions.probio_bifido = Math.min(2, state.interventions.probio_bifido + 1.0);
  if (kind === 'sboulardii') state.interventions.sboulardii = Math.min(2, state.interventions.sboulardii + 1.0);
  if (kind === 'inuline') state.interventions.inuline = Math.min(2, state.interventions.inuline + 1.0);
  if (kind === 'gos') state.interventions.gos = Math.min(2, state.interventions.gos + 1.0);
  if (kind === 'butyrate') state.interventions.butyrate_exo = Math.min(2, state.interventions.butyrate_exo + 1.0);
}

export function applyFmt(state) {
  if (state.interventions.fmt_cooldown > 0) return false;
  state.interventions.fmt_active = 14;
  state.interventions.fmt_cooldown = 60;
  state.substrats.niches_libres = 0;
  return true;
}

// Sauvegarde profonde (pour undo)
export function snapshot(state) {
  return JSON.parse(JSON.stringify(state));
}
