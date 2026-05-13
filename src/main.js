// Boucle principale GutQuest
import { makeInitialState, stepDay, snapshot, shannon, healthScore, butyrateProd, pathobionteShare } from './model.js';
import { initRender, renderFrame, computeLayout, colonyAt } from './render.js';
import {
  UI, setGame, renderHUD, renderInterventionPanel, renderLegendPanel,
  showModal, closeModal, showTooltip, showGlossaire, renderModeSwitch
} from './ui.js';
import { startAntibiotic, fmt } from './interventions.js';
import { MISSIONS } from './missions.js';

class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.state = makeInitialState();
    this.history = []; // pour undo (snapshots)
    this.mode = 'sandbox'; // 'sandbox' | 'mission'
    this.mission = null;
    this.auto = false;
    this.autoTimer = 0;
    this.lastTime = 0;
    this.tooltipSpecies = null;
    this._mouse = { x: 0, y: 0 };
    setGame(this);
    initRender(this.state);
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.attachInputs();
    this.refreshUI();
    requestAnimationFrame((t) => this.loop(t));
  }

  resize() {
    const wrap = document.getElementById('canvas-wrap');
    const W = wrap.clientWidth;
    const H = wrap.clientHeight;
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = W * dpr;
    this.canvas.height = H * dpr;
    this.canvas.style.width = W + 'px';
    this.canvas.style.height = H + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  attachInputs() {
    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      this._mouse = { x, y };
      const layout = computeLayout(rect.width, rect.height);
      const sp = colonyAt(this.state, layout, x, y);
      this.tooltipSpecies = sp;
      showTooltip(sp, e.clientX, e.clientY);
    });
    this.canvas.addEventListener('mouseleave', () => showTooltip(null));

    document.getElementById('btn-day-1').onclick = () => this.advance(1);
    document.getElementById('btn-day-7').onclick = () => this.advance(7);
    document.getElementById('btn-auto').onclick = () => this.toggleAuto();
    document.getElementById('btn-undo').onclick = () => this.undo();
    document.getElementById('btn-glossaire').onclick = () => showGlossaire();
    document.getElementById('btn-menu').onclick = () => this.showHome();
  }

  pushSnapshot() {
    this.history.push(snapshot(this.state));
    if (this.history.length > 30) this.history.shift();
  }

  advance(days) {
    this.auto = false;
    for (let i = 0; i < days; i++) {
      this.pushSnapshot();
      stepDay(this.state);
      if (this.mission) {
        const r = this.mission.check(this.state);
        if (r.status === 'success' || r.status === 'fail') {
          this.refreshUI();
          this.endMission(r);
          return;
        }
      }
    }
    this.refreshUI();
  }

  toggleAuto() {
    this.auto = !this.auto;
    const btn = document.getElementById('btn-auto');
    btn.textContent = this.auto ? '⏸ Pause' : '▶ Auto';
    btn.classList.toggle('active', this.auto);
  }

  undo() {
    if (!this.history.length) return;
    this.state = this.history.pop();
    this.auto = false;
    this.refreshUI();
  }

  applyIntervention(p) {
    p.method(this.state);
    this.refreshUI();
  }

  startAntibiotic(molecule, duree) {
    startAntibiotic(this.state, molecule, duree);
    this.refreshUI();
  }

  doFmt() {
    const ok = fmt(this.state);
    if (!ok) {
      showModal('FMT impossible', 'Le cooldown post-FMT n\'est pas terminé.', [{ label: 'OK', primary: true }]);
    }
    this.refreshUI();
  }

  notifyChange() {
    // appelé lors d'un slider/toggle — rien à recalculer sans avancer le temps,
    // mais on rafraîchit le HUD (subtle anticipated effect could be later)
  }

  refreshUI() {
    renderHUD(this.state, this.mission);
    renderInterventionPanel(this.state);
    renderLegendPanel(this.state);
    renderModeSwitch();
    // bouton FMT cooldown s'auto-update via render
  }

  loop(t) {
    const dt = t - (this.lastTime || t);
    this.lastTime = t;
    if (this.auto) {
      this.autoTimer += dt;
      if (this.autoTimer >= 600) {
        this.autoTimer = 0;
        this.advance(1);
      }
    }
    renderFrame(this.ctx, this.state, t);
    requestAnimationFrame((tt) => this.loop(tt));
  }

  // ------ Accueil / sélection ------
  showHome() {
    this.auto = false;
    const body = document.createElement('div');
    body.innerHTML = `
      <p class="lead">Le microbiote intestinal abrite des centaines d'espèces qui produisent des métabolites essentiels à notre santé. Cultivez-le, défendez-le, restaurez-le.</p>
      <div class="home-modes">
        <button class="big-btn" id="home-sandbox">
          <strong>Mode Sandbox</strong>
          <span>Exploration libre. Adulte sain occidental, à modifier.</span>
        </button>
        <button class="big-btn" id="home-campagne">
          <strong>Mode Campagne</strong>
          <span>6 missions guidées — du réveil des fibres au FMT.</span>
        </button>
      </div>
      <p class="hint">Astuce : passez en mode <em>Expert</em> en haut à droite pour les noms scientifiques, le ratio F/B et les références bibliographiques.</p>
    `;
    showModal('GutQuest — Le microbiote, un écosystème à habiter', body, []);
    setTimeout(() => {
      const sb = document.getElementById('home-sandbox');
      if (sb) sb.onclick = () => { this.startSandbox(); closeModal(); };
      const cp = document.getElementById('home-campagne');
      if (cp) cp.onclick = () => { this.showMissionPicker(); };
    }, 0);
  }

  startSandbox() {
    this.mode = 'sandbox';
    this.mission = null;
    this.state = makeInitialState();
    this.history = [];
    initRender(this.state);
    // baseline tick to populate history
    stepDay(this.state);
    this.refreshUI();
  }

  showMissionPicker() {
    const body = document.createElement('div');
    body.className = 'mission-list';
    for (const m of MISSIONS) {
      const card = document.createElement('button');
      card.className = 'mission-card';
      card.innerHTML = `
        <span class="m-niveau ${m.niveau === 'Expert' ? 'exp' : 'dec'}">${m.niveau}</span>
        <strong>${m.titre}</strong>
        <p>${m.pitch}</p>
      `;
      card.onclick = () => this.startMission(m);
      body.appendChild(card);
    }
    showModal('Choisir une mission', body, [
      { label: 'Retour à l\'accueil', onClick: () => this.showHome(), close: false },
    ]);
  }

  startMission(mission) {
    this.mode = 'mission';
    this.mission = mission;
    this.state = mission.setup();
    this.history = [];
    initRender(this.state);
    stepDay(this.state);
    this.refreshUI();
    // briefing
    const body = document.createElement('div');
    body.innerHTML = `
      <p class="lead">${mission.pitch}</p>
      <p><strong>Objectif :</strong> ${mission.objectif}</p>
      <p><strong>Durée :</strong> ${mission.duree} jours</p>
      <p class="learn"><strong>Pédagogique :</strong> ${mission.apprentissage}</p>
    `;
    showModal(`Mission — ${mission.titre}`, body, [
      { label: 'Commencer', primary: true },
      { label: 'Choisir une autre mission', onClick: () => this.showMissionPicker(), close: false },
    ]);
  }

  endMission(result) {
    const body = document.createElement('div');
    body.innerHTML = `
      <p class="lead">${result.message}</p>
      <p class="learn"><strong>Pédagogique :</strong> ${this.mission.apprentissage}</p>
    `;
    const title = result.status === 'success' ? '🎉 Mission réussie' : 'Mission échouée';
    showModal(title, body, [
      { label: 'Autre mission', onClick: () => this.showMissionPicker(), close: false },
      { label: 'Mode Sandbox', onClick: () => this.startSandbox() },
    ]);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const game = new Game();
  window.__game = game;
  game.showHome();
});
