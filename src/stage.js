// The workbench: a cutting mat, a camera you can turn, and one machine at a time.
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { machines } from './machines/index.js';

const MAT = 0x1c5a45, CHANGED = new T.Color(0xffc21a), PICKED = new T.Color(0x77b7dd);
const ease = (x) => 1 - (1 - x) ** 4;

function gridTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.strokeStyle = 'rgba(255,255,255,0.13)'; g.lineWidth = 1.5;
  for (let i = 1; i < 5; i++) { const p = (i * 512) / 5; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 512); g.moveTo(0, p); g.lineTo(512, p); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,0.34)'; g.lineWidth = 4; g.strokeRect(0, 0, 512, 512);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(16, 16); t.anisotropy = 8; t.colorSpace = T.SRGBColorSpace; return t;
}

export class Stage {
  constructor(el, { onPick, onChange, zoom = false } = {}) {
    this.el = el; this.onPick = onPick; this.onChange = onChange;
    const r = (this.renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }));
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 0.92;
    r.domElement.setAttribute('aria-hidden', 'true'); el.prepend(r.domElement);
    const s = (this.scene = new T.Scene()); s.background = new T.Color(MAT); s.fog = new T.Fog(MAT, 24, 46);
    const pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.62; pm.dispose();
    const sun = new T.DirectionalLight(0xffffff, 2.1); sun.position.set(-5, 10, 7); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 26 }); sun.shadow.radius = 5; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
    s.add(sun, new T.HemisphereLight(0xffffff, 0x3a6b58, 0.7));
    const lines = new T.Mesh(new T.PlaneGeometry(80, 80), new T.MeshBasicMaterial({ map: gridTexture(), transparent: true, toneMapped: false })); lines.rotation.x = -Math.PI / 2; lines.position.y = 0.002;
    const shade = new T.Mesh(new T.PlaneGeometry(80, 80), new T.ShadowMaterial({ opacity: 0.32 })); shade.rotation.x = -Math.PI / 2; shade.receiveShadow = true;
    s.add(shade, lines);
    this.camera = new T.PerspectiveCamera(26, 1, 0.5, 120);
    const o = (this.orbit = new OrbitControls(this.camera, r.domElement));
    o.enableDamping = true; o.dampingFactor = 0.08; o.enablePan = false; o.enableZoom = zoom; o.minPolarAngle = 0.35; o.maxPolarAngle = 1.52;
    r.domElement.style.touchAction = 'pan-y';
    this.labels = document.createElement('div'); this.labels.className = 'labels'; el.append(this.labels);
    this.open = 0; this.openTo = 0; this.playing = !matchMedia('(prefers-reduced-motion: reduce)').matches; this.flash = new Map(); this.fit = 1; this.shift = [0, 0];
    this.#pointer(); this.size = new ResizeObserver(() => this.resize()); this.size.observe(el);
    this.visible = true; this.io = new IntersectionObserver(([e]) => (this.visible = e.isIntersecting)); this.io.observe(el);
    this.last = 0; r.setAnimationLoop((now) => { const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now; if (this.visible && !this.manual) this.tick(dt); });
  }
  load(id, state) {
    this.unload(); const m = (this.machine = machines[id]); this.state = { ...m.state, ...state };
    this.root = new T.Group(); this.scene.add(this.root); this.parts = new Map(); this.extras = [];
    let home = this.root;
    const part = (pid, obj, away) => {
      const holder = new T.Group(); holder.add(obj); home.add(holder);
      const mats = new Set();
      obj.traverse((n) => { n.userData.part = pid; if (n.material) mats.add(n.material); });
      const centre = new T.Vector3(); this.parts.set(pid, { id: pid, holder, obj, away: new T.Vector3(...away), mats: [...mats], centre });
    };
    part.root = (g) => { this.root.add(g); home = g; };
    part.extra = (o) => { this.extras.push(o); home.add(o); };
    this.live = m.build(part); this.open = this.openTo = 0; this.picked = null; this.live.update(0, this.state); this.names(); this.frame(); return this;
  }
  unload() {
    if (!this.root) return; this.scene.remove(this.root);
    this.root.traverse((n) => { n.geometry?.dispose(); if (n.material) [].concat(n.material).forEach((m) => m.dispose()); }); this.root = null; this.labels.replaceChildren();
  }
  names(text) {
    this.labels.replaceChildren(); if (!text && !this.words) return; const words = (this.words = text || this.words);
    for (const p of this.parts.values()) {
      if (!words[p.id]) continue; const b = document.createElement('button'); b.type = 'button'; b.className = 'label caption-4'; b.textContent = words[p.id];
      b.onclick = () => this.pick(p.id); p.label = b; this.labels.append(b);
    }
  }
  frame() {
    const { dir, dist, target } = this.machine.camera; const a = this.camera.aspect; const k = Math.max(1, 1.42 / a) * this.fit;
    const d = new T.Vector3(...dir).normalize().multiplyScalar(dist * k); this.orbit.target.set(...target); this.camera.position.copy(this.orbit.target).add(d);
    this.orbit.minDistance = dist * 0.45; this.orbit.maxDistance = dist * k * 1.7; this.home = { pos: this.camera.position.clone(), dist: dist * k }; this.orbit.update();
  }
  set(patch, partId) { Object.assign(this.state, patch); if (partId) this.flash.set(partId, 1.4); this.onChange?.(this.state); if (!this.playing) this.live.update(0, this.state); }
  explode(on) { this.openTo = on ? 1 : 0; this.el.classList.toggle('is-open', on); if (!on) this.pick(null, true); }
  pick(id, quiet) { this.picked = id; this.parts.forEach((p) => p.label?.setAttribute('aria-pressed', String(p.id === id))); if (!quiet) this.onPick?.(id); }
  #pointer() {
    const ray = new T.Raycaster(), v = new T.Vector2(); let down = null; const c = this.renderer.domElement;
    c.addEventListener('pointerdown', (e) => (down = [e.clientX, e.clientY]));
    c.addEventListener('pointerup', (e) => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; const b = c.getBoundingClientRect();
      v.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(v, this.camera);
      const hit = ray.intersectObject(this.root, true).find((h) => h.object.userData.part && h.object.visible); if (hit) this.pick(hit.object.userData.part);
    });
  }
  resize() {
    const { clientWidth: w, clientHeight: h } = this.el; if (!w || !h) return; const phone = w < 700;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 1.5 : 2)); this.renderer.setSize(w, h, false); this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix(); if (this.machine) this.frame(); if (!this.manual) this.tick(0);
  }
  tick(dt) {
    if (!this.root) return; const d = this.openTo - this.open; this.open = Math.abs(d) < 0.002 ? this.openTo : this.open + Math.sign(d) * Math.min(Math.abs(d), dt * 1.25);
    const e = ease(this.open), moving = this.playing && this.openTo === 0 && this.open === 0;
    if (moving) this.live.update(dt, this.state); else if (this.open > 0) this.live.update(0, this.state, true);
    this.extras.forEach((x) => { if (this.open > 0) x.visible = false; else if (x.visible === false && !x.userData.own) x.visible = true; });
    for (const p of this.parts.values()) {
      p.holder.position.copy(p.away).multiplyScalar(e); let f = this.flash.get(p.id) || 0; if (f > 0) this.flash.set(p.id, (f = Math.max(0, f - dt)));
      const glow = Math.min(1, f) * 0.55, on = this.picked === p.id ? 0.4 : 0;
      p.mats.forEach((m) => { if (!m.emissive) return; m.userData.e0 ??= [m.emissive.clone(), m.emissiveIntensity]; if (!glow && !on) { m.emissive.copy(m.userData.e0[0]); m.emissiveIntensity = m.userData.e0[1]; return; } m.emissive.copy(on > glow ? PICKED : CHANGED); m.emissiveIntensity = Math.max(on, glow); });
    }
    this.camera.zoom = 1 - 0.13 * e; this.camera.updateProjectionMatrix();
    this.orbit.update(); if (this.shift[0] || this.shift[1]) this.camera.setViewOffset(this.el.clientWidth, this.el.clientHeight, this.shift[0], this.shift[1], this.el.clientWidth, this.el.clientHeight);
    this.renderer.render(this.scene, this.camera); this.#label(e);
  }
  #label(e) {
    const show = e > 0.75 && !!this.words; this.labels.style.opacity = show ? 1 : 0; this.labels.inert = !show; if (!show) return;
    const w = this.el.clientWidth, h = this.el.clientHeight, b = new T.Box3(), v = new T.Vector3(), list = [];
    for (const p of this.parts.values()) {
      if (!p.label) continue; b.setFromObject(p.obj); b.getCenter(v); v.y = b.max.y; v.project(this.camera);
      list.push({ p, x: ((v.x + 1) / 2) * w, y: Math.max(88, ((1 - v.y) / 2) * h - 14), w: p.label.offsetWidth || 90 });
    }
    list.sort((a, c) => a.y - c.y);
    for (let i = 0; i < list.length; i++) for (let j = 0; j < i; j++) { const a = list[i], c = list[j]; if (Math.abs(a.x - c.x) < (a.w + c.w) / 2 + 6 && Math.abs(a.y - c.y) < 32) a.y = c.y + 32; }
    for (const l of list) l.p.label.style.transform = `translate(${Math.round(Math.min(w - l.w / 2 - 8, Math.max(l.w / 2 + 8, l.x)))}px, ${Math.round(Math.min(h - 40, Math.max(28, l.y)))}px) translate(-50%, -50%)`;
  }
  dispose() { this.renderer.setAnimationLoop(null); this.size.disconnect(); this.io.disconnect(); this.unload(); this.orbit.dispose(); this.renderer.dispose(); this.el.querySelector('canvas')?.remove(); this.labels.remove(); }
}
