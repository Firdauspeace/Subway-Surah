import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { World, U, LW, M, canvasTex, glowTex, makeCar, makeVan, makeBus, makeMotor, makeCones, makeBarrier, makeHighBar, makeBridge, makeGate, makeFinish } from './world.js';
import { Watak } from './chars.js';
import { Bunyi } from './audio.js';
import { ADA_BACAAN, AYAT, HUKUM, SOALAN, HALQI, LAIN, MISI, LEVEL, BAB } from './data.js';

const $ = (i) => document.getElementById(i), el = (s, p = document) => p.querySelector(s), clamp = THREE.MathUtils.clamp, damp = THREE.MathUtils.damp, R = Math.random, pick = (a) => a[Math.floor(R() * a.length)];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const fmt = (n) => Math.floor(n).toLocaleString('en-US');

/* ---------- Simpanan ---------- */
const KEY = 'lari-federal-v1', hari = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
let sv = { best: 0, watak: 'adam', set: { muzik: true, sfx: true, bacaan: true }, misi: {}, hari: hari(), main: 0, bintang: [] };
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) sv = { ...sv, ...o, set: { ...sv.set, ...o.set } }; } catch { }
const simpan = () => { try { localStorage.setItem(KEY, JSON.stringify(sv)); } catch { } };
const cekHari = () => { if (sv.hari !== hari()) { sv.hari = hari(); sv.misi = {}; simpan(); } }; cekHari();
const bunyi = new Bunyi(sv.set);

/* ---------- Pemapar ---------- */
const mobile = matchMedia('(pointer: coarse)').matches;
const renderer = new THREE.WebGLRenderer({ canvas: $('c'), antialias: false, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .1, 420);
const GRADE = { uniforms: { tDiffuse: { value: null }, uWarm: { value: 0 }, uHit: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: `uniform sampler2D tDiffuse; uniform float uWarm, uHit; varying vec2 vUv; void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, 1.16); c = mix(c, c*c*(3.-2.*c), .22); vec2 p = vUv - .5; float v = dot(p, p); c *= 1. - v * .42; c = mix(c, vec3(.75,.12,.08), uHit * smoothstep(.08,.5,v)); gl_FragColor = vec4(c, 1.); }` };
let composer, bloom, grade, world, tier = mobile ? 1 : 0;
const DPR = [2, 1.6, 1.15, .85];
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, DPR[tier])); renderer.setSize(w, h, false); composer?.setPixelRatio(renderer.getPixelRatio()); composer?.setSize(w, h);
  cam.aspect = w / h; cam.updateProjectionMatrix(); world?.resize(cam.aspect);
}

/* ---------- Zarah & konfeti ---------- */
class Zarah {
  constructor(n = 420) {
    this.n = n; this.i = 0; this.p = new Float32Array(n * 3); this.c = new Float32Array(n * 3); this.s = new Float32Array(n); this.a = new Float32Array(n); this.v = new Float32Array(n * 3); this.l = new Float32Array(n); this.ml = new Float32Array(n); this.gr = new Float32Array(n); this.s0 = new Float32Array(n);
    const g = (this.g = new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('col', new THREE.BufferAttribute(this.c, 3)); g.setAttribute('sz', new THREE.BufferAttribute(this.s, 1)); g.setAttribute('al', new THREE.BufferAttribute(this.a, 1));
    this.m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { map: { value: glowTex }, h: { value: 800 } }, vertexShader: 'attribute vec3 col; attribute float sz, al; varying vec3 vC; varying float vA; uniform float h; void main(){ vC=col; vA=al; vec4 mv=modelViewMatrix*vec4(position,1.); gl_PointSize=sz*h/max(.1,-mv.z); gl_Position=projectionMatrix*mv; }', fragmentShader: 'uniform sampler2D map; varying vec3 vC; varying float vA; void main(){ float t=texture2D(map,gl_PointCoord).a; gl_FragColor=vec4(vC*(1.+t*1.6), t*vA); }', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); this.m.frustumCulled = false; this.m.renderOrder = 5; scene.add(this.m);
  }
  add(x, y, z, vx, vy, vz, col, size, life, grav = 0) { const i = this.i = (this.i + 1) % this.n, j = i * 3; this.p.set([x, y, z], j); this.v.set([vx, vy, vz], j); this.c.set([col.r, col.g, col.b], j); this.s0[i] = size; this.l[i] = this.ml[i] = life; this.gr[i] = grav; }
  burst(x, y, z, cols, n, sp, size = .3, life = .6, g = 6) { for (let k = 0; k < n; k++) { const a = R() * 6.28, b = Math.acos(2 * R() - 1), s = sp * (.4 + R() * .7); this.add(x, y, z, Math.sin(b) * Math.cos(a) * s, Math.cos(b) * s, Math.sin(b) * Math.sin(a) * s, pick(cols), size * (.5 + R() * .8), life * (.6 + R() * .6), g); } }
  update(dt, mv) { for (let i = 0; i < this.n; i++) { if (this.l[i] <= 0) { this.a[i] = 0; continue; } const j = i * 3; this.l[i] -= dt; this.v[j + 1] -= this.gr[i] * dt; this.p[j] += this.v[j] * dt; this.p[j + 1] += this.v[j + 1] * dt; this.p[j + 2] += this.v[j + 2] * dt + mv; const k = Math.max(0, this.l[i] / this.ml[i]); this.a[i] = k; this.s[i] = this.s0[i] * (.4 + k * .6); } for (const k in this.g.attributes) this.g.attributes[k].needsUpdate = true; }
}
const col = (...h) => h.map((x) => new THREE.Color(x)), EMAS = col('#ffd45c', '#ffb01f', '#fff0b0'), HIJAU = col('#2fe0c8', '#ffffff', '#ffd45c'), RIANG = col('#ffc61a', '#ff6fae', '#4fb4ff', '#48d59b', '#ffffff', '#b089ff'), DEBU = col('#b59d7d', '#8f826f');
class Konfeti {
  constructor(n = 130) { this.n = n; this.i = 0; this.d = Array.from({ length: n }, () => ({ l: 0 })); this.m = new THREE.InstancedMesh(new THREE.PlaneGeometry(.12, .2), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .5, emissive: '#fff', emissiveIntensity: .08 }), n); this.m.frustumCulled = false; for (let i = 0; i < n; i++) this.m.setColorAt(i, RIANG[i % 6]); this.o = new THREE.Object3D(); scene.add(this.m); }
  tabur(x, y, z, n) { for (let k = 0; k < n; k++) { const d = this.d[(this.i = (this.i + 1) % this.n)]; Object.assign(d, { x: x + (R() - .5) * 3, y: y + R(), z: z + (R() - .5), vx: (R() - .5) * 8, vy: 3 + R() * 6, vz: (R() - .5) * 5 - 3, r: R() * 6, s: R() * 14 - 7, l: 1.6 + R() }); } }
  update(dt, mv) { this.d.forEach((d, i) => { if (d.l > 0) { d.l -= dt; d.vy -= 9 * dt; d.vx *= 1 - dt * 1.4; d.vy = Math.max(d.vy, -2.6); d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt + mv * .35; d.r += d.s * dt; this.o.position.set(d.x, Math.max(.05, d.y), d.z); this.o.rotation.set(d.r, d.r * .7, d.r * .4); this.o.scale.setScalar(Math.min(1, d.l * 2)); } else this.o.scale.setScalar(0); this.o.updateMatrix(); this.m.setMatrixAt(i, this.o.matrix); }); this.m.instanceMatrix.needsUpdate = true; }
}

