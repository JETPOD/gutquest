// UI overlay : HUD, panneaux, modales, switch
import { SPECIES, PHYLUM_COLORS } from './data/species.js';
import { REFERENCES, GLOSSAIRE } from './data/references.js';
import { ATB_LIST, PROBIOTICS } from './interventions.js';
import { shannon, butyrateProd, pathobionteShare, healthScore, ratioFB, richness, totalPop } from './model.js';

export const UI = {
  mode: 'decouverte', // 'decouverte' | 'expert'
  game: null,
};

export function setGame(game) { UI.game = game; }

// ----- HELPERS -----
function el(tag, attrs = {}, children = []) {
  const e = document.createElement(tag);
  for (const k in attrs) {
    if (k === 'class') e.className = attrs[k];
    else if (k === 'html') e.innerHTML = attrs[k];
    else if (k.startsWith('on') && typeof attrs[k] === 'function') e.addEventListener(k.slice(2), attrs[k]);
    else e.setAttribute(k, attrs[k]);
  }
  for (const c of children) {
    if (c == null) continue;
    if (typeof c === 'string') e.appendChild(document.createTextNode(c));
    else e.appendChild(c);
  }
  return e;
}

// ----- HUD haut -----
export function renderHUD(state, mission) {
  const root = document.getElementById('hud');
  root.innerHTML = '';
  const H = shannon(state);
  const B = butyrateProd(state);
  const Bn = Math.min(100, (B / 25) * 100);
  const pat = pathobionteShare(state) * 100;
  const score = healthScore(state);
  const items = [
    { label: 'Jour', v: `${state.day}` + (mission ? `/${mission.duree}` : ''), color: '#0F766E' },
    { label: 'Santé', v: `${score}/100`, color: score >= 70 ? '#3F8A6E' : score >= 40 ? '#D4A24C' : '#C0463B' },
    { label: 'Shannon', v: H.toFixed(2), color: H >= 2.5 ? '#3F8A6E' : H >= 2.0 ? '#D4A24C' : '#C0463B' },
    { label: 'Butyrate', v: `${Bn.toFixed(0)}/100`, color: Bn >= 50 ? '#3F8A6E' : Bn >= 25 ? '#D4A24C' : '#C0463B' },
    { label: 'Pathobiontes', v: `${pat.toFixed(1)}%`, color: pat < 5 ? '#3F8A6E' : pat < 10 ? '#D4A24C' : '#C0463B', alert: pat > 10 },
  ];
  for (const it of items) {
    root.appendChild(el('div', { class: 'hud-item' }, [
      el('span', { class: 'hud-label' }, [it.label]),
      el('span', { class: 'hud-value', style: `color:${it.color}` }, [
        it.alert ? '⚠ ' : '', it.v
      ]),
    ]));
  }
  if (UI.mode === 'expert') {
    const fb = ratioFB(state);
    const ric = richness(state);
    root.appendChild(el('div', { class: 'hud-item' }, [
      el('span', { class: 'hud-label' }, ['F/B']),
      el('span', { class: 'hud-value' }, [fb.toFixed(2)]),
    ]));
    root.appendChild(el('div', { class: 'hud-item' }, [
      el('span', { class: 'hud-label' }, ['Richesse']),
      el('span', { class: 'hud-value' }, [`${ric}`]),
    ]));
  }
}

// ----- Panneau interventions (gauche) -----
export function renderInterventionPanel(state) {
  const root = document.getElementById('intervention-panel');
  root.innerHTML = '';
  const tabs = [
    { id: 'alim', label: 'Repas' },
    { id: 'atb', label: 'ATB' },
    { id: 'pro', label: 'Pro/FMT' },
    { id: 'life', label: 'Vie' },
  ];
  const header = el('div', { class: 'tabs' });
  for (const t of tabs) {
    const b = el('button', {
      class: 'tab' + (UI.activeTab === t.id ? ' active' : ''),
      onclick: () => { UI.activeTab = t.id; renderInterventionPanel(state); }
    }, [t.label]);
    header.appendChild(b);
  }
  root.appendChild(header);
  const body = el('div', { class: 'tab-body' });
  root.appendChild(body);
  const tab = UI.activeTab || 'alim';
  if (tab === 'alim') renderAlim(body, state);
  else if (tab === 'atb') renderAtb(body, state);
  else if (tab === 'pro') renderPro(body, state);
  else if (tab === 'life') renderLife(body, state);
}

