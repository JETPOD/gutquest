// Références bibliographiques affichées en mode Expert
export const REFERENCES = {
  'Sokol 2008': 'Sokol H. et al. (2008). Faecalibacterium prausnitzii is an anti-inflammatory commensal bacterium identified by gut microbiota analysis of Crohn disease patients. PNAS.',
  'Derrien 2017': 'Derrien M. et al. (2017). Akkermansia muciniphila and its role in regulating host functions. Microbial Pathogenesis.',
  'Cammarota 2017': 'Cammarota G. et al. (2017). European consensus conference on faecal microbiota transplantation in clinical practice. Gut.',
  'Wu 2011': 'Wu G.D. et al. (2011). Linking long-term dietary patterns with gut microbial enterotypes. Science.',
  'Dethlefsen 2011': 'Dethlefsen L. & Relman D.A. (2011). Incomplete recovery and individualized responses of the human distal microbiota to repeated antibiotic perturbation. PNAS.',
  'David 2014': 'David L. et al. (2014). Diet rapidly and reproducibly alters the human gut microbiome. Nature.',
  'Sonnenburg 2014': 'Sonnenburg E.D. & Sonnenburg J.L. (2014). Starving our microbial self: the deleterious consequences of a diet deficient in microbiota-accessible carbohydrates. Cell Metab.',
  'Zhernakova 2016': 'Zhernakova A. et al. (2016). Population-based metagenomics analysis reveals markers for gut microbiome composition and diversity. Science.',
  'Rinninella 2019': 'Rinninella E. et al. (2019). What is the healthy gut microbiota composition? Microorganisms.',
  'Louis 2014': 'Louis P. & Flint H.J. (2014). Formation of propionate and butyrate by the human colonic microbiota. Environ. Microbiol.',
  'Tamanai-Shacoori 2017': 'Tamanai-Shacoori Z. et al. (2017). Roseburia spp.: a marker of health? Future Microbiology.',
  'Turroni 2014': 'Turroni F. et al. (2014). Diversity of bifidobacteria within the infant gut microbiota. PLoS ONE.',
  'Heeney 2018': 'Heeney D.D. et al. (2018). Intestinal Lactobacillus in health and disease. Curr Opin Biotech.',
  'Garcia-Solache 2019': 'Garcia-Solache M. & Rice L.B. (2019). The Enterococcus: a model of adaptability to its environment. Clin Microbiol Rev.',
  'Zeng 2017': 'Zeng M.Y. et al. (2017). Mechanisms of inflammation-driven bacterial dysbiosis in the gut. Mucosal Immunol.',
  'Devkota 2012': 'Devkota S. et al. (2012). Dietary-fat-induced taurocholic acid promotes pathobiont expansion and colitis in Il10−/− mice. Nature 487:104–108.',
  'Scheiman 2019': 'Scheiman J. et al. (2019). Meta-omics analysis of elite athletes identifies a performance-enhancing microbe that functions via lactate metabolism. Nature Medicine 25:1104–1109.',
};