/* ---------- Objek kutipan ---------- */
const IC = {
  teh: '<path d="M8 10h20v22q0 4-4 4H12q-4 0-4-4z" fill="#d98b4a"/><path d="M8 10h20v6H8z" fill="#fff3dd"/><path d="M28 16h5q3 0 3 4v4q0 5-8 5" fill="none" stroke="#8fb0d8" stroke-width="3"/>',
  payung: '<path d="M3 20Q5 5 20 4Q35 5 37 20Q31 16 26 20Q20 16 14 20Q9 16 3 20z" fill="#e2231a"/><path d="M20 17v15q0 4-5 4" fill="none" stroke="#8fb0d8" stroke-width="3"/>',
  magnet: '<path d="M7 5h9v16q0 4 4 4t4-4V5h9v16q0 13-13 13T7 21z" fill="#e23b34"/><path d="M7 5h9v7H7zM24 5h9v7h-9z" fill="#c9d6e4"/>',
};
const icon = (k) => `<svg viewBox="0 0 40 40" aria-hidden="true">${IC[k]}</svg>`;
const KUASA = { teh: ['Teh tarik', 'Lari laju', 5.5], payung: ['Payung', 'Tahan satu langgar', 14], magnet: ['Magnet', 'Tarik syiling', 9] };
const coinG = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .09 : .2, a = i * Math.PI / 5 + Math.PI / 2; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } return { disc: new THREE.CylinderGeometry(.33, .33, .075, 28).rotateX(Math.PI / 2), rim: new THREE.TorusGeometry(.33, .045, 10, 32), star: new THREE.ExtrudeGeometry(s, { depth: .11, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 1 }).translate(0, 0, -.055) }; })();
class Syiling { // semua syiling dalam tiga InstancedMesh
  constructor(n = 90) { const g1 = new THREE.MeshStandardMaterial({ color: '#ffb300', metalness: .85, roughness: .24, emissive: '#ff9a00', emissiveIntensity: .32 }), g2 = new THREE.MeshStandardMaterial({ color: '#ffe59a', metalness: .7, roughness: .2, emissive: '#ffc94a', emissiveIntensity: .5 }); this.ms = [[coinG.disc, g1], [coinG.rim, g2], [coinG.star, g2]].map(([g, m]) => { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; o.castShadow = g !== coinG.star; scene.add(o); return o; }); this.n = n; this.o = new THREE.Object3D(); }
  draw(list, t) { let i = 0; for (const c of list) { if (i >= this.n) break; if (c.z < -110) continue; this.o.position.set(c.x, c.y + Math.sin(t * 3 + c.z0) * .05, c.z); this.o.rotation.y = t * 3.4 + c.z0 * .35; this.o.updateMatrix(); this.ms.forEach((m) => m.setMatrixAt(i, this.o.matrix)); i++; } this.ms.forEach((m) => { m.count = i; m.instanceMatrix.needsUpdate = true; }); }
}
const huTex = {}, hurufTex = (c) => (huTex[c] ||= canvasTex(256, 256, (g) => { g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = '700 150px Amiri, serif'; const m = g.measureText(c), k = Math.min(1.25, 150 / Math.max(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, m.width)); g.font = `700 ${150 * k}px Amiri, serif`; const q = g.measureText(c); g.fillText(c, 128 + (q.actualBoundingBoxLeft - q.actualBoundingBoxRight) / 2, 128 + (q.actualBoundingBoxAscent - q.actualBoundingBoxDescent) / 2); }));
function buatHuruf() {
  const g = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(.52, 32, 24), new THREE.MeshPhysicalMaterial({ color: '#0d9488', roughness: .12, metalness: .1, clearcoat: 1, emissive: '#0a8f84', emissiveIntensity: .45, transparent: true, opacity: .93 })); b.castShadow = true;
  const t = new THREE.Mesh(new THREE.PlaneGeometry(.92, .92), new THREE.MeshBasicMaterial({ transparent: true, color: '#ffffff', polygonOffset: true, polygonOffsetFactor: -4 })); t.position.z = .53; t.renderOrder = 6; const r = new THREE.Mesh(new THREE.TorusGeometry(.7, .032, 10, 48), new THREE.MeshStandardMaterial({ color: '#ffd45c', metalness: .8, roughness: .2, emissive: '#ffb01f', emissiveIntensity: .6 }));
  const h = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: glowTex, color: '#35e0cc', transparent: true, opacity: .38, blending: THREE.AdditiveBlending, depthWrite: false })); h.position.z = -.2; g.add(b, r, h, t); g.t = t; g.r = r; return g;
}
function buatKuasa(k) {
  const g = new THREE.Group(), cv = canvasTex(256, 256, () => { }), im = new Image(); im.onload = () => { cv.image.getContext('2d').drawImage(im, 28, 28, 200, 200); cv.needsUpdate = true; }; im.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 40 40">${IC[k]}</svg>`);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .16, 40).rotateX(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .2, clearcoat: 1 })); c.castShadow = true; const r = new THREE.Mesh(new THREE.TorusGeometry(.62, .07, 12, 48), new THREE.MeshStandardMaterial({ color: '#0f56b3', metalness: .5, roughness: .25, emissive: '#1d7bff', emissiveIntensity: .7 }));
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.95, .95), new THREE.MeshBasicMaterial({ map: cv, transparent: true })); p.position.z = s * .09; if (s < 0) p.rotation.y = Math.PI; g.add(p); }
  const h = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), new THREE.MeshBasicMaterial({ map: glowTex, color: '#7fc0ff', transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false })); const s = new THREE.Group(); s.add(c, r, ...g.children); const G = new THREE.Group(); G.add(h, s); G.s = s; return G;
}

/* ---------- Halangan ---------- */
const WARNA = ['#e63b32', '#f4f5f6', '#1f64c8', '#2b3036', '#b9c0c6', '#f0a51d', '#118a7e', '#7a2f8f'];
const JENIS = {
  kereta: { L: 4.2, w: .9, h: 1.44, mk: () => makeCar(pick(WARNA)) }, teksi: { L: 4.2, w: .9, h: 1.6, mk: () => makeCar('#e2231a', true) }, van: { L: 4.5, w: .95, h: 1.95, mk: () => makeVan(pick(WARNA)) },
  bas: { L: 9.8, w: 1.12, h: 3.3, bas: 1, mk: () => makeBus(pick(['#d8302a', '#0f7a70', '#e07a12']), pick(['KLANG', 'SHAH ALAM', 'PADANG JAWA'])) },
  motor: { L: 1.9, w: .5, h: .95, lompat: 1, mk: () => makeMotor(pick(WARNA)) }, kon: { L: .5, w: .95, h: .8, lompat: 1, mk: makeCones }, palang: { L: .4, w: 1, h: .82, lompat: 1, mk: makeBarrier }, tinggi: { L: .3, w: 1.05, y0: 1.36, h: 2.9, guling: 1, mk: makeHighBar },
  jambatan: { L: 16, w: 1.12, h: 1.75, ramp: 4.6, mk: () => makeBridge() },
};
const pool = {};
const ambil = (k) => { const a = (pool[k] ||= []); const i = Math.floor(R() * a.length); const m = a.length > (k === 'kereta' ? 3 : 1) ? a.splice(i, 1)[0] : JENIS[k].mk(); m.visible = true; m.rotation.set(0, 0, 0); m.position.set(0, 0, 0); scene.add(m); return m; };
const pulang = (o) => { scene.remove(o.m); pool[o.k].push(o.m); };

/* ---------- Keadaan ---------- */
const BEBAS = { v: 10, naik: 19, sesak: .5, tepi: ['kereta', 'kereta', 'van', 'teksi', 'bas', 'bas', 'kon', 'palang', 'motor'], lalu: ['kon', 'palang', 'motor', 'tinggi', 'tinggi', 'jambatan'], p: .45, gerbang: 7, nyawa: 1 };
const bukaL = () => Math.min(50, sv.bintang.filter((x) => x > 0).length + 1), habis = () => sv.bintang.filter((x) => x > 0).length >= 50;
let lvl = 0, tamatG;
let mode = 'muat', W = {}, me, zar, kon, syl, gate, st, t = 0, shake = 0, tscale = 1, camP = new THREE.Vector3(), camL = new THREE.Vector3(), introT = 0, stackFrom = 'menu';
const HUMAN = { adam: 'Adam', hawa: 'Hawa' };
function baru() {
  const semua = MISI.every((m) => (sv.misi[m.id] || 0) >= m.n);
  const cf = lvl ? LEVEL[lvl - 1] : BEBAS;
  st = { lv: lvl, cf, gl: 0, silap: 0, tanyaL: [], finD: 0, siap: 0, tut: lvl === 1 ? tutorial() : [], d: 0, v: cf.v, lane: 1, from: 1, x: 0, y: 0, vy: 0, air: false, roll: 0, coins: 0, huruf: 0, betul: 0, khatam: 0, mult: semua ? 3 : 1, bonus: 0, ay: 0, turut: 0, bas: 0, obs: [], syiling: [], item: [], nextD: 46, path: 1, busy: [0, 0, 0], ride: [0, 0, 0], gateD: 190, q: null, kuasa: {}, invul: 0, stum: 0, chain: 0, chainT: 0, dead: 0, nyawa: cf.nyawa, salah: null, row: 0, pwD: 120, buf: null, step: 0, ansT: 0, misiBaru: 0, coy: 0 };
  if (lvl === 1) { st.nextD = 158; st.gateD = 235; }
}
const tutorial = () => [
  { d: 48, a: 'lr', t: mobile ? 'Leret ke kiri atau kanan untuk elak kereta' : 'Tekan anak panah kiri atau kanan untuk elak kereta', k: ['kereta', null, null], ok: () => st.lane !== 1 },
  { d: 88, a: 'u', t: mobile ? 'Leret ke atas untuk lompat' : 'Tekan anak panah atas untuk lompat', k: 'kon' },
  { d: 126, a: 'd', t: mobile ? 'Leret ke bawah untuk guling' : 'Tekan anak panah bawah untuk guling', k: 'tinggi' }];
