// Rendu Canvas — coupe transversale d'intestin animée
import { SPECIES, PHYLUM_COLORS } from './data/species.js';
import { shannon, butyrateProd, pathobionteShare, totalPop } from './model.js';

// Cache positions stables pour chaque bulle (regénéré si layout change)
let colonyCache = {};
let lastLayoutKey = '';

// Particules SCFA et toxines
let scfaParticles = [];
let toxinParticles = [];

// Animation : populations affichées (interpolation vers la cible)
const displayedPops = {};

export function initRender(state) {
  for (const id in state.pops) displayedPops[id] = state.pops[id];
  scfaParticles = [];
  toxinParticles = [];
  colonyCache = {};
  lastLayoutKey = '';
}

function noise(t, seed) {
  // bruit sinusoïdal multi-fréquence (substitut Perlin)
  return Math.sin(t * 0.7 + seed) * 0.5
    + Math.sin(t * 1.3 + seed * 2.1) * 0.3
    + Math.sin(t * 2.1 + seed * 3.7) * 0.2;
}

function ensureColony(speciesId, count, layout) {
  let cache = colonyCache[speciesId];
  if (!cache) {
    cache = { bubbles: [], lastCount: 0 };
    colonyCache[speciesId] = cache;
  }
  const target = Math.max(0, Math.round(count));
  while (cache.bubbles.length < target) {
    // place une bulle dans la zone allouée
    const b = {
      ox: layout.x + Math.random() * layout.w,
      oy: layout.y + Math.random() * layout.h,
      seed: Math.random() * 1000,
      r: 4 + Math.random() * 4,
      phase: Math.random() * Math.PI * 2,
    };
    cache.bubbles.push(b);
  }
  while (cache.bubbles.length > target) cache.bubbles.pop();
  cache.lastCount = target;
  return cache.bubbles;
}

// Layout des niches selon canvas
export function computeLayout(W, H) {
  const epiH = Math.max(80, H * 0.15);
  const epiY = H - epiH;
  const mucusH = Math.max(40, H * 0.07);
  const mucusY = epiY - mucusH;
  // Lumière intestinale = au-dessus du mucus
  const lumY = H * 0.12;
  const lumH = mucusY - lumY;
  // Cryptes = bas (dans l'épithélium)
  return {
    W, H,
    epi: { x: 0, y: epiY, w: W, h: epiH },
    mucus: { x: 0, y: mucusY, w: W, h: mucusH },
    lumiere: { x: 30, y: lumY, w: W - 60, h: lumH },
    cryptes: { x: 30, y: epiY + epiH * 0.2, w: W - 60, h: epiH * 0.6 },
  };
}

function getNicheBox(layout, niche) {
  if (niche === 'lumiere') return layout.lumiere;
  if (niche === 'mucus') return { x: 30, y: layout.mucus.y - 4, w: layout.W - 60, h: layout.mucus.h - 4 };
  // cryptes : juste au-dessus du tissu épithélial, dans les replis
  if (niche === 'cryptes') return { x: 30, y: layout.mucus.y + layout.mucus.h - 4, w: layout.W - 60, h: layout.epi.h * 0.35 };
  return layout.lumiere;
}

// Sous-zone par espèce dans la niche : bandes légèrement chevauchantes pour un rendu organique
function colonyZone(species, layout) {
  const niche = species.niche;
  const box = getNicheBox(layout, niche);
  const inNiche = SPECIES.filter(s => s.niche === niche);
  const idx = inNiche.findIndex(s => s.id === species.id);
  const n = inNiche.length;
  // chaque espèce occupe ~1/n + 35% de chevauchement
  const colW = box.w / n;
  const overlap = colW * 0.45;
  return {
    x: Math.max(box.x, box.x + idx * colW - overlap / 2),
    y: box.y + 4,
    w: colW + overlap,
    h: Math.max(40, box.h - 8),
  };
}