function slider(label, value, min, max, step, onChange, suffix = '') {
  const id = 'sl_' + label.replace(/\W/g, '');
  const wrap = el('div', { class: 'slider' });
  wrap.appendChild(el('label', { for: id }, [label, el('span', { class: 'val' }, [`${value}${suffix}`])]));
  const inp = el('input', { type: 'range', min, max, step, value, id });
  inp.addEventListener('input', () => {
    onChange(parseFloat(inp.value));
    wrap.querySelector('.val').textContent = `${inp.value}${suffix}`;
  });
  wrap.appendChild(inp);
  return wrap;
}

function toggle(label, value, onChange) {
  const wrap = el('label', { class: 'toggle' });
  const inp = el('input', { type: 'checkbox' });
  inp.checked = !!value;
  inp.addEventListener('change', () => onChange(inp.checked));
  wrap.appendChild(inp);
  wrap.appendChild(el('span', {}, [label]));
  return wrap;
}

function renderAlim(body, state) {
  const d = state.diet;
  body.appendChild(slider('Fibres fermentescibles', d.fibres, 0, 100, 1, v => { d.fibres = v; UI.game.notifyChange(); }));
  body.appendChild(slider('Polyphénols (baies, thé, cacao)', d.polyphenols, 0, 100, 1, v => { d.polyphenols = v; UI.game.notifyChange(); }));
  body.appendChild(slider('Aliments fermentés', d.fermentes, 0, 100, 1, v => { d.fermentes = v; UI.game.notifyChange(); }));
  body.appendChild(slider('Ultra-transformés (UPF)', d.upf, 0, 100, 1, v => { d.upf = v; UI.game.notifyChange(); }));
  body.appendChild(slider('Régime carné', d.carne, 0, 100, 1, v => { d.carne = v; UI.game.notifyChange(); }));
  body.appendChild(toggle('Jeûne intermittent 16:8', d.jeune, v => { d.jeune = v; UI.game.notifyChange(); }));
  body.appendChild(toggle('Inuline / FOS', d.inuline, v => { d.inuline = v; UI.game.notifyChange(); }));
  body.appendChild(toggle('Amidon résistant', d.amidon, v => { d.amidon = v; UI.game.notifyChange(); }));
}

function renderAtb(body, state) {
  if (state.atb && state.atb.daysLeft > 0) {
    body.appendChild(el('div', { class: 'note warn' }, [
      `Cure en cours : ${ATB_LIST.find(a => a.id === state.atb.molecule)?.label || state.atb.molecule} — ${state.atb.daysLeft} jour(s) restant(s)`
    ]));
  }
  const sel = el('select', { class: 'atb-select' });
  for (const a of ATB_LIST) {
    sel.appendChild(el('option', { value: a.id }, [a.label]));
  }
  body.appendChild(el('label', {}, ['Molécule', sel]));
  const desc = el('p', { class: 'atb-desc' });
  function updateDesc() {
    const a = ATB_LIST.find(x => x.id === sel.value);
    desc.textContent = `${a.desc} — Risque dysbiose : ${a.risk}`;
  }
  sel.addEventListener('change', updateDesc);
  updateDesc();
  body.appendChild(desc);

  const durSel = el('select', { class: 'atb-select' });
  for (const d of [3, 5, 7, 10, 14]) durSel.appendChild(el('option', { value: d }, [`${d} jours`]));
  durSel.value = '7';
  body.appendChild(el('label', {}, ['Durée', durSel]));

  body.appendChild(el('button', {
    class: 'btn-primary',
    onclick: () => UI.game.startAntibiotic(sel.value, parseInt(durSel.value))
  }, ['Démarrer la cure']));
}