const masa = () => (st.lv ? st.cf.masa * 620 + Math.min(240, st.d * .3) : st.d);
const mata = () => st.d + st.coins * 10 + st.huruf * 50 + st.betul * 500 + st.khatam * 2000 + st.misiBaru + st.bonus;
const dapat = (n) => { st.bonus += n * (st.mult - 1); };

/* ---------- Penjana jalan ---------- */
const DEPAN = 165;
function letak(k, l, d, extra = {}) { const J = JENIS[k], m = ambil(k), o = { k, J, m, l, z0: d + J.L / 2, x: (l - 1) * LW, ...extra }; m.position.set(o.x, 0, -(o.z0 - st.d)); m.scale.setScalar(1); st.obs.push(o); return o; }
function koin(d, x, y) { st.syiling.push({ d, x, y, z: -(d - st.d), z0: d }); }
function baris() {
  const d = st.nextD, gap = clamp(st.v * .98, 15, 27); st.nextD += gap; st.row++;
  const qa = st.gateD - st.v * 5.4, qb = st.gateD + 16, cf = st.cf; if (d > qa - 12 && d < qb ) return; if (st.lv && st.gl >= cf.gerbang) { const p0 = st.path; st.path = clamp(p0 + pick([-1, 0, 1]), 0, 2); for (let i = 0; i < 7 && d + i * 2 < st.finD - 4; i++) if (st.busy.every((b) => b < d - 1)) koin(d + i * 2, (p0 - 1 + (st.path - p0) * i / 7) * LW, .8); return; }
  const easy = st.d < 90, prev = st.path, opts = [prev - 1, prev, prev, prev + 1].filter((l) => l >= 0 && l < 3 && st.busy[l] < d - 7); if (!opts.length) opts.push(prev); const p = (st.path = st.ride[prev] > d - 1 ? prev : pick(opts)); // masih di atas jambatan: terus di lorong sama
  let act = 'bebas';
  if (st.busy[p] < d - 12) { if (st.lv || !easy) { if (cf.lalu.length && R() < cf.p) act = pick(cf.lalu); if (act === 'jambatan' && d + 20 >= qa - 10) act = 'bebas'; } else if (st.row === 3) act = 'kon'; else if (st.row === 5) act = 'tinggi'; }
  if (act !== 'bebas') { const o = letak(act, p, d); if (act === 'jambatan') { st.busy[p] = d + 17; } else st.busy[p] = d + 1; o.path = 1; }
  for (let l = 0; l < 3; l++) { if (l === p || st.busy[l] > d - 2) continue; const r = R(), dens = st.lv ? cf.sesak : clamp(.5 + st.d / 5000, .5, .8); if (r > dens) continue; let k = pick(cf.tepi); if (k === 'bas' && d + 12 > qa) k = 'kereta'; letak(k, l, d); st.busy[l] = d + JENIS[k].L + 1; }
  (st.jalan ||= []).push({ d, p, act }); // syiling ikut laluan selamat
  if (R() < .82) { const n = Math.floor(gap / 2), x0 = (prev - 1) * LW, x1 = (p - 1) * LW; if (act === 'jambatan') { for (let i = 0; i < 8; i++) { const q = i * 2; koin(d + q, x1, (q < 4.6 ? q / 4.6 : 1) * 1.75 + .75); } } else for (let i = 0; i < n; i++) { const q = i / n, dd = d - gap + 2 + i * 2; if (st.syiling.length > 85 || st.ride[prev] > dd) continue; const e = THREE.MathUtils.smoothstep(q, .3, .75), up = act !== 'bebas' && act !== 'tinggi' ? Math.max(0, 1 - ((d - dd) / 4) ** 2) * 1.5 : 0; koin(dd, x0 + (x1 - x0) * e, .8 + up); } }
  if (act === 'jambatan') st.ride[p] = d + 17; 
  if (st.row % 3 === 1 && act !== 'jambatan') { const c = R() < .62 ? HALQI[Math.floor(R() * 6)] : pick(LAIN), m = W.hu.pop() || buatHuruf(); m.t.material.map = hurufTex(c[0]); m.t.material.needsUpdate = true; scene.add(m); st.item.push({ t: 'huruf', c, hal: HALQI.includes(c), m, d: d - gap * .45, x: ((R() < .6 ? p : prev) - 1) * LW, y: 1.25 }); }
  if (d > st.pwD) { st.pwD = d + 170 + R() * 90; const k = pick(['teh', 'payung', 'magnet']), m = W.ku[k].pop() || buatKuasa(k); scene.add(m); st.item.push({ t: 'kuasa', k, m, d: d - gap * .25, x: (p - 1) * LW, y: 1.35 }); }
}
function pasangGate() {
  const b = st.lv ? (st.cf.ayat < 0 ? st.gl : st.cf.ayat) : st.ay % 7, baru = SOALAN.filter((q) => !st.tanyaL.includes(q)); let a = (st.lv ? baru : SOALAN).filter((q) => q[0] === b && q !== st.lastQ); if (!a.length && st.lv) { const ul = (q) => (st.cf.ayat < 0 ? q[0] === b : st.cf.bab ? q[0] !== b : q[0] < b); a = baru.filter(ul); if (!a.length) a = SOALAN.filter((q) => (ul(q) || q[0] === b) && q !== st.lastQ); } const q = (st.lastQ = pick(a.length ? a : SOALAN)); st.tanyaL.push(q); const ord = [0, 1, 2].sort(() => R() - .5); st.q = { q, ord, tunjuk: 0, siap: 0 }; gate.label(ord.map((i) => q[3][i])); gate.visible = true;
}

/* ---------- HUD ---------- */
let toastT; function toast(s, c = '') { const e = $('toast'); e.textContent = s; e.className = 'on ' + c; clearTimeout(toastT); toastT = setTimeout(() => (e.className = c), 2100 + s.length * 18); }
const last = {}; const put = (id, v) => { if (last[id] !== v) { last[id] = v; $(id).textContent = v; } };
function hud() { put('score', fmt(mata())); put('coins', String(st.coins)); const n = st.lv ? st.gl : st.ay; put('r2t', st.lv ? `Level ${st.lv}: gerbang ${n}/${st.cf.gerbang}` : `Al-Fatihah ${n}/7`); if (last.m !== st.mult) { last.m = st.mult; $('mult').textContent = 'Bonus x' + st.mult; $('mult').classList.remove('pop'); void $('mult').offsetWidth; $('mult').classList.add('pop'); } if (last.a !== n) { last.a = n; if ($('segs').children.length !== st.cf.gerbang) $('segs').innerHTML = '<i></i>'.repeat(st.cf.gerbang); [...$('segs').children].forEach((e, i) => e.classList.toggle('on', i < n)); } const ks = Object.keys(st.kuasa).join(); if (last.k !== ks) { last.k = ks; $('pows').innerHTML = Object.keys(st.kuasa).map((k) => `<div class="pwr">${icon(k)}<div><i id="pw-${k}"></i></div></div>`).join(''); } for (const k in st.kuasa) { const e = $('pw-' + k); if (e) e.style.width = st.kuasa[k].t / st.kuasa[k].m * 100 + '%'; } }
function misi(id, v, abs) { cekHari(); const m = MISI.find((x) => x.id === id), a = sv.misi[id] || 0; if (a >= m.n) return; const n = Math.min(m.n, abs ? Math.max(a, v) : a + v); sv.misi[id] = n; if (n >= m.n) { st.misiBaru += m.p; bunyi.kuasa(); setTimeout(() => toast(`Misi siap: ${m.t}. +${fmt(m.p)} mata`, 'ok'), 500); simpan(); } }