// dessine l'arrière-plan : lumière, mucus, épithélium
function drawAnatomy(ctx, layout, state, t) {
  const { W, H, epi, mucus } = layout;
  // Lumière intestinale = fond crème chaud avec léger dégradé
  const lg = ctx.createLinearGradient(0, 0, 0, mucus.y);
  lg.addColorStop(0, '#FBF5E9');
  lg.addColorStop(1, '#F5EAD1');
  ctx.fillStyle = lg;
  ctx.fillRect(0, 0, W, mucus.y);

  // Mucus — épaisseur proportionnelle à la barrière
  const mucusH = mucus.h * (0.4 + state.barriere * 0.8);
  const mucusY = mucus.y + (mucus.h - mucusH);
  const mg = ctx.createLinearGradient(0, mucusY, 0, mucusY + mucusH);
  mg.addColorStop(0, 'rgba(201, 228, 208, 0.25)');
  mg.addColorStop(0.4, 'rgba(201, 228, 208, 0.55)');
  mg.addColorStop(1, 'rgba(165, 207, 178, 0.75)');
  // surface ondulée
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.moveTo(0, mucusY + 8);
  for (let x = 0; x <= W; x += 12) {
    const yy = mucusY + 8 + Math.sin(t * 0.001 + x * 0.02) * 3;
    ctx.lineTo(x, yy);
  }
  ctx.lineTo(W, epi.y);
  ctx.lineTo(0, epi.y);
  ctx.closePath();
  ctx.fill();

  // Épithélium — rose poudré avec cryptes en creux
  const eg = ctx.createLinearGradient(0, epi.y, 0, epi.y + epi.h);
  eg.addColorStop(0, '#E9A3A0');
  eg.addColorStop(1, '#D17773');
  ctx.fillStyle = eg;
  // surface ondulée façon villosités
  ctx.beginPath();
  ctx.moveTo(0, epi.y);
  const cryptCount = Math.floor(W / 60);
  for (let i = 0; i <= cryptCount; i++) {
    const x1 = (i / cryptCount) * W;
    const x2 = ((i + 0.5) / cryptCount) * W;
    const x3 = ((i + 1) / cryptCount) * W;
    // sommet de villosité
    ctx.quadraticCurveTo(x1 + (x2 - x1) * 0.5, epi.y - 8, x2, epi.y + 4);
    // crypte
    ctx.quadraticCurveTo(x2 + (x3 - x2) * 0.5, epi.y + 18, x3, epi.y);
  }
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Détail tissulaire : petites cellules
  ctx.fillStyle = 'rgba(255, 230, 230, 0.25)';
  for (let i = 0; i < W; i += 24) {
    for (let j = epi.y + 12; j < H - 4; j += 18) {
      ctx.beginPath();
      ctx.ellipse(i + ((j % 36) ? 8 : 0), j, 4, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// dessine les colonies
function drawColonies(ctx, layout, state, t) {
  const total = totalPop(state) || 1;
  for (const sp of SPECIES) {
    // interpoler displayedPops vers la vraie pop
    const tgt = state.pops[sp.id];
    if (displayedPops[sp.id] === undefined) displayedPops[sp.id] = tgt;
    displayedPops[sp.id] += (tgt - displayedPops[sp.id]) * 0.08;
    const pop = displayedPops[sp.id];
    if (pop < 0.05) continue;
    const zone = colonyZone(sp, layout);
    // nombre de bulles proportionnel à log(pop)
    const bubblesCount = Math.max(2, Math.round(2 + Math.log(1 + pop) * 6));
    const bubbles = ensureColony(sp.id, bubblesCount, zone);

    // halo subtil autour de chaque bulle (doré pour bénéfique, rouge pour pathobionte)
    // -> rendu plus tard avec chaque bulle

    // bulles
    const baseR = Math.max(3.5, 3 + Math.log(1 + pop) * 1.4);
    const isBenef = sp.role === 'benefique';
    const isPatho = sp.role === 'pathobionte';
    const pulse = isPatho ? (0.4 + Math.abs(Math.sin(t * 0.005)) * 0.5) : 1;
    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      const dx = noise(t * 0.0008, b.seed) * 6;
      const dy = noise(t * 0.0008, b.seed + 100) * 4;
      const breath = 1 + Math.sin(t * 0.003 + b.phase) * 0.08;
      const r = baseR * breath * (0.85 + (b.r % 2));
      const cx = b.ox + dx, cy = b.oy + dy;
      // halo par bulle
      if (isBenef && pop > 0.8) {
        ctx.fillStyle = `rgba(212, 162, 76, 0.22)`;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 1.7, 0, Math.PI * 2);
        ctx.fill();
      } else if (isPatho && pop > 1) {
        ctx.fillStyle = `rgba(192, 70, 59, ${0.18 * pulse})`;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      // reflet
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(cx - r * 0.3, cy - r * 0.3, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // emission de particules SCFA pour producteurs de butyrate -> descendent vers le mucus
    if (sp.butyrate_factor && pop > 1 && Math.random() < pop * 0.015) {
      const b = bubbles[Math.floor(Math.random() * bubbles.length)];
      if (b) scfaParticles.push({
        x: b.ox, y: b.oy, vx: (Math.random() - 0.5) * 0.2, vy: 0.5 + Math.random() * 0.3, life: 1.0
      });
    }
    // toxines : C. difficile actif
    if (sp.id === 'cdifficile' && pop > 1 && Math.random() < pop * 0.008) {
      const b = bubbles[Math.floor(Math.random() * bubbles.length)];
      if (b) toxinParticles.push({
        x: b.ox, y: b.oy, vx: (Math.random() - 0.5) * 0.3, vy: 0.4 + Math.random() * 0.3, life: 1.0
      });
    }
  }
}

function drawParticles(ctx, layout, t) {
  // SCFA — petits points jaunes qui montent vers l'épithélium (en bas) -> en fait vers le mucus
  for (let i = scfaParticles.length - 1; i >= 0; i--) {
    const p = scfaParticles[i];
    p.x += p.vx;
    p.y += p.vy; // monte (négatif)... mais ici on veut qu'ils aillent vers le mucus EN BAS
    // donc inverser : vy positif vers bas
    p.life -= 0.008;
    if (p.life <= 0 || p.y > layout.mucus.y + layout.mucus.h) {
      scfaParticles.splice(i, 1);
      continue;
    }
    // halo doux
    ctx.fillStyle = `rgba(212, 162, 76, ${p.life * 0.25})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(241, 195, 100, ${p.life})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Toxines — croix rouges qui descendent vers l'épithélium
  for (let i = toxinParticles.length - 1; i >= 0; i--) {
    const p = toxinParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life -= 0.01;
    if (p.life <= 0 || p.y > layout.epi.y) {
      toxinParticles.splice(i, 1);
      continue;
    }
    ctx.strokeStyle = `rgba(139, 26, 26, ${p.life})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(p.x - 3, p.y - 3); ctx.lineTo(p.x + 3, p.y + 3);
    ctx.moveTo(p.x + 3, p.y - 3); ctx.lineTo(p.x - 3, p.y + 3);
    ctx.stroke();
  }
}

// Fix scfa direction: producteurs en lumière (haut), épithélium en bas. Donc particules vont VERS LE BAS.
// Corriger : vy positif
function fixScfaParticles() { /* particules déjà émises avec vy > 0 */ }

export function renderFrame(ctx, state, t) {
  const W = ctx.canvas.width / (window.devicePixelRatio || 1);
  const H = ctx.canvas.height / (window.devicePixelRatio || 1);
  const key = W + 'x' + H;
  if (key !== lastLayoutKey) {
    colonyCache = {};
    lastLayoutKey = key;
  }
  const layout = computeLayout(W, H);
  drawAnatomy(ctx, layout, state, t);
  drawColonies(ctx, layout, state, t);
  // émet aussi quelques particules SCFA depuis butyrate exogène, et les SCFA partent vers le bas
  // ajustement : on inverse la vélocité des particules nouvelles si elles étaient mal initialisées
  fixScfaParticles();
  drawParticles(ctx, layout, t);
  // étiquettes des niches (subtil)
  ctx.font = '11px Inter, sans-serif';
  ctx.fillStyle = 'rgba(31,41,55,0.45)';
  ctx.fillText('Lumière intestinale', 14, 22);
  ctx.fillText('Couche de mucus', 14, layout.mucus.y - 6);
  ctx.fillText('Épithélium · Cryptes', 14, layout.epi.y + 14);
}

// Hover detection : retourne species sous (x,y)
export function colonyAt(state, layout, x, y) {
  for (const sp of SPECIES) {
    const pop = state.pops[sp.id];
    if (pop < 0.1) continue;
    const zone = colonyZone(sp, layout);
    if (x >= zone.x && x <= zone.x + zone.w && y >= zone.y && y <= zone.y + zone.h) return sp;
  }
  return null;
}