function renderPro(body, state) {
  for (const p of PROBIOTICS) {
    const row = el('div', { class: 'pro-row' });
    row.appendChild(el('div', { class: 'pro-info' }, [
      el('strong', {}, [p.label]),
      el('p', {}, [p.desc]),
    ]));
    row.appendChild(el('button', { class: 'btn-small', onclick: () => UI.game.applyIntervention(p) }, ['Administrer']));
    body.appendChild(row);
  }
  // FMT
  const fmtRow = el('div', { class: 'pro-row fmt' });
  const cool = state.interventions.fmt_cooldown;
  fmtRow.appendChild(el('div', { class: 'pro-info' }, [
    el('strong', {}, ['Transplantation fécale (FMT)']),
    el('p', {}, ['Reset majeur. Indication : C. difficile récidivant. Cooldown long après chaque procédure.']),
  ]));
  const fmtBtn = el('button', {
    class: 'btn-small' + (cool > 0 ? ' disabled' : ''),
    onclick: () => UI.game.doFmt(),
  }, [cool > 0 ? `Cooldown ${cool}j` : 'Réaliser']);
  if (cool > 0) fmtBtn.disabled = true;
  fmtRow.appendChild(fmtBtn);
  body.appendChild(fmtRow);
}

function renderLife(body, state) {
  const L = state.lifestyle;
  body.appendChild(slider('Stress chronique', L.stress, 0, 100, 1, v => { L.stress = v; UI.game.notifyChange(); }));
  body.appendChild(slider('Sommeil (heures/nuit)', L.sommeil, 3, 10, 0.5, v => { L.sommeil = v; UI.game.notifyChange(); }, 'h'));
  body.appendChild(slider('Exercice (intensité)', L.exercice, 0, 100, 1, v => { L.exercice = v; UI.game.notifyChange(); }));
  body.appendChild(toggle('Voyage zone tropicale', L.voyage, v => { L.voyage = v; UI.game.notifyChange(); }));
  body.appendChild(toggle('Alcool régulier', L.alcool, v => { L.alcool = v; UI.game.notifyChange(); }));
  body.appendChild(toggle('Tabac', L.tabac, v => { L.tabac = v; UI.game.notifyChange(); }));
}

// ----- Panneau droit : légende + sparkline -----
export function renderLegendPanel(state) {
  const root = document.getElementById('legend-panel');
  root.innerHTML = '';
  root.appendChild(el('h3', {}, ['Légende des phylums']));
  const phylums = [
    { key: 'Firmicutes', color: PHYLUM_COLORS.Firmicutes, label: 'Firmicutes (bénéfiques)' },
    { key: 'Bacteroidetes', color: PHYLUM_COLORS.Bacteroidetes, label: 'Bacteroidetes' },
    { key: 'Verrucomicrobia', color: PHYLUM_COLORS.Verrucomicrobia, label: 'Verrucomicrobia (Akkermansia)' },
    { key: 'Actinobacteria', color: PHYLUM_COLORS.Actinobacteria, label: 'Actinobacteria (Bifidobacterium)' },
    { key: 'Proteobacteria', color: PHYLUM_COLORS.Proteobacteria, label: 'Proteobacteria (pathobiontes)' },
    { key: 'CDifficile', color: PHYLUM_COLORS.CDifficile, label: 'C. difficile (pathobionte)' },
  ];
  for (const p of phylums) {
    root.appendChild(el('div', { class: 'legend-row' }, [
      el('span', { class: 'swatch', style: `background:${p.color}` }),
      el('span', {}, [p.label]),
    ]));
  }
  // sparkline Shannon (30 derniers jours)
  root.appendChild(el('h3', {}, ['Évolution Shannon (30 j)']));
  const cw = 220, ch = 60;
  const cnv = el('canvas', { width: cw, height: ch, class: 'sparkline' });
  drawSparkline(cnv, state.history.slice(-30), 'shannon', 0, 4, '#0F766E');
  root.appendChild(cnv);
  root.appendChild(el('h3', {}, ['Butyrate (30 j)']));
  const cnv2 = el('canvas', { width: cw, height: ch, class: 'sparkline' });
  drawSparkline(cnv2, state.history.slice(-30), 'butyrate', 0, 30, '#D4A24C');
  root.appendChild(cnv2);

  if (UI.mode === 'expert') {
    root.appendChild(el('h3', {}, ['Indicateurs experts']));
    const fb = ratioFB(state).toFixed(2);
    const ric = richness(state);
    root.appendChild(el('div', { class: 'expert-grid' }, [
      el('div', {}, [el('span', { class: 'k' }, ['F/B']), el('span', { class: 'v' }, [fb])]),
      el('div', {}, [el('span', { class: 'k' }, ['Richesse']), el('span', { class: 'v' }, [`${ric}/12`])]),
      el('div', {}, [el('span', { class: 'k' }, ['Barrière']), el('span', { class: 'v' }, [`${(state.barriere*100).toFixed(0)}%`])]),
      el('div', {}, [el('span', { class: 'k' }, ['Pop. totale']), el('span', { class: 'v' }, [totalPop(state).toFixed(1)])]),
    ]));
  }
}