/* ---------- Kawalan ---------- */
function gerak(a) {
  if (mode !== 'run' || st.dead) return; const tu = st.tut[0]; if (tu && tu.on) { if (tu.a.includes(a) || (tu.a === 'lr' && (a === 'l' || a === 'r'))) { st.tut.shift(); $('hint').classList.add('off'); bunyi.kuasa(); } else if (tu.a !== 'lr') return; }
  if (a === 'l' || a === 'r') { const n = clamp(st.lane + (a === 'l' ? -1 : 1), 0, 2); if (n !== st.lane) { st.from = st.lane; st.lane = n; bunyi.alih(); } }
  else if (a === 'u') { if (!st.air || st.coy > 0) { st.vy = W.cur === 'adam' ? 10.9 : 10.1; st.air = true; st.coy = 0; st.roll = 0; me.sq = 1.18; bunyi.lompat(); } else st.buf = { a, t: .16 }; }
  else if (a === 'd') { if (st.air) { st.vy = -19; st.buf = { a, t: .3 }; } else { st.roll = .72; bunyi.guling(); } }
}
addEventListener('keydown', (e) => { const k = { ArrowLeft: 'l', a: 'l', A: 'l', ArrowRight: 'r', d: 'r', D: 'r', ArrowUp: 'u', w: 'u', W: 'u', ' ': 'u', ArrowDown: 'd', s: 'd', S: 'd' }[e.key]; if (k && mode === 'run') { e.preventDefault(); if (!e.repeat) gerak(k); } if ((e.key === 'p' || e.key === 'P' || e.key === 'Escape') && (mode === 'run' || mode === 'jeda')) mode === 'run' ? jeda() : sambung(); });
let tp = null; const cv = $('c');
cv.addEventListener('pointerdown', (e) => { tp = { x: e.clientX, y: e.clientY }; cv.setPointerCapture?.(e.pointerId); });
cv.addEventListener('pointermove', (e) => { if (!tp) return; const dx = e.clientX - tp.x, dy = e.clientY - tp.y; if (Math.max(Math.abs(dx), Math.abs(dy)) > 26) { gerak(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'l' : 'r') : dy < 0 ? 'u' : 'd'); tp = null; } });
addEventListener('pointerup', () => (tp = null)); addEventListener('pointercancel', () => (tp = null));

/* ---------- Aliran ---------- */
const papar = (id) => ['menu', 'peta', 'misi', 'fatihah', 'tetap', 'jeda', 'nyawa', 'tamat'].forEach((x) => $(x).classList.toggle('hide', x !== id));
function buang() { st.obs.forEach(pulang); st.item.forEach((i) => { scene.remove(i.m); (i.t === 'huruf' ? W.hu : W.ku[i.k]).push(i.m); }); st.obs = []; st.item = []; st.syiling = []; gate.visible = false; tamatG.visible = false; $('hint').classList.add('off'); }
function menu() { mode = 'menu'; if (st) buang(); lvl = bukaL(); baru(); $('bStart').textContent = habis() ? 'Larian bebas' : `Main Level ${lvl}`; bunyi.henti(); bunyi.redup(false); bunyi.muzik(.34); papar('menu'); $('hud').classList.add('hide'); for (const k in W.c) { const c = W.c[k]; c.root.visible = true; c.root.position.set(k === 'adam' ? -.72 : .72, 0, 0); c.root.rotation.set(0, k === 'adam' ? .14 : -.14, 0); c.spin.rotation.set(0, 0, 0); c.spin.position.y = .8; } pilih(sv.watak, true); introT = 1; }
function pilih(k, diam) { W.cur = k; me = W.c[k]; sv.watak = k; simpan(); $('pAdam').setAttribute('aria-pressed', k === 'adam'); $('pHawa').setAttribute('aria-pressed', k === 'hawa'); if (!diam) { bunyi.klik(); W.hop = 1.1; } }
async function mula(n) {
  lvl = n;
  cekHari(); bunyi.mula(); bunyi.klik(); buang(); baru(); for (const k in last) delete last[k]; mode = 'run'; papar(''); $('hud').classList.remove('hide');['tanya', 'ayat'].forEach((i) => $(i).classList.add('off')); introT = 0; me.root.visible = true; me.root.position.set(me.root.position.x, 0, 0); me.spin.rotation.set(0, 0, 0); me.spin.position.y = .8; bunyi.henti(); bunyi.redup(false); bunyi.muzik(.5, .8); sv.main++; simpan(); hud();
  if (st.lv) { $('hint').className = 'off'; const s0 = st; setTimeout(() => { if (st === s0) toast(st.cf.ayat < 0 ? 'Level 50: semua 7 ayat' : `Level ${st.lv}: ayat ${st.cf.ayat + 1}`); }, 250); st.tut.forEach((u) => { for (let l = 0; l < 3; l++) { const k = Array.isArray(u.k) ? (l === 1 ? u.k[0] : null) : u.k; if (k) letak(k, l, u.d); } }); if (st.tut.length) for (let i = 0; i < 6; i++) { koin(22 + i * 2, 0, .8); koin(100 + i * 2, 0, .8); koin(137 + i * 2, 0, .8); } }
  else if (sv.main <= 2) { const h = $('hint'); h.textContent = mobile ? 'Leret untuk tukar lorong, lompat dan guling' : 'Guna anak panah untuk tukar lorong, lompat dan guling'; h.classList.remove('off'); setTimeout(() => h.classList.add('off'), 5200); }
}
function jeda() { if (mode !== 'run' || st.dead) return; mode = 'jeda'; bunyi.redup(true); if (bunyi.baca) bunyi.c.suspend(); papar('jeda'); }
function sambung() { mode = 'run'; bunyi.redup(false); bunyi.c?.resume(); papar(''); $('hud').classList.remove('hide'); }
addEventListener('visibilitychange', () => { if (document.hidden) { jeda(); bunyi.c?.suspend(); } else if (mode !== 'jeda') bunyi.c?.resume(); else if (!bunyi.baca) bunyi.c?.resume(); });
function nyawa() {
  mode = 'nyawa'; const q = pick(SOALAN), ord = [0, 1, 2].sort(() => R() - .5), n = $('nyawa'); el('.ar', n).textContent = q[1]; el('.q', n).textContent = q[2]; $('bSkip').textContent = 'Tamatkan larian'; bunyi.redup(true);
  const bx = el('.opts', n); bx.innerHTML = ''; ord.forEach((i) => { const b = document.createElement('button'); b.className = 'btn w'; b.textContent = q[3][i]; b.onclick = () => { [...bx.children].forEach((c, j) => { c.disabled = true; if (ord[j] === 0) c.classList.add('ok'); }); if (i === 0) { bunyi.betul(); setTimeout(hidup, 900); } else { b.classList.add('no'); bunyi.salah(); st.salah = q; el('.q', n).textContent = q[4]; $('bSkip').textContent = 'Lihat keputusan'; } }; bx.append(b); }); papar('nyawa');
}
function hidup() { st.dead = 0; st.nyawa--; st.invul = 2.4; for (const o of [...st.obs]) if (-(o.z0 - st.d) > -26) { o.fly = o.fly || [(R() - .5) * 8, 9, -14]; } st.busy = st.busy.map(() => 0); st.y = 0; st.vy = 0; st.air = false; st.roll = 0; me.spin.rotation.set(0, 0, 0); zar.burst(st.x, 1, 0, HIJAU, 40, 6, .4, .8); mode = 'run'; bunyi.redup(false); papar(''); bunyi.kuasa(); }
function tamat(lulus) {
  if (mode === 'tamat') return; const lv = st.lv, B = lulus ? [1, st.silap ? 0 : 1, st.coins >= st.cf.syiling ? 1 : 0] : [0, 0, 0], nb = B[0] + B[1] + B[2]; if (lulus) { sv.bintang[lv - 1] = Math.max(sv.bintang[lv - 1] || 0, nb); for (let i = 0; i < 50; i++) sv.bintang[i] ||= 0; }
  mode = 'tamat'; bunyi.c?.resume(); bunyi.henti(); bunyi.redup(false); bunyi.muzik(.32); $('hud').classList.add('hide'); const m = Math.floor(mata()), rek = m > sv.best; if (rek) sv.best = m; simpan(); buang();
  for (const k in W.c) W.c[k].root.visible = k === W.cur; me.root.position.set(0, 0, 0); me.root.rotation.set(0, 0, 0); me.spin.rotation.set(0, 0, 0); me.spin.position.y = .8; introT = 1; W.win = 1; if (rek) { kon.tabur(0, 3, .5, 60); bunyi.khatam(); }
  $('tN').textContent = lv ? (lulus ? `Level ${lv} siap!` : `Level ${lv} belum siap`) : `${m > 2500 ? 'Hebat' : 'Bagus'}, ${HUMAN[W.cur]}!`; $('tB').textContent = lv && !lulus ? `Gerbang ${st.gl}/${st.cf.gerbang}. Cuba sekali lagi, ${HUMAN[W.cur]}.` : rek ? 'Rekod baharu!' : `Rekod terbaik: ${fmt(sv.best)}`;
  $('tBin').innerHTML = lulus ? [['Sampai penamat', B[0]], ['Semua jawapan betul', B[1]], [`Kutip ${st.cf.syiling} syiling`, B[2]]].map(([a, k], i) => `<div class="${k ? 'on' : ''}" style="--i:${i}">${BIN}<span>${a}</span></div>`).join('') : ''; lagi = lulus ? (lv < 50 ? lv + 1 : 0) : lv; $('bAgain').textContent = lv ? (lulus ? (lv < 50 ? `Level ${lv + 1}` : 'Larian bebas') : 'Cuba lagi') : 'Lari lagi'; $('bUlang').classList.toggle('hide', !lulus); if (lulus && nb === 3) kon.tabur(0, 3, .5, 60);
  const rows = [[`Jarak ${(st.d / 1000).toFixed(2)} km`, Math.floor(st.d)], [`Syiling ${st.coins} x 10`, st.coins * 10], [`Huruf hijaiyah ${st.huruf} x 50`, st.huruf * 50], [`Gerbang Tajwid ${st.betul} x 500`, st.betul * 500]]; if (st.khatam) rows.push([`Khatam Al-Fatihah ${st.khatam} x 2,000`, st.khatam * 2000]); if (st.misiBaru) rows.push(['Misi siap', st.misiBaru]); const b = m - rows.reduce((a, r) => a + r[1], 0); if (b > 0) rows.push(['Bonus pengganda', b]); $('tR').innerHTML = rows.filter((r) => r[1] > 0).map((r) => `<div><span>${r[0]}</span><span>${fmt(r[1])}</span></div>`).join('');
  const q = st.salah; $('tU').innerHTML = q ? `<div class="ar" lang="ar" dir="rtl">${q[1]}</div><div><b>Ulang kaji: ${q[3][0]}</b><br>${q[4]}</div>` : ''; papar('tamat');
  const s = $('tS'), t0 = performance.now(); (function up(n) { const k = Math.min(1, (n - t0) / 900); s.textContent = fmt(m * (1 - (1 - k) ** 3)); if (k < 1 && mode === 'tamat') requestAnimationFrame(up); else s.textContent = fmt(m); })(t0);
}
const BIN = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l5.2 11 12 1.5-8.900 8.200 2.400 11.900L20 29.700 9.300 35.600l2.400-11.900L2.800 15.500l12-1.500z"/></svg>';
let lagi = 0;
function mati() { st.dead = .01; bunyi.langgar(); bunyi.hon(); shake = calm.matches ? 0 : 1; grade.uniforms.uHit.value = 1; zar.burst(st.x, st.y + 1, -.4, EMAS, 34, 8, .45, .7); bunyi.henti(); $('tanya').classList.add('off'); $('ayat').classList.add('off'); }