// Glossaire vulgarisé / expert
export const GLOSSAIRE = [
  {
    terme: 'SCFA',
    simple: 'Acides gras à chaîne courte : carburants produits par fermentation des fibres (acétate, propionate, butyrate). Essentiels pour la paroi intestinale.',
    expert: 'Short-Chain Fatty Acids (acétate C2, propionate C3, butyrate C4). Produits terminaux de la fermentation anaérobie des polysaccharides indigestibles. Régulent métabolisme énergétique, immunité, axe intestin-cerveau.',
  },
  {
    terme: 'Butyrate',
    simple: 'Le carburant préféré des cellules de la paroi intestinale. Plus on en produit, plus la barrière est solide.',
    expert: 'Acide gras C4. Source énergétique principale des colonocytes (70-80%). Effets anti-inflammatoires via inhibition HDAC, induction Treg.',
  },
  {
    terme: 'Dysbiose',
    simple: 'Déséquilibre du microbiote : trop peu de bonnes bactéries, trop de mauvaises.',
    expert: 'Altération qualitative/quantitative du microbiote : perte de diversité α, expansion Proteobacteria, déplétion en producteurs de butyrate. Associée à MICI, syndrome métabolique, infections.',
  },
  {
    terme: 'BMR',
    simple: 'Bactéries multi-résistantes : ne se laissent plus tuer par les antibiotiques classiques. Risque acquis surtout en voyage ou à l\'hôpital.',
    expert: 'Bactéries Multi-Résistantes : BLSE, EPC, ERV, etc. Colonisation digestive durable possible (>1 an). Risque accru post-voyage zones tropicales et hospitalisation.',
  },
  {
    terme: 'FMT',
    simple: 'Transplantation de microbiote fécal : on transfère le microbiote sain d\'un donneur vers un receveur. Très efficace contre les récidives de C. difficile.',
    expert: 'Faecal Microbiota Transplantation. Indication officielle : ICD récidivante (≥2 récidives). Efficacité ~90% sur C. difficile récidivant.',
  },
  {
    terme: 'Shannon (H\')',
    simple: 'Une note de la diversité du microbiote. Plus elle est haute, plus l\'écosystème est varié et résilient.',
    expert: 'Indice de Shannon : H = −Σ pᵢ ln(pᵢ). Mesure de diversité α intégrant richesse et équitabilité. Adulte sain typiquement 2.5–3.5.',
  },
  {
    terme: 'F/B',
    simple: 'Le rapport entre deux grandes familles (Firmicutes / Bacteroidetes). Un déséquilibre peut être un signal — mais il est très variable.',
    expert: 'Ratio Firmicutes/Bacteroidetes. Marqueur historique de dysbiose (obésité, vieillissement) — variabilité interindividuelle élevée, à interpréter avec prudence.',
  },
  {
    terme: 'Pathobionte',
    simple: 'Bactérie normale, présente à dose faible, qui devient dangereuse quand l\'équilibre est rompu.',
    expert: 'Commensal capable de pathogénicité conditionnelle (C. difficile, certaines Enterobacteriaceae, Enterococcus). Profite des niches libérées et de l\'inflammation.',
  },
  {
    terme: 'Mucus',
    simple: 'Une couche de gel qui tapisse l\'intestin et fait barrière. Akkermansia y vit et l\'entretient.',
    expert: 'Bicouche de mucines (MUC2). Couche interne ~stérile, externe colonisée. Akkermansia muciniphila stimule sa production (homéostasie).',
  },
  {
    terme: 'Niche',
    simple: 'Un "appartement" pour les bactéries : un endroit avec ses ressources, ses occupants. S\'il se vide, d\'autres peuvent s\'y installer.',
    expert: 'Compartiment écologique défini par paramètres physico-chimiques + ressources. Compétition d\'exclusion : libérée par ATB → fenêtre de colonisation.',
  },
  {
    terme: 'Prébiotique',
    simple: 'Nourriture pour les bonnes bactéries (inuline, FOS, GOS). On ne digère pas — elles, oui.',
    expert: 'Substrat sélectivement fermenté par le microbiote, conférant un bénéfice santé. Inuline, FOS, GOS, PHGG.',
  },
  {
    terme: 'Probiotique',
    simple: 'Bactéries vivantes ajoutées par voie orale (yaourt, gélules) — effet transitoire.',
    expert: 'Micro-organismes vivants conférant un bénéfice santé. Réimplantation rare ; effet via métabolites et modulation.',
  },
  {
    terme: 'Postbiotique',
    simple: 'Substances bénéfiques produites par les bactéries, qu\'on peut donner directement (ex. butyrate).',
    expert: 'Composés inanimés bénéfiques produits par le microbiote (SCFA, peptides, EPS). Définition ISAPP 2021.',
  },
  {
    terme: 'H₂S (Bilophila)',
    simple: 'Un gaz à odeur d\'œuf pourri produit par certaines bactéries quand on mange beaucoup de viande et de graisses. À forte dose, il use la paroi intestinale.',
    expert: 'Sulfure d\'hydrogène, produit par les sulfato-réducteurs (Bilophila wadsworthia, Desulfovibrio) à partir de la taurine biliaire. Induit par régime riche en graisses saturées animales. Toxique pour les colonocytes, pro-inflammatoire, associé à colite expérimentale et MICI (Devkota 2012).',
  },
  {
    terme: 'Lactate cross-feeding',
    simple: 'Quand vous faites du sport, votre muscle produit de l\'acide lactique qui passe dans l\'intestin. Certaines bactéries (Veillonella) le recyclent et boostent vos performances. C\'est un cercle vertueux du sportif.',
    expert: 'Veillonella atypica métabolise le lactate (musculaire + bactérien) en propionate via la voie méthylmalonyl-CoA. Surreprésentée chez les marathoniens post-course ; transplantée chez la souris, améliore l\'endurance à l\'exhaustion (Scheiman 2019, Nature Medicine).',
  },
];