function drawSparkline(canvas, data, key, min, max, color) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#FCF8EE';
  ctx.fillRect(0, 0, W, H);
  if (data.length < 2) {
    ctx.fillStyle = '#999';
    ctx.font = '11px Inter, sans-serif';
    ctx.fillText('Pas encore de données', 10, H / 2);
    return;
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < data.length; i++) {
    const v = data[i][key];
    const x = (i / (data.length - 1)) * (W - 4) + 2;
    const y = H - 4 - ((v - min) / (max - min)) * (H - 8);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // dernière valeur
  ctx.fillStyle = '#1F2937';
  ctx.font = '11px Inter, sans-serif';
  ctx.fillText(data[data.length - 1][key].toFixed(2), W - 40, 14);
}

// ----- Modale -----
export function showModal(title, body, buttons = []) {
  const root = document.getElementById('modal-root');
  root.innerHTML = '';
  const backdrop = el('div', { class: 'modal-backdrop' });
  const card = el('div', { class: 'modal-card' });
  card.appendChild(el('h2', {}, [title]));
  if (typeof body === 'string') card.appendChild(el('div', { class: 'modal-body', html: body }));
  else card.appendChild(body);
  const actions = el('div', { class: 'modal-actions' });
  for (const b of buttons) {
    actions.appendChild(el('button', { class: b.primary ? 'btn-primary' : 'btn-secondary', onclick: () => { b.onClick && b.onClick(); if (b.close !== false) closeModal(); } }, [b.label]));
  }
  card.appendChild(actions);
  backdrop.appendChild(card);
  root.appendChild(backdrop);
}

export function closeModal() {
  document.getElementById('modal-root').innerHTML = '';
}

// ----- Tooltip colonie -----
export function showTooltip(species, x, y) {
  const tip = document.getElementById('tooltip');
  if (!species) { tip.style.display = 'none'; return; }
  tip.style.display = 'block';
  tip.style.left = Math.min(window.innerWidth - 280, x + 14) + 'px';
  tip.style.top = Math.min(window.innerHeight - 200, y + 14) + 'px';
  const isExpert = UI.mode === 'expert';
  tip.innerHTML = `
    <div class="tip-head" style="border-left-color:${species.color}">
      <strong>${isExpert ? species.full : species.fr}</strong>
      <span class="tip-phylum">${species.phylum}</span>
    </div>
    <p class="tip-role">${isExpert ? species.role_expert : species.role_simple}</p>
    <p class="tip-sub"><em>Substrats :</em> ${isExpert ? species.substrats_expert : species.substrats_simple}</p>
    ${isExpert && species.ref ? `<p class="tip-ref">${species.ref}</p>` : ''}
  `;
}

// ----- Glossaire -----
export function showGlossaire() {
  const body = el('div', { class: 'glossaire' });
  for (const g of GLOSSAIRE) {
    body.appendChild(el('div', { class: 'gloss-row' }, [
      el('strong', {}, [g.terme]),
      el('p', {}, [UI.mode === 'expert' ? g.expert : g.simple]),
    ]));
  }
  showModal('Glossaire', body, [{ label: 'Fermer', primary: true }]);
}

// ----- Switch Découverte / Expert -----
export function renderModeSwitch() {
  const root = document.getElementById('mode-switch');
  root.innerHTML = '';
  const btnDec = el('button', { class: 'mode-btn' + (UI.mode === 'decouverte' ? ' active' : ''), onclick: () => { UI.mode = 'decouverte'; UI.game.refreshUI(); } }, ['Découverte']);
  const btnExp = el('button', { class: 'mode-btn' + (UI.mode === 'expert' ? ' active' : ''), onclick: () => { UI.mode = 'expert'; UI.game.refreshUI(); } }, ['Expert']);
  root.appendChild(btnDec);
  root.appendChild(btnExp);
}