/* ---------- Gerbang ---------- */
function lepasGate() {
  const { q, ord } = st.q, ok = ord[st.lane] === 0, jw = q[3][0], x = (st.lane - 1) * LW; st.q.siap = 1; $('tanya').classList.add('off'); gate.panes.forEach((p, i) => { p.fade = 1; });
  if (ok) {
    st.betul++; st.gl++; dapat(500); st.turut++; misi('turut', st.turut, true); st.mult = Math.min(5, st.mult + 1); bunyi.betul(); zar.burst(x, 1.6, -1, HIJAU, 60, 9, .5, .9); kon.tabur(x, 2, -2, 46); if (!st.lv) { st.ay++; misi('khatam', st.ay, true); } const semua = st.lv && st.cf.ayat < 0, i = st.lv ? (semua ? st.gl - 1 : st.cf.ayat) : st.ay - 1, akhir = st.lv && st.gl >= st.cf.gerbang; if (akhir) { st.finD = st.d + Math.max(95, st.v * 8.5); for (const o of st.obs) if (o.z0 - o.J.L / 2 > st.d + 3) o.off = 1; st.syiling = st.syiling.filter((c) => c.y < 1.6); } /* jem lega: kenderaan di depan beredar */ toast(`Betul! ${jw}. +500 mata`, 'ok'); const s0 = st; setTimeout(() => { if (st === s0 && !st.dead && (mode === 'run' || mode === 'jeda') && (!st.lv || akhir || semua)) tunjukAyat(i, akhir); }, 1300);
  } else { st.silap++; st.turut = 0; st.mult = 1; st.salah = q; bunyi.salah(); shake = calm.matches ? 0 : .3; toast(`Jawapan betul: ${jw}. ${q[4]}`, 'no'); }
  st.gateD = st.finD ? 1e9 : st.d + (st.lv ? Math.max(170, st.v * 12.5) : Math.max(300, st.v * (ok ? 19 : 14))); st.ansT = 1.2;
}
async function tunjukAyat(i, akhir) {
  const a = $('ayat'); el('.ar', a).innerHTML = AYAT[i].w.map((w) => w[1] ? `<span style="color:${HUKUM[w[1]].warna}">${w[0]}</span>` : w[0]).join(' '); el('p', a).textContent = AYAT[i].ms; a.classList.remove('off'); const s = st, d = ADA_BACAAN ? await bunyi.bacaAyat(i) : 0; if (st !== s) return; if (!ADA_BACAAN) bunyi.muzik(.14, .6); if (akhir) st.finD = Math.max(st.finD, st.d + st.v * (Math.max(d, 4.5) + 1.5)); else st.gateD = Math.max(st.gateD, st.d + st.v * (Math.max(d, 5) + 9));
  setTimeout(() => { if (st !== s) return; a.classList.add('off'); if (!ADA_BACAAN && mode === 'run') bunyi.muzik(.5, 1); if (i === 6 && !st.lv && st === s && !st.dead) { st.khatam++; dapat(2000); st.ay = 0; bunyi.khatam(); toast('Khatam Al-Fatihah! +2,000 mata', 'ok'); W.bunga = 3.5; kon.tabur(0, 3, -3, 90); } }, Math.max(d, 5) * 1000 + 300);
}

