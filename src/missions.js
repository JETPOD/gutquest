// Les 6 missions (GDD §3.2)
import { makeInitialState } from './model.js';

export const MISSIONS = [
  {
    id: 'm1',
    titre: 'Le réveil des fibres',
    niveau: 'Découverte',
    duree: 30,
    pitch: "Camille, 28 ans, mange ultra-transformé depuis des années. Son microbiote est appauvri. Aidez-le à retrouver un microbiote producteur de butyrate.",
    objectif: 'Faire grimper le butyrate au-dessus de 50/100 en moins de 30 jours.',
    apprentissage: "Les fibres fermentescibles sont le carburant des bactéries productrices de butyrate. Pas de fibres → pas de butyrate → barrière fragile.",
    setup: () => {
      const s = makeInitialState();
      s.diet = { fibres: 10, polyphenols: 5, fermentes: 0, upf: 80, carne: 60, jeune: false, inuline: false, amidon: false };
      s.lifestyle = { stress: 50, sommeil: 6, exercice: 10, voyage: false, alcool: false, tabac: false };
      // partir d'un microbiote dégradé
      s.pops.fprausnitzii = 5;
      s.pops.roseburia = 3;
      s.pops.erectale = 3;
      s.pops.akkermansia = 2;
      s.pops.bifidobacterium = 5;
      s.pops.klebsiella = 4;
      s.pops.ecoli = 6;
      s.pops.bacteroides = 12;
      return s;
    },
    check: (s) => {
      const but = s.history.length ? s.history[s.history.length - 1].butyrate : 0;
      // échelle : butyrate brut >=15 → 60/100
      const buty100 = Math.min(100, (but / 25) * 100);
      if (buty100 >= 50) return { status: 'success', message: `Butyrate à ${buty100.toFixed(0)}/100. Les producteurs sont relancés !` };
      if (s.day >= 30) return { status: 'fail', message: `Trop tard : butyrate à ${buty100.toFixed(0)}/100 après 30 jours.` };
      return { status: 'ongoing', message: `Butyrate ${buty100.toFixed(0)}/100 (cible 50). Jour ${s.day}/30.` };
    },
  },
  {
    id: 'm2',
    titre: 'Antibio sous contrôle',
    niveau: 'Découverte',
    duree: 30,
    pitch: "Mme L. souffre d'une pneumonie franche : un antibiotique est indispensable. Choisissez la cure la moins agressive et accompagnez-la.",
    objectif: "Traiter la pneumonie ET garder Shannon > 2.0 à J30. Cure ATB obligatoire ≥ 5 jours.",
    apprentissage: "Préférer un spectre étroit, courte durée. Une supplémentation par S. boulardii et les fibres limitent les dégâts.",
    setup: () => makeInitialState(),
    check: (s) => {
      const usedAtb = s.history.some(h => h.atb) || (s.atb && s.atb.duree >= 5);
      if (s.day >= 30) {
        const H = s.history.length ? s.history[s.history.length - 1].shannon : 0;
        if (H > 2.0) return { status: 'success', message: `Shannon ${H.toFixed(2)} — bien joué !` };
        return { status: 'fail', message: `Shannon ${H.toFixed(2)} à J30, en-dessous de 2.0.` };
      }
      return { status: 'ongoing', message: `Jour ${s.day}/30 — pensez à la cure ATB et au support.` };
    },
  },
  {
    id: 'm3',
    titre: 'Sauver M. D. du C. difficile',
    niveau: 'Expert',
    duree: 60,
    pitch: "M. D., 72 ans, présente sa 3ᵉ récidive d'infection à C. difficile après plusieurs cures ATB. Que faire ?",
    objectif: 'Éradiquer C. difficile (population < 0.5) ET restaurer Shannon > 2.0 en 60 jours.',
    apprentissage: "L'indication officielle de la transplantation fécale (FMT) est l'ICD récidivante. Les niches libérées par les ATB doivent être recolonisées par les bénéfiques.",
    setup: () => {
      const s = makeInitialState();
      s.diet = { fibres: 20, polyphenols: 10, fermentes: 5, upf: 50, carne: 40, jeune: false, inuline: false, amidon: false };
      // microbiote très dégradé après ATB répétés
      s.pops.fprausnitzii = 1.5;
      s.pops.roseburia = 0.8;
      s.pops.erectale = 1;
      s.pops.bacteroides = 4;
      s.pops.prevotella = 0.5;
      s.pops.akkermansia = 0.8;
      s.pops.bifidobacterium = 2;
      s.pops.lactobacillus = 1;
      s.pops.cdifficile = 8;
      s.pops.klebsiella = 5;
      s.pops.enterococcus = 4;
      s.substrats.niches_libres = 0.8;
      return s;
    },
    check: (s) => {
      const last = s.history.length ? s.history[s.history.length - 1] : null;
      const cd = s.pops.cdifficile;
      const H = last ? last.shannon : 0;
      if (cd < 0.5 && H > 2.0) return { status: 'success', message: `C. difficile éradiqué (${cd.toFixed(2)}), Shannon ${H.toFixed(2)} — FMT réussi !` };
      if (s.day >= 60) return { status: 'fail', message: `J60 : C. difficile=${cd.toFixed(2)}, Shannon ${H.toFixed(2)}.` };
      return { status: 'ongoing', message: `J${s.day}/60 — C. diff ${cd.toFixed(1)}, Shannon ${H.toFixed(2)}.` };
    },
  },
  {
    id: 'm4',
    titre: 'Le marathonien',
    niveau: 'Découverte',
    duree: 60,
    pitch: "Léa prépare un marathon. Optimisez son microbiote pour soutenir l'endurance.",
    objectif: "Atteindre Akkermansia > 6 et Shannon > 1.8 à J60.",
    apprentissage: "Exercice modéré et fibres soutiennent Akkermansia et la production de butyrate — utiles pour l'endurance et la récupération.",
    setup: () => {
      const s = makeInitialState();
      s.lifestyle = { stress: 40, sommeil: 7, exercice: 30, voyage: false, alcool: false, tabac: false };
      return s;
    },
    check: (s) => {
      const akk = s.pops.akkermansia;
      const last = s.history.length ? s.history[s.history.length - 1] : null;
      const H = last ? last.shannon : 0;
      if (akk > 6 && H > 1.8) return { status: 'success', message: `Akkermansia ${akk.toFixed(1)}, Shannon ${H.toFixed(2)} — prête pour le marathon.` };
      if (s.day >= 60) return { status: 'fail', message: `J60 : Akkermansia ${akk.toFixed(1)}, Shannon ${H.toFixed(2)}.` };
      return { status: 'ongoing', message: `J${s.day}/60 — Akkermansia ${akk.toFixed(1)}, Shannon ${H.toFixed(2)}.` };
    },
  },
  {
    id: 'm5',
    titre: 'Voyage en zone tropicale',
    niveau: 'Découverte',
    duree: 45,
    pitch: "Vous partez 3 semaines en Asie du Sud-Est. Protégez votre microbiote du turista et des BMR.",
    objectif: "Maintenir Shannon > 1.9 et pathobiontes < 18% à votre retour (J45).",
    apprentissage: "Hydratation, fibres, probiotiques et hygiène alimentaire limitent la colonisation par E. coli pathogènes et entérobactéries.",
    setup: () => {
      const s = makeInitialState();
      s.lifestyle.voyage = true;
      return s;
    },
    check: (s) => {
      const last = s.history.length ? s.history[s.history.length - 1] : null;
      const H = last ? last.shannon : 0;
      const pat = last ? last.pathos : 0;
      if (s.day >= 21) s.lifestyle.voyage = false; // retour
      if (s.day >= 45) {
        if (H > 1.9 && pat < 0.18) return { status: 'success', message: `Retour sain : Shannon ${H.toFixed(2)}, pathobiontes ${(pat*100).toFixed(1)}%.` };
        return { status: 'fail', message: `Shannon ${H.toFixed(2)}, pathobiontes ${(pat*100).toFixed(1)}%.` };
      }
      return { status: 'ongoing', message: `J${s.day}/45 — Shannon ${H.toFixed(2)}, pathos ${(pat*100).toFixed(1)}%.` };
    },
  },
  {
    id: 'm6',
    titre: 'Reset après burnout',
    niveau: 'Expert',
    duree: 90,
    pitch: "Patient en burnout : 2 ans de stress chronique, alimentation dégradée, sommeil < 5h. Établissez un plan multimodal sur 90 jours.",
    objectif: 'Score Santé ≥ 75 à J90.',
    apprentissage: "L'axe intestin-cerveau impose une approche multifactorielle : sommeil, exercice, fibres, polyphénols, probiotiques — pas de solution unique.",
    setup: () => {
      const s = makeInitialState();
      s.diet = { fibres: 10, polyphenols: 5, fermentes: 0, upf: 75, carne: 50, jeune: false, inuline: false, amidon: false };
      s.lifestyle = { stress: 85, sommeil: 4.5, exercice: 5, voyage: false, alcool: true, tabac: false };
      s.pops.fprausnitzii = 2;
      s.pops.lactobacillus = 1;
      s.pops.akkermansia = 1.5;
      return s;
    },
    check: (s) => {
      const last = s.history.length ? s.history[s.history.length - 1] : null;
      const h = last ? last.health : 0;
      if (h >= 75) return { status: 'success', message: `Score Santé ${h} — la reconstruction tient !` };
      if (s.day >= 90) return { status: 'fail', message: `J90 — Score Santé ${h}/100.` };
      return { status: 'ongoing', message: `J${s.day}/90 — Score Santé ${h}/100.` };
    },
  },
];
