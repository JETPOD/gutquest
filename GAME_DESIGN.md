# GutQuest — Game Design Document

Serious game pédagogique sur le microbiote intestinal humain.
Public : double niveau de lecture (Découverte + Expert).
Gameplay : hybride sandbox + campagne de missions.
Vue : écosystème intestinal 2D animé.
Langue : **français**.

---

## 1. Modèle écologique

### 1.1 Niches anatomiques (3 zones)

| Niche | Conditions | Microbes favorisés |
|---|---|---|
| **Lumière intestinale** | Riche en substrats fermentescibles, transit rapide | Bacteroides, Prevotella, Faecalibacterium |
| **Couche de mucus** | Mucines (glycoprotéines), niche protectrice | Akkermansia muciniphila, Bifidobacterium |
| **Cryptes / proche épithélium** | Microaérophile, contact immunitaire | Lactobacillus, certains Clostridia |

### 1.2 Espèces / genres modélisés (12 entités)

Chaque entité a : `nom`, `phylum`, `niche_preferee`, `role` (commensal/bénéfique/pathobionte), `substrats` (ce dont elle se nourrit), `produits` (ce qu'elle produit), `couleur`, `forme`.

| Nom court | Phylum | Niche | Rôle | Substrats | Produits |
|---|---|---|---|---|---|
| **Faecalibacterium prausnitzii** | Firmicutes | Lumière | Bénéfique-clé | Fibres fermentescibles, amidon résistant | Butyrate |
| **Roseburia intestinalis** | Firmicutes | Lumière | Bénéfique | Amidon résistant, β-glucanes | Butyrate |
| **Eubacterium rectale** | Firmicutes | Lumière | Bénéfique | Fibres | Butyrate, acétate |
| **Bacteroides** | Bacteroidetes | Lumière | Commensal | Polysaccharides végétaux variés | Acétate, propionate |
| **Prevotella** | Bacteroidetes | Lumière | Commensal | Fibres végétales (régime riche en végétaux) | Acétate, propionate |
| **Akkermansia muciniphila** | Verrucomicrobia | Mucus | Bénéfique | Mucine | Propionate, renforce barrière |
| **Bifidobacterium** | Actinobacteria | Mucus / cryptes | Bénéfique | FOS, GOS, HMO, inuline | Acétate, lactate |
| **Lactobacillus** | Firmicutes | Cryptes | Bénéfique | Sucres simples, lactose | Lactate |
| **Escherichia coli (commensal)** | Proteobacteria | Lumière | Commensal | Variés | Variés — devient pathobionte si dysbiose |
| **Enterococcus** | Firmicutes | Lumière | Commensal/pathobionte | Variés | Lactate — pathobionte si ATB+++ |
| **Clostridioides difficile** | Firmicutes | Lumière | **Pathobionte** | Niches libérées par ATB | Toxines A/B |
| **Klebsiella / Enterobacteriaceae** | Proteobacteria | Lumière | **Pathobionte** | Sucres simples, inflammation | LPS, pro-inflammatoire |

### 1.3 Dynamique de population

Chaque tour (= "jour" simulé) on calcule pour chaque espèce :

```
growth = base_growth_rate
       × substrate_availability   (0..2)
       × niche_fit                (0..1)
       × (1 − competition)        (0..1)
       × intervention_modifier    (multiplicateur)
       × stress_modifier          (0.7..1.1)

new_pop = pop × (1 + growth × dt) − death_rate × pop

# Capacité de charge globale (total ~ constant)
total = Σ pop ; si total > K_max, on renormalise (compétition pour l'espace)
```

- `substrate_availability` dépend du **pool de substrats** (fibres, mucine, sucres simples, protéines, polyphénols) lui-même alimenté par le régime du joueur.
- `competition` : Bacteroides et Prevotella sont mutuellement exclusifs partiellement (régime occidental vs régime végétal).
- Les **pathobiontes** explosent quand la diversité baisse OU quand les SCFA (butyrate) baissent (perte d'effet barrière).

### 1.4 Indicateurs (scores)

- **Diversité α (Shannon H')** : `H = −Σ pᵢ ln(pᵢ)` — affiché 0–4
- **Richesse** : nombre d'espèces avec pop > seuil
- **Ratio F/B** : Firmicutes / Bacteroidetes
- **Charge en pathobiontes** : % du total
- **Production de butyrate** : Σ (pop × producteur_butyrate)
- **Intégrité de la barrière** (mucus) : f(Akkermansia, Bifidobacterium, butyrate)
- **Score d'inflammation** : f(LPS, pathobiontes, baisse SCFA) — inverse

**Score "Santé microbiotique" global (0–100)** :
```
Santé = 0.25·diversité_norm + 0.20·butyrate_norm + 0.20·barrière
      + 0.15·(1 − pathobiontes_norm) + 0.10·richesse_norm + 0.10·F/B_balance
```

---

## 2. Interventions modélisées

### 2.1 Alimentation (toggles + sliders)

| Intervention | Effet sur substrats | Effet sur populations |
|---|---|---|
| **+ Fibres fermentescibles** (légumineuses, avoine, légumes) | ↑↑ fibres | ↑↑ Faecalibacterium, Roseburia, Eubacterium |
| **+ Polyphénols** (baies, thé vert, cacao, huile olive) | ↑ polyphénols | ↑ Akkermansia, ↑ Bifidobacterium |
| **+ Aliments fermentés** (yaourt, kéfir, choucroute, kimchi) | ↑ lactate, apport probiotique léger | ↑ Lactobacillus, ↑ Bifidobacterium |
| **+ Ultra-transformés (UPF)** | ↓ fibres, ↑ sucres simples, ↑ émulsifiants | ↓ diversité, ↑ Enterobacteriaceae, ↓ mucus |
| **+ Régime carné / faible fibres** | ↓ fibres, ↑ acides aminés, ↑ bile | ↓ Prevotella, ↑ Bacteroides, ↑ Bilophila |
| **Jeûne intermittent (16:8)** | Périodes sans substrats lumière → Akkermansia broute mucine | ↑ Akkermansia, ↑ diversité modeste |
| **Inuline / FOS (prébiotique)** | ↑↑ FOS | ↑↑ Bifidobacterium, ↑ Faecalibacterium |
| **Amidon résistant** | ↑↑ amidon résistant | ↑↑ Roseburia, ↑↑ butyrate |

### 2.2 Antibiothérapie

Choix : **spectre** (étroit/large), **durée** (3/7/14 j), **molécule** (β-lactamine, fluoroquinolone, métronidazole, vancomycine PO, clindamycine).

| ATB | Cibles préférentielles | Risque pathobionte |
|---|---|---|
| Amoxicilline | Gram+ et certains Gram− | Modéré |
| Amoxicilline–clavulanate | Large | **Élevé** (C. difficile) |
| Ciprofloxacine | Large, Gram− | Élevé |
| Clindamycine | Anaérobies | **Très élevé** (C. difficile) |
| Vancomycine PO | Gram+ luminal | Élevé (sélection ERV) |
| Métronidazole | Anaérobies | Modéré |

Effet : chute brutale (50–95 %) de la diversité, niches libérées → **fenêtre de colonisation** par C. difficile / Klebsiella / Enterococcus si non re-comblée par les bénéfiques.

**Résilience post-ATB** : retour partiel en 1–3 mois si alimentation riche en fibres, jamais complet sans intervention active.

### 2.3 Probiotiques / Prébiotiques / Postbiotiques / FMT

| Intervention | Effet |
|---|---|
| **Probiotique Lactobacillus/Bifidobacterium** | Boost transitoire (J0–J14), réimplantation limitée |
| **Saccharomyces boulardii** | Protection anti–C. difficile pendant ATB |
| **Prébiotique (inuline, GOS, PHGG)** | Nourrit les bénéfiques existants — effet durable |
| **Postbiotique (butyrate exogène)** | Restaure barrière à court terme |
| **FMT (transplantation fécale)** | Reset majeur — restaure diversité, indication officielle = C. difficile récidivant |

### 2.4 Mode de vie

| Facteur | Effet |
|---|---|
| **Stress chronique** (cortisol↑) | ↓ Lactobacillus, ↓ barrière, ↑ perméabilité |
| **Sommeil < 6h** | ↓ diversité, perturbation chronobiotique |
| **Exercice modéré régulier** | ↑ diversité, ↑ Akkermansia, ↑ butyrate |
| **Voyage (turista)** | Risque colonisation E. coli ETEC, BMR — diversité chamboulée |
| **Alcool excessif** | ↑ perméabilité, ↑ Proteobacteria |
| **Tabac** | ↓ diversité, ↑ pathobiontes oraux ectopiques |

---

## 3. Modes de jeu

### 3.1 Mode Sandbox (bac à sable)

- Microbiote initial = "adulte sain occidental moyen"
- Toolbox d'interventions à appliquer librement
- Avance du temps : jour par jour, semaine, ou auto-play
- Pas d'objectif imposé — exploration libre
- Tableau de bord : graphes temporels Shannon, butyrate, pathobiontes

### 3.2 Mode Campagne — 6 missions

**Mission 1 — Le réveil des fibres** (Découverte)
- Microbiote pauvre en fibres (style UPF)
- Objectif : faire grimper le butyrate au-dessus de 60/100 en 30 jours
- Apprentissage : fibres → SCFA → barrière

**Mission 2 — Antibio sous contrôle**
- Patient avec pneumonie nécessitant ATB
- Choisir spectre, durée, supplémentation associée
- Objectif : guérir l'infection ET garder Shannon > 2.5
- Apprentissage : bon usage des ATB, S. boulardii

**Mission 3 — Sauver M. D. du C. difficile** (Expert)
- Récidive de colite à C. difficile après 3 cures ATB
- Choix : vancomycine longue, fidaxomicine, **FMT**
- Objectif : éradiquer C. difficile, restaurer Shannon > 3
- Apprentissage : indication FMT, niches libérées

**Mission 4 — Le marathonien**
- Athlète préparant un marathon
- Optimiser microbiote pour endurance/récupération (Veillonella, Akkermansia)
- Apprentissage : axe microbiote-performance

**Mission 5 — Voyage en zone tropicale**
- Risque turista + colonisation BMR
- Stratégie de prévention + retour
- Apprentissage : risques voyage, décolonisation

**Mission 6 — Reset après burnout** (Expert)
- Stress chronique 2 ans + alimentation dégradée + sommeil < 5h
- Plan multimodal sur 90 jours
- Apprentissage : multifactoriel, axe intestin-cerveau

### 3.3 Double niveau de lecture

- **Mode Découverte** : termes simplifiés ("bonnes bactéries", "carburant"), bulles d'aide, glossaire
- **Mode Expert** : noms scientifiques, indices (Shannon, F/B), références bibliographiques en infobulle (Sokol 2008 sur F. prausnitzii, Cammarota 2017 FMT, etc.)
- Switch en haut à droite, persistant pendant la session

---

## 4. Vue écosystème 2D (visualisation)

### 4.1 Composition de l'écran

```
┌──────────────────────────────────────────────────────────┐
│  HUD haut : Jour 12 │ Shannon 2.8 │ Butyrate 65 │ ⚠ 5%   │
├──────────────────────────────────────────────────────────┤
│                                                          │
│    ╔═══════════════════════════════════════════════╗     │
│    ║  ÉPITHÉLIUM (rose, cryptes en creux)          ║     │
│    ║  ░░░░ MUCUS (vert pâle, plus épais si sain)░░░║     │
│    ║                                               ║     │
│    ║   • • ● ● ●  ← colonies en lumière           ║     │
│    ║      ● ● • •     (bulles qui pulsent)        ║     │
│    ║   • ●            particules SCFA qui flottent║     │
│    ╚═══════════════════════════════════════════════╝     │
│                                                          │
├─────────────────┬────────────────────────────────────────┤
│ PANNEAU INTERV. │ LÉGENDE / TIMELINE                     │
│ • Alimentation  │ Phylum : ▣ Firmi  ▣ Bact  ▣ Verru ...  │
│ • ATB           │ Graphe Shannon (30j)                   │
│ • Pro/Préb/FMT  │ ⏩ Avancer 1 jour | 7 jours | Auto    │
│ • Mode de vie   │                                        │
└─────────────────┴────────────────────────────────────────┘
```

### 4.2 Rendu des colonies

- Chaque espèce = **un groupe de bulles** (10–80 bulles) positionnées dans sa niche
- Taille des bulles proportionnelle à `log(pop)`, couleur par phylum, contour par rôle (bénéfique = halo doré, pathobionte = halo rouge pulsant)
- **Animation continue** : flottement Perlin-noise lent, légère pulsation respiratoire
- **Transitions** : quand une intervention change la pop, animation fluide sur 60 frames (~1 s)
- **Particules SCFA** : petits points jaunes qui montent depuis les colonies productrices de butyrate vers l'épithélium → "nourrissent" la barrière de mucus (épaisseur visible)
- **Pathobiontes en croissance** : effet de pulsation rouge + petites toxines (croix rouges) qui partent vers l'épithélium

### 4.3 Palette

Style **bio-illustration douce, didactique chaud**, inspiré planches scientifiques modernes (pas cartoon).

- Fond intestin : crème chaud `#FBF5E9`
- Épithélium : rose poudré `#E9A3A0` avec dégradé vers `#D17773`
- Mucus : vert pâle translucide `#C9E4D0` (épaisseur ∝ santé barrière)
- Firmicutes (bénéfiques) : vert sapin `#3F8A6E`
- Bacteroidetes : bleu canard `#2A6F8C`
- Verrucomicrobia (Akkermansia) : violet `#7B5EA7`
- Actinobacteria (Bifido) : jaune doré `#D4A24C`
- Proteobacteria (pathobiontes) : rouge brique `#C0463B`
- C. difficile : rouge sombre pulsant `#8B1A1A`
- Texte / UI : encre profonde `#1F2937`
- Accent UI : teal `#0F766E`

### 4.4 Typo

- Display : **Fraunces** (serif moderne, chaleureux, scientifique)
- Body / HUD : **Inter** (lisible, tabular nums pour chiffres)
- Tailles : titres 28–40 px, HUD 14–16 px, body 16 px

---

## 5. Boucle de jeu

1. État initial chargé (preset selon mode/mission)
2. Joueur consulte tableau de bord
3. Joueur applique 1 à N interventions (durables ou ponctuelles)
4. Joueur avance le temps (1 j / 7 j / auto-play à 1 j/sec)
5. Recalcul des populations à chaque jour, animation
6. Mise à jour HUD + graphes
7. Si mission : check objectif → succès / échec / continuer
8. Possibilité de revenir en arrière (undo dernier jour pour exploration)

---

## 6. Stack technique

- **HTML5 Canvas 2D** (un seul `<canvas>` plein écran avec UI HTML en overlay)
- **Vanilla JS** (modules ES, pas de framework, single-file ou 2-3 fichiers max)
- **Pas de localStorage** (sandbox iframe l'interdit)
- Polices Google Fonts : Fraunces + Inter
- Audio : ambiance discrète optionnelle (clic UI procédural Web Audio)
- Pas d'assets externes binaires (tout dessiné par code + SVG inline pour icônes)

---

## 7. Références scientifiques (mode Expert, infobulles)

- Sokol H. et al., 2008 — Faecalibacterium prausnitzii anti-inflammatoire (Crohn)
- Derrien M. et al., 2017 — Akkermansia muciniphila et barrière
- Cammarota G. et al., 2017 — European consensus FMT
- Wu G. et al., 2011 — Entérotypes Bacteroides vs Prevotella (régime)
- Dethlefsen L. & Relman D., 2011 — Résilience post-ATB
- David L. et al., 2014 — Régime change microbiote en 24h
- Sonnenburg E. & Sonnenburg J., 2014 — Fibres fermentescibles
- Zhernakova A. et al., 2016 — LifeLines DEEP
- Rinninella E. et al., 2019 — Composition normale du microbiote

Citer en infobulles courtes "Sokol 2008", "Cammarota 2017" etc.