/* ---------- Kemas kini larian ---------- */
function aras(x, l) { // tinggi permukaan di bawah pemain
  let h = 0; for (const o of st.obs) { if (o.fly || o.off || o.J.guling) continue; const z = -(o.z0 - st.d), a = z - o.J.L / 2, b = z + o.J.L / 2; if (Math.abs(x - o.x) > o.J.w + .1 || a > .3 || b < -.3) continue; let t0 = o.J.h; if (o.J.ramp) { const q = b - 0; if (q < o.J.ramp) t0 = o.J.h * clamp((q + .25) / o.J.ramp, 0, 1); if (st.y >= t0 - .75) h = Math.max(h, t0); } else if (st.y >= t0 - .3 && st.vy <= .1) h = Math.max(h, t0); } return h;
}
function langkah(dt) {
  const s = st, f = s.kuasa.teh ? 1.45 : 1; s.v = s.lv ? s.cf.v + s.cf.naik * Math.min(1, s.d / (s.cf.gerbang * 190 + 120)) : Math.min(29, 10 + s.d * .0095); const mv = s.dead ? 0 : s.v * f * dt; s.d += mv; dapat(mv);
  while (s.nextD < s.d + DEPAN) baris(); if (!s.q && !s.finD && s.gateD - s.d < DEPAN) pasangGate();
  misi('jarak', Math.floor(s.d), true);
  // kuasa
  for (const k in s.kuasa) { s.kuasa[k].t -= dt; if (s.kuasa[k].t <= 0) delete s.kuasa[k]; } s.invul -= dt; s.stum -= dt; if (s.buf && (s.buf.t -= dt) <= 0) s.buf = null; if ((s.chainT -= dt) < 0) s.chain = 0;
  // gerakan pemain
  const tx = (s.lane - 1) * LW, px = s.x; s.x = damp(s.x, tx, 15, dt); if (Math.abs(s.x - tx) < .02) s.x = tx; const vx = (s.x - px) / Math.max(dt, .001);
  if (!s.dead) {
    const g = aras(s.x); if (s.air) { s.vy -= 27 * dt; s.y += s.vy * dt; if (s.y <= g && s.vy <= 0) { s.y = g; s.air = false; const hard = s.vy < -12; s.vy = 0; me.sq = hard ? .68 : .8; bunyi.mendarat(); for (let i = 0; i < 8; i++) zar.add(s.x + (R() - .5) * .5, g + .08, .1, (R() - .5) * 3, R() * 1.2, R() * 2, pick(DEBU), .5, .45); if (s.buf) { const b = s.buf.a; s.buf = null; gerak(b); } } } else if (s.y > g + .06) { if (s.y - g > .5) { s.air = true; s.vy = 0; s.coy = .1; } else s.y = damp(s.y, g, 24, dt); } else s.y = g; s.coy -= dt;
    s.roll = Math.max(0, s.roll - dt);
  }
  // halangan
  const tinggi = s.roll > 0 ? .78 : 1.62;
  for (let i = s.obs.length - 1; i >= 0; i--) {
    const o = s.obs[i], J = o.J; if (o.fly) { o.fly[1] -= 22 * dt; o.m.position.x += o.fly[0] * dt; o.m.position.y += o.fly[1] * dt; o.z0 -= o.fly[2] * dt; o.m.rotation.x += dt * 4; o.m.rotation.z += dt * 3; o.m.scale.multiplyScalar(1 - dt * 1.1); if (o.m.position.y < -6) { pulang(o); s.obs.splice(i, 1); continue; } }
    if (o.off) { if ('kereta teksi van bas motor'.includes(o.k)) o.z0 += (s.v + 17) * dt; else o.m.scale.multiplyScalar(Math.max(0, 1 - dt * 6)); }
    const z = -(o.z0 - s.d); o.m.position.z = z; if (!o.fly && !J.ramp && !J.guling && J.h > 1.2) o.m.position.y = Math.sin(t * 31 + i * 2) * .006; const a = z - J.L / 2, b = z + J.L / 2; if (a > 9) { if (!o.fly) pulang(o); else pulang(o); s.obs.splice(i, 1); continue; }
    if (J.bas && !o.kira && a > .5 && !s.dead) { o.kira = 1; s.bas++; misi('bas', s.bas, true); }
    if (s.dead || o.fly || o.off || Math.abs(s.x - o.x) > J.w + .24 || a > .3 || b < -.35) continue;
    const y0 = J.y0 || 0; let top = J.h; if (J.ramp) top = J.h * clamp((b + .35) / J.ramp, 0, 1);
    if (y0 && s.y + tinggi < y0) continue; if (s.y >= top - (J.ramp ? .8 : .3)) continue; if (y0 && s.y > J.h) continue; if (J.lompat && s.y > J.h - .28) continue;
    if (s.invul > 0 || s.kuasa.teh) { o.fly = [(o.x - s.x) * 2 + (R() - .5) * 8, 9 + R() * 4, -(s.v * f + 16)]; bunyi.langgar(); shake = Math.max(shake, .35); zar.burst(o.x, 1, z + J.L / 2, EMAS, 22, 7, .4, .6); continue; }
    const sisi = b > 1.3 && Math.abs(vx) > 1.2 && s.lane === o.l; // masuk dari tepi: terpantul
    if (sisi && s.stum <= 0) { s.lane = s.from; s.stum = 5; shake = .45; bunyi.langgar(); toast('Hati-hati, ada kenderaan di sebelah', 'no'); continue; }
    if (s.kuasa.payung) { delete s.kuasa.payung; s.invul = 1.6; o.fly = [(R() - .5) * 8, 11, -(s.v * f + 16)]; bunyi.langgar(); shake = .5; toast('Payung menyelamatkan awak!', 'ok'); zar.burst(s.x, 1.4, -.5, RIANG, 36, 8, .45, .7); continue; }
    mati(); break;
  }
  // syiling
  const mg = s.kuasa.magnet; for (let i = s.syiling.length - 1; i >= 0; i--) { const c = s.syiling[i]; c.z = -(c.d - s.d); if (mg && c.z > -15 && c.z < 2) { const k = 1 - Math.exp(-dt * 9); c.x += (s.x - c.x) * k; c.y += (s.y + 1 - c.y) * k; } if (c.z > 5) { s.syiling.splice(i, 1); continue; } if (!s.dead && Math.abs(c.z) < .75 + mv * .6 && Math.abs(c.x - s.x) < .85 && Math.abs(c.y - (s.y + .85)) < 1.05) { s.syiling.splice(i, 1); s.coins++; dapat(10); s.chainT = .7; bunyi.syiling(s.chain++); zar.burst(c.x, c.y, c.z - .3, EMAS, 7, 3.2, .26, .4, 3); } }
  // huruf & kuasa
  for (let i = s.item.length - 1; i >= 0; i--) {
    const c = s.item[i], z = -(c.d - s.d); let y = c.y + Math.sin(t * 2.4 + c.d) * .12; if (mg && z > -12 && c.t === 'huruf') c.x = damp(c.x, s.x, 6, dt); c.m.position.set(c.x, y, z); if (c.t === 'huruf') { c.m.r.rotation.set(t * 1.6, t * 1.1, 0); } else c.m.s.rotation.y = Math.sin(t * 1.8) * .7; const kena = !s.dead && Math.abs(z) < .95 + mv * .6 && Math.abs(c.x - s.x) < 1.05 && Math.abs(y - (s.y + 1)) < 1.35;
    if (kena || z > 5) { scene.remove(c.m); (c.t === 'huruf' ? W.hu : W.ku[c.k]).push(c.m); s.item.splice(i, 1); }
    if (!kena) continue;
    if (c.t === 'huruf') { s.huruf++; dapat(50); bunyi.huruf(); zar.burst(c.x, y, z - .3, HIJAU, 26, 5, .36, .6, 2); toast(`${c.c[0]}  ${c.c[1]}${c.hal ? ': huruf halqi' : ''}. +50 mata`); if (c.hal) misi('huruf', 1); }
    else { const k = c.k, m = KUASA[k][2] * (k === 'magnet' && W.cur === 'hawa' ? 1.5 : 1); s.kuasa[k] = { t: m, m }; bunyi.kuasa(); toast(`${KUASA[k][0]}: ${KUASA[k][1].toLowerCase()}`); zar.burst(c.x, y, z, RIANG, 30, 6, .4, .7, 2); }
  }
  // penamat
  if (s.finD) { const z = -(s.finD - s.d); tamatG.visible = z > -DEPAN; tamatG.position.z = z; if (z > -.3 && !s.siap && !s.dead) { s.siap = .01; s.invul = 9; $('ayat').classList.add('off'); bunyi.khatam(); kon.tabur(s.x, 3, -3, 120); W.bunga = 3; zar.burst(s.x, 2, -2, RIANG, 70, 10, .5, 1); } if (s.siap) { s.siap += dt; if (s.siap > 1.5) { tamat(true); return mv; } } }
  // gerbang
  let slow = 1; const tu = s.tut[0]; if (tu) { const q = tu.d - s.d; if (tu.ok && tu.ok() && !tu.on) s.tut.shift(); else if (q < s.v * (tu.a === 'lr' ? .95 : .42)) { if (!tu.on) { tu.on = 1; const h = $('hint'); h.innerHTML = `<svg class="pn ${tu.a}" viewBox="0 0 60 40" width="66" height="44" aria-hidden="true"><path d="${tu.a === 'lr' ? 'M4 20L20 6V15H40V6L56 20L40 34V25H20V34z' : tu.a === 'u' ? 'M30 3L50 22H38V37H22V22H10z' : 'M30 37L50 18H38V3H22V18H10z'}" fill="#ffc61a"/></svg><span></span>`; el('span', h).textContent = tu.t; h.classList.remove('off'); bunyi.gerbang(); } slow = .035; } } if (s.q) { const z = -(s.gateD0 ? s.gateD0 - s.d : s.gateD - s.d); if (!s.gateD0) s.gateD0 = s.gateD; gate.position.z = z; const naik = THREE.MathUtils.smoothstep(z, -5, 1) * 3.2; gate.signs.forEach((g) => (g.parent.position.y = 4.75 + naik)); const secs = -z / s.v; if (!s.q.siap && secs < 5.2) { if (!s.q.tunjuk) { s.q.tunjuk = 1; const e = $('tanya'); el('.ar', e).textContent = s.q.q[1]; el('p', e).textContent = s.q.q[2]; [...el('.jw', e).children].forEach((c, i) => (c.textContent = s.q.q[3][s.q.ord[i]])); e.classList.remove('off'); $('ayat').classList.add('off'); $('toast').className = ''; bunyi.gerbang(); } slow = s.lv === 1 ? .55 : .72; if (s.q.l !== s.lane) { s.q.l = s.lane; [...el('.jw', $('tanya')).children].forEach((c, i) => c.classList.toggle('on', i === s.lane)); } el('.bar i', $('tanya')).style.transform = `scaleX(${clamp(secs / 5.2, 0, 1)})`; } if (!s.q.siap && z > -.2 && !s.dead) lepasGate(); gate.panes.forEach((p, i) => { const on = !s.q.siap && i === s.lane && secs < 5; if (p.fade) { p.material.opacity = Math.max(0, p.material.opacity - dt * 2.4); p.scale.y += dt * 2; if (p.material.opacity <= 0) p.fade = 0; } else p.material.opacity = damp(p.material.opacity, on ? 1 : .55 + Math.sin(t * 4 + i) * .08, 8, dt); }); if (z > 12) { s.q = null; s.gateD0 = 0; gate.visible = false; } }
  tscale = slow < .1 ? slow : damp(tscale, slow, 5, dt);
  // animasi pemain
  const R0 = me.root; R0.position.set(s.x, s.y, 0); const turn = Math.PI - clamp(vx * .055, -.5, .5); let dy = turn - R0.rotation.y; R0.rotation.y += dy * Math.min(1, dt * 11); R0.rotation.z = damp(R0.rotation.z, clamp(-vx * .022, -.24, .24), 12, dt);
  if (s.dead) { s.dead += dt; const k = Math.min(1, s.dead / .55); me.spin.rotation.x = -1.35 * (1 - (1 - k) ** 2); me.spin.position.y = .8 - .42 * k + Math.sin(k * Math.PI) * .7; R0.position.z = k * 1.5; me.anim(dt, 'hit'); if (s.dead > 1.25) s.nyawa ? nyawa() : tamat(); }
  else { const rl = s.roll > 0 && !s.air; if (rl) { me.spin.rotation.x = -(1 - s.roll / .72) * Math.PI * 2 * -1; me.spin.position.y = .55; } else { const fl = s.air && s.kuasa.teh ? me.spin.rotation.x + dt * 11 : 0; me.spin.rotation.x = fl; me.spin.position.y = damp(me.spin.position.y, .8, 20, dt); } me.anim(dt, rl ? 'roll' : s.air ? 'jump' : 'run', clamp(s.v * f / 15, .72, 1.75), { umb: !!s.kuasa.payung && !rl, cup: !!s.kuasa.teh });
    const sf = Math.floor(me.ph / Math.PI); if (!s.air && !rl && sf !== s.step) { s.step = sf; bunyi.tapak(sf % 2); zar.add(s.x + (sf % 2 ? .12 : -.12), s.y + .06, .25, (R() - .5), .7, 2.2, pick(DEBU), .34, .4); } if (s.kuasa.teh) for (let i = 0; i < 2; i++) zar.add(s.x + (R() - .5) * .7, s.y + .3 + R() * 1.2, .4, 0, 0, 7, pick(EMAS), .3, .4); me.root.visible = !(s.invul > 0 && s.invul < 1.4 && Math.floor(t * 14) % 2); }
  hud(); return mv;
}

/* ---------- Kamera ---------- */
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
function kamera(dt) {
  const tall = cam.aspect < 1, wide = cam.aspect > 1.25; let fov, k = 4.2;
  if (mode === 'menu' || mode === 'muat') { v1.set(Math.sin(t * .25) * .35 + (wide ? -.75 : 0), 1.45 + Math.sin(t * .4) * .05, tall ? 5.7 : 4.9); v2.set(wide ? -.75 : 0, tall ? 1.12 : 1.05, 0); fov = tall ? 54 : 44; k = 3; }
  else if (mode === 'tamat') { const a = Math.sin(t * .3) * .35; v1.set(Math.sin(a) * 4.6 + (wide ? .9 : 0), 1.5, Math.cos(a) * (tall ? 7.4 : 4.6)); v2.set(wide ? .9 : 0, tall ? (st.siap ? -1.25 : -.6) : .95, 0); fov = tall ? 56 : 44; k = 3; }
  else { const b = st.kuasa.teh ? 1 : 0, y = st.y * .62; v1.set(st.x * (tall ? .8 : .62), (tall ? 4.5 : 3.75) + y, (tall ? 7.4 : 6.5) - b * .5); v2.set(st.x * (tall ? .62 : .42), (tall ? 1.9 : 1.5) + y * .85, -7.5); fov = (tall ? 70 : 57) + (calm.matches ? 0 : b * 9 + (st.v - 12) * .4); introT = Math.min(1, introT + dt * .8); k = 2.2 + introT * 9; }
  if (mode === 'jeda' || mode === 'nyawa') { return; } const a = 1 - Math.exp(-dt * k); camP.lerp(v1, a); camL.lerp(v2, a); cam.fov = damp(cam.fov, fov, 4, dt); cam.updateProjectionMatrix(); shake = Math.max(0, shake - dt * 2.2); const s = shake * shake * .35; cam.position.copy(camP); if (s) cam.position.add(v1.set((R() - .5) * s, (R() - .5) * s, 0)); cam.lookAt(camL);
  if (st && mode === 'run' && !calm.matches) cam.rotation.z += clamp((((st.lane - 1) * LW) - st.x) * -.012, -.03, .03);
}

/* ---------- Gelung ---------- */
let lt = 0, fps = 60, slowN = 0, acc = 0;
function frame(n) {
  requestAnimationFrame(frame); const raw = Math.min(.25, (n - lt) / 1000 || .016); lt = n; const dt = Math.min(.045, raw); if (mode !== 'jeda' && mode !== 'nyawa') t += dt; step(dt); composer.render(dt);
  fps += (1 / raw - fps) * .04; acc += raw; if (acc > 2.5 && !document.hidden) { acc = 0; if (fps < 42 && tier < 3) { tier++; if (tier === 3) { bloom.enabled = false; } resize(); fps = 55; } }
}
function step(dt) {
  let mv = 0; if (mode === 'run') { mv = langkah(dt * tscale); mv = mv || 0; } else if (mode === 'menu') { W.hop = Math.max(0, (W.hop || 0) - dt); for (const k in W.c) { const c = W.c[k], on = k === W.cur; c.anim(dt, on ? (W.hop > 0 ? 'win' : 'wave') : 'idle'); c.root.position.z = damp(c.root.position.z, on ? .45 : -.25, 6, dt); const s = damp(c.root.scale.x, on ? 1.06 : .97, 6, dt); c.root.scale.setScalar(s); } } else if (mode === 'tamat') me.anim(dt, 'win');
  if (mode === 'run') for (const k in W.c) { const c = W.c[k]; if (c === me) { c.root.scale.setScalar(damp(c.root.scale.x, 1, 6, dt)); continue; } if (c.root.visible) { c.root.position.z += mv; c.anim(dt, 'wave'); if (c.root.position.z > 9) c.root.visible = false; } }
  if (mode !== 'jeda' && mode !== 'nyawa') { world.update(dt, mv, t); syl.draw(st.syiling, t); zar.update(dt, mv); kon.update(dt, mv); }
  const cd = mode === 'menu' || mode === 'tamat' || mode === 'muat' ? 40 : st.d; U.bend.value.x = Math.sin(cd * .0032) * .00042 * Math.min(1, cd / 300); world.setTime(W.dbgT ?? masa()); const nt = world.now.night; renderer.toneMappingExposure = world.now.exp; bloom.strength = .2 + nt * .42; bloom.threshold = 1 - nt * .12;
  if (W.bunga > 0) { W.bunga -= dt; if (R() < dt * 7) zar.burst((R() - .5) * 22, 9 + R() * 7, -26 - R() * 10, [pick(RIANG), pick(RIANG)], 38, 9, 1.5, 1.3, 4); }
  grade.uniforms.uHit.value = damp(grade.uniforms.uHit.value, 0, 3, dt); $('speed').style.opacity = mode === 'run' && st.kuasa.teh ? .75 : 0; kamera(dt);
}

/* ---------- Skrin kandungan ---------- */
let dari = 'menu';
function buka(id) { dari = mode === 'jeda' ? 'jeda' : mode === 'tamat' ? 'tamat' : 'menu'; bunyi.mula(); bunyi.klik(); if (id === 'misi') isiMisi(); if (id === 'tetap') isiSet(); if (id === 'fatihah') { bunyi.redup(true); } papar(id); $(id).scrollTop = 0; if (id === 'peta') isiPeta(); }
function balik() { bunyi.klik(); bunyi.henti(); $('ayL').querySelectorAll('.on').forEach((e) => e.classList.remove('on')); semuaT = 0; if (dari !== 'jeda') bunyi.redup(false); papar(dari); }
document.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => buka(b.dataset.go))); document.querySelectorAll('.back').forEach((b) => (b.onclick = balik));
function isiPeta() {
  const bk = bukaL(), jum = sv.bintang.reduce((x, y) => x + y, 0); $('petaN').textContent = `${jum}/150 bintang. Siapkan satu level untuk buka level seterusnya.`;
  $('petaL').innerHTML = BAB.map((nm, b) => { const L = LEVEL.map((l, i) => [l, i + 1]).filter(([l]) => l.bab === b), k0 = L[0][1] > bk; return `<section class="bab b${b} ${k0 ? 'tutup' : ''}"><h2>${nm}</h2><p>Level ${L[0][1]}${L.length > 1 ? ' hingga ' + L.at(-1)[1] : ': semua 7 ayat sekali gus'}</p><div>${L.map(([l, n]) => { const s = sv.bintang[n - 1] || 0, kunci = n > bk; return `<button class="lv ${n === bk && !s ? 'kini' : ''}" data-l="${n}" ${kunci ? 'disabled' : ''} aria-label="Level ${n}, ${kunci ? 'berkunci' : s + ' daripada 3 bintang'}"><em>${n}</em><i>${kunci ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10V8a6 6 0 0 1 12 0v2h1.500v11h-15V10zm3 0h6V8a3 3 0 0 0-6 0z"/></svg>' : [0, 1, 2].map((k) => `<u class="${k < s ? 'on' : ''}">${BIN}</u>`).join('')}</i></button>`; }).join('')}</div></section>`; }).join('') + '<button class="btn go" data-l="0">Larian bebas, tiada penamat</button>';
  requestAnimationFrame(() => el('.kini', $('petaL'))?.scrollIntoView({ block: 'center' }));
}
$('petaL').onclick = (e) => { const b = e.target.closest('[data-l]'); if (b && !b.disabled) mula(+b.dataset.l); };
function isiMisi() { cekHari(); const ok = MISI.every((m) => (sv.misi[m.id] || 0) >= m.n); $('misiNota').textContent = ok ? 'Semua siap. Larian hari ini bermula dengan bonus x3.' : 'Siapkan semua untuk mula dengan bonus x3 sepanjang hari ini.'; $('misiL').innerHTML = MISI.map((m) => { const v = Math.min(m.n, sv.misi[m.id] || 0); return `<div class="ms ${v >= m.n ? 'ok' : ''}"><b>${m.t}</b><div class="p">+${fmt(m.p)}</div><span>${m.d}</span><span class="n">${v >= m.n ? 'Siap' : `${fmt(v)}/${fmt(m.n)}`}</span><div class="bar"><i style="width:${v / m.n * 100}%"></i></div></div>`; }).join(''); $('pwL').innerHTML = Object.keys(KUASA).map((k) => `<div>${icon(k)}<b>${KUASA[k][0]}</b>${KUASA[k][1]}</div>`).join(''); }
function isiSet() { const L = [['muzik', 'Muzik latar'], ['sfx', 'Kesan bunyi'], ...(ADA_BACAAN ? [['bacaan', 'Bacaan ayat']] : [])]; $('setL').innerHTML = L.map(([k, n]) => `<button class="st" role="switch" id="set-${k}" aria-checked="${sv.set[k]}">${n}<i></i></button>`).join(''); L.forEach(([k]) => ($('set-' + k).onclick = (e) => { sv.set[k] = !sv.set[k]; e.currentTarget.setAttribute('aria-checked', sv.set[k]); bunyi.tetapan(); bunyi.klik(); simpan(); })); }
const nota = (w, h, n) => { $('nota').innerHTML = `<div class="ar" lang="ar" dir="rtl">${w}</div><div><b>${h}</b><br>${n}</div>`; };
let semuaT = 0;
function isiFatihah() {
  $('leg').innerHTML = Object.entries(HUKUM).map(([k, h]) => `<button data-h="${k}" style="background:${h.warna}">${h.nama}</button>`).join(''); const cth = {}; AYAT.forEach((a) => a.w.forEach((w) => { if (w[1]) cth[w[1]] ||= w[0]; })); $('leg').onclick = (e) => { const h = HUKUM[e.target.dataset.h]; if (h) { nota(cth[e.target.dataset.h], h.nama, h.erti); bunyi.klik(); } };
  $('ayL').innerHTML = AYAT.map((a, i) => `<div class="ay" id="ay-${i}">${ADA_BACAAN ? `<button data-p="${i}" aria-label="Dengar ayat ${i + 1}">${i + 1}</button>` : `<em>${i + 1}</em>`}<div class="ar" lang="ar" dir="rtl">${a.w.map((w, j) => w[1] ? `<button data-w="${i},${j}" style="color:${HUKUM[w[1]].warna}">${w[0]}</button>` : w[0]).join(' ')}</div><p>${a.ms}</p></div>`).join('');
  const main = (i, next) => { document.querySelectorAll('.ay.on').forEach((e) => e.classList.remove('on')); const e = $('ay-' + i); e.classList.add('on'); e.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); const b = sv.set.bacaan; sv.set.bacaan = true; bunyi.bacaAyat(i, () => { e.classList.remove('on'); if (next && semuaT && i < 6) main(i + 1, true); else semuaT = 0; $('bAll').textContent = semuaT ? 'Berhenti' : 'Dengar semua'; }); sv.set.bacaan = b; };
  $('ayL').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.p) { semuaT = 0; $('bAll').textContent = 'Dengar semua'; bunyi.mula().then(() => main(+b.dataset.p)); } else { const [i, j] = b.dataset.w.split(',').map(Number), w = AYAT[i].w[j]; $('ayL').querySelectorAll('.sel').forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); nota(w[0], HUKUM[w[1]].nama, w[2]); bunyi.klik(); } };
  $('bAll').onclick = async () => { await bunyi.mula(); if (semuaT) { semuaT = 0; bunyi.henti(); document.querySelectorAll('.ay.on').forEach((e) => e.classList.remove('on')); $('bAll').textContent = 'Dengar semua'; } else { semuaT = 1; main(0, true); $('bAll').textContent = 'Berhenti'; } };
  const z = AYAT[6].w[8]; nota(z[0], 'Mad lazim', z[2]); $('bAll').classList.toggle('hide', !ADA_BACAAN); $('kredit').textContent = (ADA_BACAAN ? 'Bacaan: Aaqib Azeez, murattal riwayat Hafs, Wikimedia Commons (CC0). ' : '') + 'Tekan perkataan berwarna untuk lihat hukumnya. Belajarlah tajwid dengan guru untuk sebutan yang tepat.';
}
$('pAdam').onclick = () => { bunyi.mula(); pilih('adam'); }; $('pHawa').onclick = () => { bunyi.mula(); pilih('hawa'); }; $('bStart').onclick = () => mula(habis() ? 0 : bukaL()); $('bAgain').onclick = () => mula(lagi); $('bUlang').onclick = () => mula(st.lv); $('bPeta').onclick = () => { menu(); buka('peta'); }; $('bPause').onclick = jeda; $('bRes').onclick = sambung; $('bQuit').onclick = () => tamat(); $('bSkip').onclick = () => tamat(); $('bHome').onclick = () => { bunyi.klik(); menu(); };

/* ---------- Mula ---------- */
(async () => {
  try { await Promise.race([Promise.all([document.fonts.load('900 40px Overpass'), document.fonts.load('700 40px Amiri', 'ع'), document.fonts.load('40px "Amiri Quran"', 'ع')]), new Promise((r) => setTimeout(r, 4000))]); } catch { }
  world = new World(scene, renderer, mobile ? 1024 : 2048); W = { c: { adam: new Watak('adam'), hawa: new Watak('hawa') }, hu: [], ku: { teh: [], payung: [], magnet: [] } }; for (const k in W.c) scene.add(W.c[k].root);
  zar = new Zarah(); kon = new Konfeti(); syl = new Syiling(); gate = makeGate(); gate.visible = false; tamatG = makeFinish(); tamatG.visible = false; scene.add(gate, tamatG);
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: mobile ? 2 : 4 }); composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(scene, cam)); bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .3, .55, 1); composer.addPass(bloom); composer.addPass(new OutputPass()); grade = new ShaderPass(GRADE); composer.addPass(grade);
  resize(); addEventListener('resize', resize); isiFatihah(); for (const k in JENIS) { pool[k] = []; for (let i = 0; i < (JENIS[k].bas || k === 'kereta' ? 3 : 1); i++) pool[k].push(JENIS[k].mk()); }
  menu(); kamera(0); camP.copy(v1); camL.copy(v2); camP.z += 4; camP.y += 1.6; Object.values(pool).flat().forEach((m) => { m.position.set(0, -50, 0); scene.add(m); }); renderer.compile(scene, cam); Object.values(pool).flat().forEach((m) => scene.remove(m));
  $('bStart').disabled = false; window.lariFederal = { W, get st() { return st; }, get mode() { return mode; }, step, gerak, mula, tamat, cam, renderer, world, papar, draw: () => composer.render(.016), get camP() { return camP; } }; requestAnimationFrame(frame);
})().catch((e) => { console.error(e); $('bStart').textContent = 'Peranti ini tidak menyokong 3D'; });
