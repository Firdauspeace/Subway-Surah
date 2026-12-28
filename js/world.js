// Dunia 3D: langit, cahaya, lebuh raya, Shah Alam, kenderaan.
import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const LW = 2.5, SEG = 48, NSEG = 6;
export const U = { bend: { value: new THREE.Vector2(0.0002, 0.00032) }, time: { value: 0 } };
const C = (h) => new THREE.Color(h);
const rnd = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

/* Lengkung dunia: jalan melentur ke ufuk. Bahan bayang (MeshDepthMaterial) tidak dilentur. */
THREE.ShaderChunk.common = 'uniform vec2 uBend;\n' + THREE.ShaderChunk.common;
THREE.ShaderChunk.project_vertex = THREE.ShaderChunk.project_vertex.replace('gl_Position = projectionMatrix * mvPosition;', `
float bz = mvPosition.z * mvPosition.z;
mvPosition.x += bz * uBend.x; mvPosition.y -= bz * uBend.y;
gl_Position = projectionMatrix * mvPosition;`);
const NOBEND = { value: new THREE.Vector2() };
THREE.Material.prototype.onBeforeCompile = function (s) { s.uniforms.uBend = this.isMeshDepthMaterial ? NOBEND : U.bend; };

/* ---------- Bahan ---------- */
const std = (o) => new THREE.MeshStandardMaterial(o);
export const M = {
  matte: std({ vertexColors: true, roughness: 0.85 }),
  paint: std({ vertexColors: true, roughness: 0.22, metalness: 0.35, envMapIntensity: 1.3 }),
  metal: std({ vertexColors: true, roughness: 0.38, metalness: 0.75 }),
  glass: std({ color: '#16232f', roughness: 0.06, metalness: 0.6, envMapIntensity: 1.6 }),
  tail: new THREE.MeshBasicMaterial({ color: '#ff2a1a' }),
  head: new THREE.MeshBasicMaterial({ color: '#fff3d8' }),
  amber: new THREE.MeshBasicMaterial({ color: '#ffa51f' }),
  lamp: new THREE.MeshBasicMaterial({ color: '#ffd9a0' }),
  flame: new THREE.MeshBasicMaterial({ color: '#ffb340' }),
};
const leaf = std({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide });
leaf.onBeforeCompile = (s) => {
  s.uniforms.uBend = U.bend; s.uniforms.uTime = U.time;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;')
    .replace('#include <begin_vertex>', `#include <begin_vertex>
    float sw = smoothstep(0.6, 7.0, position.y);
    transformed.x += sin(uTime * 1.7 + position.z * .6 + position.y * .8) * .16 * sw;
    transformed.z += cos(uTime * 1.3 + position.x * .7) * .10 * sw;`);
};
M.leaf = leaf;

export function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = o.data ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 8;
  if (o.rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...o.rep); }
  return t;
}
const glowTex = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.42)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
const add = (color, opacity) => new THREE.MeshBasicMaterial({ map: glowTex, color, opacity, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
M.pool = add('#ffb765', 0); M.redPool = add('#ff2a18', 0.2); M.whitePool = add('#dfe9ff', 0);
export { glowTex };

/* ---------- Pembina: gabung bentuk ikut bahan ---------- */
export class Build {
  constructor() { this.p = {}; }
  add(mat, geo, col, x = 0, y = 0, z = 0, r = [0, 0, 0], s = 1) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s));
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    const n = g.attributes.position.count, a = new Float32Array(n * 3), P = g.attributes.position, v = new THREE.Vector3(), c0 = typeof col === 'function' ? null : C(col || '#fff');
    for (let i = 0; i < n; i++) { const c = c0 || col(v.fromBufferAttribute(P, i)); a.set([c.r, c.g, c.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.applyMatrix4(m);
    (this.p[mat] ||= []).push(g); return this;
  }
  done(shadow = true, recv = true) {
    const G = new THREE.Group();
    for (const k in this.p) {
      const g = mergeGeometries(this.p[k]); const m = new THREE.Mesh(g, M[k] || this.mats?.[k]);
      const lit = !['tail', 'head', 'amber', 'lamp', 'flame', 'pool', 'redPool', 'whitePool'].includes(k);
      m.castShadow = shadow && lit; m.receiveShadow = recv && lit; if (!lit && k.endsWith('ool')) m.renderOrder = 3; G.add(m);
    }
    return G;
  }
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const rbox = (w, h, d, r = 0.08, s = 2) => new RoundedBoxGeometry(w, h, d, s, r);
const cyl = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);
const flat = (w, d) => new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2);
function side(pts, w, bevel = 0.07) { // profil sisi (depan = +x) ditarik ikut lebar
  const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(...p)));
  const g = new THREE.ExtrudeGeometry(s, { depth: w - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, steps: 1 });
  g.translate(0, 0, -(w - bevel * 2) / 2).rotateY(Math.PI / 2); return toCreasedNormals(g, 0.7);
}

/* ---------- Kenderaan (belakang menghadap +z, iaitu pemain) ---------- */
const wheel = (b, x, z, r = 0.33) => b.add('matte', cyl(r, r, 0.24, 18), '#15181c', x, r, z, [0, 0, Math.PI / 2]).add('metal', cyl(r * 0.6, r * 0.6, 0.26, 10), '#c9d0d6', x, r, z, [0, 0, Math.PI / 2]);
const plate = (b, y, z) => b.add('matte', box(0.5, 0.13, 0.03), '#0c0d0f', 0, y, z).add('matte', box(0.36, 0.05, 0.035), '#f5f5f5', 0, y, z);
export function makeCar(col, taxi) {
  const b = new Build();
  b.add('paint', side([[-1.98, .34], [-2.02, .72], [-1.9, .9], [-1.2, .96], [1.0, .93], [1.85, .76], [2.03, .52], [2.0, .3]], 1.78, .09), col);
  b.add('glass', side([[-1.42, .9], [-.92, 1.36], [.3, 1.38], [1.08, .9]], 1.5, .06), '#fff');
  b.add('paint', side([[-1.0, 1.36], [-.86, 1.44], [.26, 1.46], [.44, 1.36]], 1.42, .05), col);
  for (const x of [-.74, .74]) for (const [z, r] of [[-.72, .84], [1.18, -.8]]) b.add('paint', box(.06, .66, .07), col, x, 1.13, z, [r, 0, 0]);
  b.add('matte', rbox(1.7, .2, .16, .05), '#23282e', 0, .42, 2.05).add('matte', rbox(1.7, .2, .16, .05), '#23282e', 0, .4, -2.08);
  for (const x of [-.7, .7]) { b.add('tail', rbox(.4, .17, .1, .04), '#fff', x, .76, 1.99); b.add('head', rbox(.38, .15, .1, .04), '#fff', x, .66, -1.98); }
  b.add('tail', box(.5, .04, .04), '#fff', 0, 1.32, 1.05);
  plate(b, .6, 2.09); for (const x of [-.78, .78]) for (const z of [-1.25, 1.25]) wheel(b, x, z);
  for (const x of [-.98, .98]) b.add('paint', rbox(.18, .13, .1, .04), col, x, .98, -.75);
  if (taxi) b.add('amber', rbox(.55, .2, .2, .05), '#fff', 0, 1.58, .3);
  b.add('redPool', flat(3, 3.4), '#fff', 0, .03, 3.1); b.add('whitePool', flat(3.4, 6), '#fff', 0, .03, -4.6);
  return b.done();
}
export function makeVan(col) {
  const b = new Build();
  b.add('paint', side([[-2.1, .34], [-2.14, 1.0], [-2.0, 1.82], [-1.8, 1.92], [.5, 1.92], [1.35, 1.12], [2.05, .92], [2.15, .5], [2.1, .3]], 1.86, .1), col);
  b.add('glass', box(1.5, .5, .06), '#fff', 0, 1.46, 2.09, [-.13, 0, 0]);
  for (const x of [-.945, .945]) b.add('glass', box(.03, .5, 2.5), '#fff', x, 1.44, .55);
  b.add('glass', box(1.56, .85, .05), '#fff', 0, 1.5, -1.06, [.82, 0, 0]);
  for (const x of [-.8, .8]) { b.add('tail', rbox(.18, .55, .1, .04), '#fff', x, 1.0, 2.12); b.add('head', rbox(.4, .18, .1, .05), '#fff', x * .85, .74, -2.13); }
  b.add('matte', rbox(1.8, .24, .16, .05), '#23282e', 0, .42, 2.16); plate(b, .82, 2.18);
  for (const x of [-.82, .82]) for (const z of [-1.35, 1.35]) wheel(b, x, z, .35);
  b.add('redPool', flat(3, 3.4), '#fff', 0, .03, 3.2); b.add('whitePool', flat(3.4, 6), '#fff', 0, .03, -4.8);
  return b.done();
}
const boards = {};
function board(txt) {
  return boards[txt] ||= new THREE.MeshBasicMaterial({ map: canvasTex(512, 96, (g, w, h) => { g.fillStyle = '#0a0c10'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffb21a'; g.font = '800 66px Overpass, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 6); }), color: '#ffffff' });
}
export function makeBus(col, dest) {
  const b = new Build(), W = 2.28, H = 2.75, D = 9.6;
  b.add('paint', rbox(W, H, D, .2, 3), col, 0, .42 + H / 2, 0);
  b.add('paint', box(W + .02, .3, D - .5), '#f7f7f4', 0, 1.35, 0);
  for (const x of [-W / 2 - .005, W / 2 + .005]) for (let i = 0; i < 6; i++) b.add('glass', box(.03, .95, 1.32), '#fff', x, 2.25, -3.7 + i * 1.46);
  b.add('glass', rbox(1.86, .9, .06, .03), '#fff', 0, 2.1, D / 2).add('glass', rbox(2.0, 1.4, .06, .03), '#fff', 0, 2.0, -D / 2);
  b.add('matte', box(1.6, .5, .05), '#2a2f36', 0, 1.02, D / 2 + .01);
  for (let i = 0; i < 4; i++) b.add('matte', box(1.5, .04, .07), '#0f1216', 0, .86 + i * .11, D / 2 + .01);
  for (const x of [-.95, .95]) { b.add('tail', rbox(.2, .42, .08, .04), '#fff', x, 1.12, D / 2 + .01); b.add('amber', rbox(.2, .16, .08, .04), '#fff', x, 1.45, D / 2 + .01); b.add('head', rbox(.36, .24, .08, .05), '#fff', x * .82, .92, -D / 2 - .01); }
  plate(b, .68, D / 2 + .04); b.add('matte', rbox(W, .22, .2, .06), '#23282e', 0, .5, D / 2 + .02);
  b.add('matte', rbox(1.5, .26, 2.4, .1), '#e9ecee', 0, .42 + H + .1, .8);
  for (const x of [-.98, .98]) for (const z of [-3, 2.7]) wheel(b, x, z, .48);
  b.add('redPool', flat(3.4, 4), '#fff', 0, .03, 6.4); b.add('whitePool', flat(3.6, 7), '#fff', 0, .03, -8.4);
  const G = b.done(); const s = new THREE.Mesh(new THREE.PlaneGeometry(1.7, .32), board(dest)); s.position.set(0, 2.84, D / 2 + .035); G.add(s); return G;
}
export function makeMotor(col) {
  const b = new Build();
  for (const z of [-.62, .62]) { b.add('matte', new THREE.TorusGeometry(.27, .065, 8, 20), '#15181c', 0, .33, z, [0, Math.PI / 2, 0]); b.add('metal', cyl(.07, .07, .12, 8), '#ccc', 0, .33, z, [0, 0, Math.PI / 2]); }
  b.add('paint', rbox(.24, .26, .8, .08), col, 0, .66, .32).add('matte', rbox(.26, .12, .78, .05), '#1a1c20', 0, .84, .28);
  b.add('paint', rbox(.34, .56, .1, .04), col, 0, .68, -.3, [.3, 0, 0]).add('metal', cyl(.03, .03, .62), '#bbb', 0, .72, -.55, [.3, 0, 0]);
  b.add('matte', cyl(.02, .02, .66), '#222', 0, 1.02, -.42, [0, 0, Math.PI / 2]).add('head', new THREE.SphereGeometry(.1, 12, 8), '#fff', 0, .93, -.52);
  b.add('tail', rbox(.16, .1, .06, .02), '#fff', 0, .74, .75).add('metal', cyl(.045, .055, .6, 10), '#c8c8c8', .16, .36, .42, [1.45, 0, 0]);
  b.add('matte', box(.2, .16, .02), '#0c0d0f', 0, .56, .78); for (const x of [-.3, .3]) b.add('metal', cyl(.05, .05, .02, 10), '#dde', x, 1.18, -.44, [1.5, 0, 0]);
  b.add('redPool', flat(1.4, 1.8), '#fff', 0, .03, 1.5); return b.done();
}
export function makeCones() {
  const b = new Build();
  for (const x of [-.72, 0, .72]) {
    b.add('matte', rbox(.46, .06, .46, .03), '#2a2a2c', x, .03, 0).add('matte', cyl(.05, .19, .74, 18), '#ff5a14', x, .42, 0);
    b.add('metal', cyl(.108, .137, .13, 18), '#ffffff', x, .42, 0).add('metal', cyl(.07, .092, .1, 18), '#fff', x, .62, 0);
  }
  return b.done();
}
const chevron = (c1, c2) => canvasTex(256, 64, (g) => { g.fillStyle = c1; g.fillRect(0, 0, 256, 64); g.fillStyle = c2; for (let x = -64; x < 256; x += 64) { g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 32, 64); g.lineTo(x + 96, 0); g.lineTo(x + 64, 0); g.fill(); } }, { rep: [1, 1] });
const redWhite = std({ map: chevron('#ffffff', '#e2231a'), roughness: .5 }), yelBlack = std({ map: chevron('#ffc61a', '#1b1b1d'), roughness: .55 });
export function makeBarrier() {
  const b = new Build();
  for (const x of [-.85, .85]) b.add('metal', box(.07, .8, .07), '#9aa4ad', x, .4, 0).add('metal', box(.09, .06, .6), '#9aa4ad', x, .03, 0).add('amber', new THREE.SphereGeometry(.09, 12, 8), '#fff', x, .92, 0);
  const G = b.done(); for (const y of [.68, .36]) { const m = new THREE.Mesh(rbox(2.0, .24, .07, .03), redWhite); m.position.set(0, y, 0); m.castShadow = true; G.add(m); } return G;
}
export function makeHighBar() {
  const b = new Build();
  for (const x of [-1.12, 1.12]) b.add('metal', cyl(.07, .07, 3, 12), '#aeb7bf', x, 1.5, 0).add('matte', rbox(.36, .3, .36, .05), '#c9ccc8', x, .15, 0);
  for (const x of [-.7, .7]) b.add('amber', new THREE.SphereGeometry(.09, 12, 8), '#fff', x, 1.24, .1);
  const G = b.done(); const m = new THREE.Mesh(rbox(2.36, .62, .12, .04), yelBlack); m.position.y = 1.7; m.castShadow = true; G.add(m);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .5), signMat('Tunduk', { bg: '#ffc61a', fg: '#111', w: 512, h: 136, size: 92 })); s.position.set(0, 2.45, .08); G.add(s); return G;
}
export function makeBridge(L = 16, H = 1.75, R = 4.6) { // tanjakan keluli: boleh lari di atasnya
  const b = new Build(), D = L - R, zc = -L / 2 + D / 2, a = Math.atan2(H, R), rl = Math.hypot(H, R);
  b.add('metal', box(2.1, .1, D), '#7f8b96', 0, H - .05, zc).add('metal', box(2.1, .1, rl), '#8d99a4', 0, H / 2 - .04, L / 2 - R / 2, [a, 0, 0]);
  for (let i = 0; i < 9; i++) b.add('amber', box(1.7, .02, .07), '#fff', 0, H * (i + .5) / 9 + .03, L / 2 - R * (i + .5) / 9, [a, 0, 0]);
  for (let z = -L / 2 + .3; z < L / 2 - R; z += 2.4) for (const x of [-.95, .95]) b.add('metal', box(.12, H, .12), '#5d6872', x, H / 2, z);
  const G = b.done();
  for (const x of [-1.07, 1.07]) { const m = new THREE.Mesh(box(.07, .26, D), yelBlack); m.position.set(x, H - .1, zc); G.add(m); const n = new THREE.Mesh(box(.07, .26, rl), yelBlack); n.position.set(x, H / 2 - .08, L / 2 - R / 2); n.rotation.x = a; G.add(n); }
  return G;
}

/* ---------- Papan tanda ---------- */
const sigs = {};
export function signMat(txt, o = {}) {
  const k = txt + JSON.stringify(o); if (sigs[k]) return sigs[k];
  const w = o.w || 1024, h = o.h || 384;
  const map = canvasTex(w, h, (g) => {
    g.fillStyle = o.bg || '#0f56b3'; g.fillRect(0, 0, w, h); g.strokeStyle = o.fg || '#fff'; g.lineWidth = h * .035; g.beginPath(); g.roundRect(h * .05, h * .05, w - h * .1, h * .9, h * .08); g.stroke();
    const ls = txt.split('\n'); let s = o.size || 108; g.fillStyle = o.fg || '#fff'; g.textBaseline = 'middle'; g.textAlign = o.left ? 'left' : 'center';
    const mw = Math.max(...ls.map((l) => { g.font = `900 ${s}px Overpass, sans-serif`; return g.measureText(l).width; })), lim = w * (o.hex ? .68 : .86); if (mw > lim) s *= lim / mw;
    g.font = `900 ${s}px Overpass, sans-serif`; ls.forEach((l, i) => g.fillText(l, o.left ? h * .16 : w / 2, h / 2 + (i - (ls.length - 1) / 2) * s * 1.18 + s * .07));
    if (o.hex) { const x = w - h * .34, y = h / 2, r = h * .22; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(x + r * Math.cos(i * Math.PI / 3), y + r * Math.sin(i * Math.PI / 3)); g.closePath(); g.fillStyle = '#ffc61a'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#111'; g.stroke(); g.fillStyle = '#111'; g.textAlign = 'center'; g.font = `900 ${r * 1.2}px Overpass, sans-serif`; g.fillText('2', x, y + r * .09); }
  });
  const m = std({ map, roughness: .4, emissive: '#fff', emissiveMap: map, emissiveIntensity: .12 }); nightSigns.push(m); return (sigs[k] = m);
}
const nightSigns = [];
const COLG = ['#d06a00', '#0f56b3', '#a32c6c'];
const curtainTex = canvasTex(8, 256, (g) => { const r = g.createLinearGradient(0, 0, 0, 256); r.addColorStop(0, 'rgba(255,255,255,.15)'); r.addColorStop(.75, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = r; g.fillRect(0, 0, 8, 256); });
export function makeGate() {
  const b = new Build();
  for (const x of [-4.7, 4.7]) b.add('metal', rbox(.42, 6.4, .42, .06), '#cfd6dc', x, 3.2, 0).add('matte', rbox(.9, .5, .9, .08), '#b9bfc3', x, .25, 0);
  for (const y of [6.3, 5.5]) for (const z of [-.25, .25]) b.add('metal', box(9.6, .12, .12), '#dfe5ea', 0, y, z);
  for (let i = 0; i < 12; i++) b.add('metal', box(.07, 1.1, .07), '#dfe5ea', -4.4 + i * .8, 5.9, .25, [0, 0, i % 2 ? .75 : -.75]);
  for (let i = -1; i < 2; i++) b.add('lamp', rbox(1.6, .08, .16, .03), '#fff', i * LW, 6.52, .5);
  const G = b.done(); G.panes = []; G.signs = [];
  for (let i = 0; i < 3; i++) {
    const s = new THREE.Mesh(new RoundedBoxGeometry(2.36, 1.2, .1, 2, .05), std({ color: '#fff' })); s.position.set((i - 1) * LW, 4.75, .32); s.castShadow = true;
    const f = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.15), signMat('-', { bg: COLG[i], w: 512, h: 256, size: 84 })); f.position.z = .056; s.add(f); G.add(s); G.signs.push(f);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(LW - .1, 4.1), new THREE.MeshBasicMaterial({ map: curtainTex, color: COLG[i], transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    p.material.color.multiplyScalar(1.7); p.position.set((i - 1) * LW, 2.05, 0); G.add(p); G.panes.push(p);
  }
  G.label = (ls) => ls.forEach((t, i) => { const parts = t.split(' '); G.signs[i].material = signMat(parts.length > 1 && t.length > 9 ? parts[0] + '\n' + parts.slice(1).join(' ') : t, { bg: COLG[i], w: 512, h: 256, size: 84 }); G.panes[i].material.opacity = .75; G.panes[i].scale.set(1, 1, 1); });
  return G;
}

/* ---------- Tumbuhan & bandar ---------- */
function tree(b, x, z, s, r) {
  b.add('matte', cyl(.16, .3, 3.4, 8), '#6b4c35', x, 1.6 * s, z, [0, 0, (r() - .5) * .1], s);
  for (let i = 0; i < 3; i++) b.add('matte', cyl(.07, .13, 2, 6), '#6b4c35', x + (r() - .5) * s, 3.4 * s, z + (r() - .5) * s, [(r() - .5) * 1.2, 0, (r() - .5) * 1.2], s);
  const base = C('#2f7d3a').offsetHSL((r() - .5) * .05, 0, (r() - .5) * .05), top = base.clone().offsetHSL(-.05, .06, .15);
  for (let i = 0; i < 7; i++) {
    const g = new THREE.IcosahedronGeometry(1, 3), P = g.attributes.position, v = new THREE.Vector3(), k = r() * 9;
    for (let j = 0; j < P.count; j++) { v.fromBufferAttribute(P, j); const n = 1 + .16 * Math.sin(v.x * 5 + k) * Math.sin(v.y * 6 + k * 2) + .1 * Math.sin(v.z * 9 + k); P.setXYZ(j, v.x * n, v.y * n, v.z * n); g.attributes.normal.setXYZ(j, v.x, v.y, v.z); }
    const a = i / 6 * Math.PI * 2, R = i ? 1.35 : 0;
    b.add('leaf', g, (p) => base.clone().lerp(top, THREE.MathUtils.clamp(p.y * .5 + .45, 0, 1)), x + Math.cos(a) * R * s, (4.5 + (i ? r() * .5 : .8)) * s, z + Math.sin(a) * R * s, [0, r() * 6, 0], [1.35 * s, .95 * s, 1.35 * s]);
  }
}
function palm(b, x, z, h, r) {
  const n = 7, lean = (r() - .5) * .9; for (let i = 0; i < n; i++) { const t = i / n; b.add('matte', cyl(.13, .17, h / n + .08, 9), i % 2 ? '#9b8160' : '#87704f', x + lean * t * t, h * (t + .5 / n), z); }
  const X = x + lean, dark = C('#1f6b35'), lite = C('#7cc04b');
  for (let i = 0; i < 13; i++) {
    const g = new THREE.PlaneGeometry(.62, 3, 2, 7).translate(0, 1.5, 0), P = g.attributes.position, up = i > 8 ? .75 : 0, droop = 1.7 + r() * .5;
    for (let j = 0; j < P.count; j++) { const px = P.getX(j), t = P.getY(j) / 3, w = Math.sin(Math.PI * Math.min(1, t * .92 + .08)) * .95 + .08; P.setXYZ(j, px * w, .15 + Math.sin(t * 1.4) * (1 + up) - t * t * droop - Math.abs(px) * w * .55, t * (2.7 - up)); } g.computeVertexNormals();
    b.add('leaf', g, (p) => dark.clone().lerp(lite, THREE.MathUtils.clamp(p.z / 3, 0, 1) * .8), X, h, z, [0, i * 2.4, 0]);
  }
  for (let i = 0; i < 4; i++) b.add('matte', new THREE.SphereGeometry(.15, 8, 6), '#c7a13a', X + Math.cos(i * 1.6) * .22, h - .12, z + Math.sin(i * 1.6) * .22);
}
function bush(b, x, z, s, r, flower) {
  const g0 = C('#2d7a3b'), g1 = C('#69ad4c'), f = C(flower);
  for (let i = 0; i < 3; i++) { const k = r() * 9; b.add('leaf', new THREE.IcosahedronGeometry(1, 5), (p) => (Math.sin(p.x * 17 + k) * Math.sin(p.y * 19 + k) * Math.sin(p.z * 18) > .2 && p.y > -.2 ? f : g0.clone().lerp(g1, p.y * .5 + .5)), x + (r() - .5) * .5, .42 * s, z + (i - 1) * .75 * s, [0, k, 0], [.62 * s, .55 * s, .72 * s]); }
}
const WIN = [];
function winTex(style) {
  const r = rnd(style * 77 + 5), wall = ['#e9e2d3', '#cfdbe4', '#f0cdb0', '#dcdfe2'][style], cols = 6, rows = 8, lit = [];
  const draw = (e) => (g) => {
    g.fillStyle = e ? '#000' : wall; g.fillRect(0, 0, 384, 512);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const i = y * cols + x; if (lit[i] === undefined) lit[i] = r() < .48 ? ['#ffdf9e', '#ffeec9', '#bfe1ff', '#ffc979'][Math.floor(r() * 4)] : 0;
      const X = x * 64 + 10, Y = y * 64 + 12;
      if (e) { if (lit[i]) { g.fillStyle = lit[i]; g.fillRect(X, Y, 44, 38); } } else { const q = g.createLinearGradient(0, Y, 0, Y + 38); q.addColorStop(0, '#7fa9c4'); q.addColorStop(1, '#2d465a'); g.fillStyle = q; g.fillRect(X, Y, 44, 38); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(X + 21, Y, 2, 38); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(X - 3, Y + 39, 50, 4); }
    }
    if (!e) { g.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < rows; y++) g.fillRect(0, y * 64, 384, 3); }
  };
  const map = canvasTex(384, 512, draw(false), { rep: [1, 1] }), em = canvasTex(384, 512, draw(true), { rep: [1, 1] });
  const m = std({ map, emissiveMap: em, emissive: '#ffffff', emissiveIntensity: 0, roughness: .7 }); WIN.push(m); return m;
}
const winMats = [0, 1, 2, 3].map(winTex);
function building(G, b, x, z, w, h, d, style) {
  const g = box(w, h, d).translate(0, h / 2, 0), uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const wide = Math.abs(n.getX(i)) > .5 ? d : w; if (Math.abs(n.getY(i)) > .5) uv.setXY(i, 0, .002); else uv.setXY(i, Math.round(uv.getX(i) * wide / 2.4) / 6, Math.round(uv.getY(i) * h / 2.9) / 8); }
  const m = new THREE.Mesh(g, winMats[style]); m.position.set(x, 0, z); m.receiveShadow = true; G.add(m);
  b.add('matte', box(w + .4, .5, d + .4), ['#b65b3a', '#8fa3b3', '#c97f52', '#9aa0a6'][style], x, h + .2, z).add('matte', box(w * .3, 1.4, d * .3), '#c6c9cb', x + w * .15, h + 1, z);
  if (h < 14) b.add('matte', box(w + 1.6, .25, d + 1.6), ['#d8433a', '#2a7fc4', '#1a9a91', '#e6a21f'][style], x, 3.1, z);
}
const billTex = [['Baca perlahan,\njangan gopoh', '#0e8f86'], ['Selamat datang\nke Shah Alam', '#5b3fa8'], ['Jom mengaji\nhari ini', '#d0447f']];
function segment(k) {
  const r = rnd(k * 991 + 17), b = new Build(), G = new THREE.Group(), H = SEG / 2;
  // pagar besi kiri dan penghadang konkrit kanan
  for (let z = -H; z < H; z += 2) b.add('metal', box(.09, .8, .12), '#8b949c', -5.25, .4, z);
  b.add('metal', new THREE.CylinderGeometry(.17, .17, SEG, 6, 1).rotateX(Math.PI / 2), '#c3cad0', -5.14, .66, 0, [0, 0, 0], [.35, 1, 1]);
  b.add('matte', new THREE.ExtrudeGeometry(new THREE.Shape([[-.34, 0], [-.28, .18], [-.12, .4], [-.09, .86], [.09, .86], [.12, .4], [.28, .18], [.34, 0]].map((p) => new THREE.Vector2(...p))), { depth: SEG, bevelEnabled: false }).translate(0, 0, -H), '#d3d2cb', 5.35, 0, 0);
  for (let z = -H + 2; z < H; z += 4) b.add('amber', box(.03, .08, .14), '#fff', 5.2, .62, z).add('amber', box(.02, .08, .14), '#fff', -5.07, .7, z);
  for (let z = -H + 1.5; z < H; z += 3) bush(b, 6.45, z + r(), .95 + r() * .3, r, ['#e8408c', '#ff7ab0', '#ff8f3a', '#f2f2f2'][Math.floor(r() * 4)]);
  b.add('matte', box(1.8, .3, SEG), '#7d6a4c', 6.45, .1, 0);
  // tiang lampu berkembar di tengah
  for (const z of [-H / 2, H / 2]) {
    b.add('metal', cyl(.08, .14, 8.6, 10), '#b9c1c8', 6.45, 4.3, z);
    for (const s of [-1, 1]) { b.add('metal', cyl(.05, .06, 2.7, 8), '#b9c1c8', 6.45 + s * 1.25, 8.75, z, [0, 0, s * 1.35]); b.add('metal', rbox(.95, .13, .34, .05), '#dfe4e8', 6.45 + s * 2.85, 9.02, z).add('lamp', box(.8, .05, .26), '#fff', 6.45 + s * 2.85, 8.94, z); b.add('pool', flat(9, 15), '#fff', 6.45 + s * 4.6, .05, z); b.add('pool', new THREE.PlaneGeometry(2.2, 2.2), '#fff', 6.45 + s * 2.85, 8.95, z + .3); }
  }
  // pelita malam sepanjang pagar
  for (let z = -H + 1; z < H; z += 4) { b.add('matte', cyl(.02, .02, .62, 5), '#7a5b36', -5.5, 1.06, z).add('metal', cyl(.07, .05, .12, 8), '#b98a3a', -5.5, 1.42, z); b.add('flame', new THREE.SphereGeometry(.055, 8, 6), '#fff', -5.5, 1.56, z, [0, 0, 0], [1, 1.8, 1]); b.add('pool', new THREE.PlaneGeometry(.9, .9), '#fff', -5.5, 1.56, z + .02); }
  // pokok
  for (let z = -H + 3; z < H; z += 8) { if (r() < .62) tree(b, -9.4 - r() * 3, z + r() * 3, .9 + r() * .35, r); else palm(b, -8.6 - r() * 2.5, z + r() * 3, 5 + r() * 2.2, r); if (r() < .8) tree(b, -15 - r() * 4, z + r() * 5, 1.1 + r() * .5, r); }
  for (let z = -H + 4; z < H; z += 12) palm(b, 17.2, z, 5.2 + r() * 1.5, r);
  for (let i = 0; i < 8; i++) bush(b, -6.8 - r() * 2, -H + r() * SEG, .7 + r() * .4, r, r() < .5 ? '#f3d14a' : '#e8408c');
  // bangunan
  for (let z = -H + 7; z < H - 4; z += 14) { building(G, b, -28 - r() * 8, z, 10 + r() * 4, r() < .55 ? 9 + Math.floor(r() * 2) * 2.9 : 20 + r() * 20, 11, Math.floor(r() * 4)); if (r() < .8) building(G, b, 40 + r() * 12, z, 11, 14 + r() * 30, 12, Math.floor(r() * 4)); }
  // jejambat LRT
  b.add('matte', box(4.2, .7, SEG), '#cfd2d1', 24, 8.4, 0).add('matte', box(.22, 1, SEG), '#e2e4e2', 21.95, 9.1, 0).add('matte', box(.22, 1, SEG), '#e2e4e2', 26.05, 9.1, 0);
  for (const z of [-H / 2, H / 2]) b.add('matte', cyl(.75, .85, 8, 14), '#c4c8c7', 24, 4, z).add('matte', rbox(3.6, .9, 1.7, .2), '#c4c8c7', 24, 7.7, z);
  // gantri lebuh raya / papan iklan
  if (k % 3 === 0) {
    b.add('metal', cyl(.13, .17, 6.8, 12), '#b9c1c8', -5.9, 3.4, 0).add('metal', cyl(.13, .17, 6.8, 12), '#b9c1c8', 5.35, 3.4, 0).add('metal', box(11.4, .16, .16), '#b9c1c8', -.3, 6.7, 0).add('metal', box(11.4, .16, .16), '#b9c1c8', -.3, 5.9, 0);
    for (const [t, x, o] of [['Shah Alam\nKlang', -2.5, { hex: 1, left: 1 }], ['Batu Tiga\nSubang Jaya', 2.2, { left: 1 }]]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 1.62), signMat(t, o)); s.position.set(x, 6.3, .14); G.add(s); b.add('metal', box(4.36, 1.68, .06), '#9aa4ad', x, 6.3, .08); }
  } else {
    const [t, c] = billTex[k % 3]; b.add('metal', cyl(.16, .2, 7, 10), '#8b949c', -10.2, 3.5, -4).add('metal', box(6.4, 3.4, .2), '#d9dee2', -10.2, 7.4, -4.02);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(6.1, 3.1), signMat(t, { bg: c, h: 520, size: 130 })); s.position.set(-10.2, 7.4, -3.9); s.rotation.y = 0; G.add(s);
  }
  G.add(...b.done().children); return G;
}

/* ---------- Masjid Sultan Salahuddin Abdul Aziz Shah ---------- */
function makeMosque() {
  const G = new THREE.Group(), b = new Build(), blue = '#2f74c0';
  const lat = canvasTex(1024, 512, (g, w, h) => {
    const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#3f8ad6'); q.addColorStop(1, '#1f5fae'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(235,246,255,.92)'; g.lineWidth = 5; for (let i = -8; i <= 24; i++) for (const s of [-1, 1]) { g.beginPath(); for (let y = 0; y <= h; y += 8) { const t = y / h, x = (i + .5) * w / 16 + s * t * w / 8; y ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    g.lineWidth = 3; for (let y = 64; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(0, h - 26, w, 26);
  });
  M.dome = std({ map: lat, roughness: .3, metalness: .25, emissive: '#5fa8ff', emissiveMap: lat, emissiveIntensity: 0 });
  M.white = std({ vertexColors: true, roughness: .6, emissive: '#cfe3ff', emissiveIntensity: 0 });
  const pts = []; for (let i = 0; i <= 30; i++) { const t = i / 30, a = t * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(.02, 17 * Math.cos(a) ** .82 * (1 + .1 * Math.sin(t * Math.PI))), 22 * Math.sin(a) ** 1.05 + (t > .85 ? (t - .85) * 16 : 0))); }
  const dome = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), M.dome); dome.position.y = 17; G.add(dome);
  b.add('white', cyl(17.6, 18.4, 5, 48), '#f3f6fa', 0, 14.6, 0).add('white', cyl(17.9, 17.9, .9, 48), blue, 0, 17, 0).add('white', box(58, 9, 40), '#eef3f8', 0, 7.6, 0).add('white', box(60, 1.1, 42), blue, 0, 12.4, 0).add('white', box(74, 4, 52), '#e6edf4', 0, 2, 0);
  const arch = new THREE.Shape(); arch.moveTo(-1.1, 0).lineTo(-1.1, 3.4).quadraticCurveTo(-1, 5, 0, 5.8).quadraticCurveTo(1, 5, 1.1, 3.4).lineTo(1.1, 0);
  for (let i = -8; i <= 8; i++) b.add('white', new THREE.ShapeGeometry(arch, 6), '#3a6ea8', i * 3.3, 4.6, 20.1);
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; b.add('white', box(1.2, 2.6, .3), '#3a6ea8', Math.sin(a) * 18, 14.6, Math.cos(a) * 18, [0, a, 0]); }
  for (const x of [-40, 40]) for (const z of [-20, 14]) {
    b.add('white', cyl(1.7, 2.3, 58, 8), '#f4f7fb', x, 29, z).add('white', cyl(2.9, 2.2, 1.6, 16), '#dfe9f3', x, 38, z).add('white', cyl(2.9, 2.0, 1.6, 16), '#dfe9f3', x, 55, z).add('white', cyl(1.5, 1.6, 7, 16), '#f4f7fb', x, 60, z).add('white', new THREE.ConeGeometry(1.75, 17, 16), blue, x, 71.5, z);
    b.add('lamp', new THREE.SphereGeometry(.7, 10, 8), '#fff', x, 81, z);
  }
  b.add('lamp', new THREE.TorusGeometry(1.4, .28, 8, 24, 4.6), '#fff', 0, 45.4, 0, [0, 0, .9]).add('lamp', cyl(.16, .16, 4, 6), '#fff', 0, 42, 0);
  G.add(...b.done(false, false).children); for (const m of [M.dome, M.white]) m.fog = false; G.traverse((o) => { if (o.material === M.lamp) o.material = M.lampFar = new THREE.MeshBasicMaterial({ fog: false }); }); return G;
}

/* ---------- Langit ---------- */
const SKY_F = `
varying vec3 vD; uniform vec3 top, mid, hor, sunC, cloudC, sunD; uniform float night, t;
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float ns(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a=.5, s=0.; for(int i=0;i<5;i++){ s+=a*ns(p); p=p*2.03+17.; a*=.5; } return s; }
void main(){
  vec3 d = normalize(vD); float y = max(d.y, 0.);
  vec3 c = mix(hor, mid, smoothstep(0., .17, y)); c = mix(c, top, smoothstep(.1, .62, y));
  float s = max(dot(d, normalize(sunD)), 0.);
  c += sunC * (pow(s, 6.) * .20 + pow(s, 48.) * .42) * (1. - night * .75);
  if (night < .9) c += sunC * smoothstep(.9988, .9994, s) * 14.;
  vec2 q = d.xz / (y + .16) * 1.15 + vec2(t * .008, t * .003);
  float n = fbm(q), m = fbm(q + normalize(sunD).xz * .22);
  float cv = smoothstep(.47, .78, n) * smoothstep(.015, .16, y);
  vec3 cc = mix(cloudC * .62 + mid * .2, cloudC, clamp((n - m) * 3.2 + .62, 0., 1.)) + sunC * pow(s, 10.) * .5 * (1. - night);
  c = mix(c, cc, cv * mix(.9, .45, night));
  if (night > .3) {
    vec2 g = d.xy / (abs(d.z) + .25) * 60.; vec2 id = floor(g); float r = h2(id);
    float st = smoothstep(.16, .0, length(fract(g) - .5)) * step(.955, r) * (.6 + .4 * sin(t * 2. + r * 90.));
    c += vec3(.9,.95,1.) * st * (night - .3) * 1.8 * (1. - cv) * smoothstep(.03,.2,y);
    vec3 md = normalize(vec3(.26, .40, -1.)); float a = dot(d, md);
    float disc = smoothstep(.99895, .9991, a) * (1. - smoothstep(.9988, .9990, dot(d, normalize(md + vec3(.017, .010, 0.)))));
    c += (vec3(1., .95, .8) * disc * 2.6 + vec3(.5, .6, .9) * pow(max(a, 0.), 160.) * .35) * night;
  }
  gl_FragColor = vec4(c, 1.);
}`;

/* Suasana ikut jarak: petang, senja, malam, subuh, siang */
const PH = [
  { top: '#1667c4', mid: '#5cb0ec', hor: '#ffd9a0', sun: '#ffbf73', si: 4.6, dir: [.55, .42, -1], hs: '#bfe0ff', hg: '#a98f5f', hi: 1.15, fill: 1.25, fog: '#efcfa6', night: 0, exp: 1.0, cloud: '#fff4e2' },
  { top: '#3c3f92', mid: '#e27a9c', hor: '#ff9d55', sun: '#ff8142', si: 4.0, dir: [.42, .2, -1], hs: '#c3a2e6', hg: '#8a5a55', hi: 1.05, fill: 1.05, fog: '#ec9674', night: .4, exp: 1.0, cloud: '#ffb39a' },
  { top: '#060b26', mid: '#12275f', hor: '#2f4f92', sun: '#a9c0ff', si: 1.5, dir: [.35, .7, -.6], hs: '#5e7fd6', hg: '#33304f', hi: 1.1, fill: .75, fog: '#22396e', night: 1, exp: 1.12, cloud: '#3a4f8c' },
  { top: '#5c80c9', mid: '#f3bccb', hor: '#ffe2b4', sun: '#ffd0a2', si: 3.4, dir: [-.6, .3, -1], hs: '#d3d2f4', hg: '#97816c', hi: 1.1, fill: 1.1, fog: '#f2cdbd', night: .12, exp: 1.0, cloud: '#ffe6e2' },
  { top: '#1c78d2', mid: '#6fbdf0', hor: '#dcf2fb', sun: '#fff2dc', si: 4.0, dir: [.55, 1.1, .3], hs: '#d6ecff', hg: '#8fa173', hi: 1.2, fill: .7, fog: '#cde8f5', night: 0, exp: .95, cloud: '#ffffff' },
].map((p) => { for (const k of ['top', 'mid', 'hor', 'sun', 'hs', 'hg', 'fog', 'cloud']) p[k] = C(p[k]); p.dir = new THREE.Vector3(...p.dir).normalize(); return p; });
const PLEN = 620;

export class World {
  constructor(scene, renderer, shadowSize) {
    this.scene = scene; this.now = {}; this.scroll = 0;
    scene.fog = new THREE.Fog('#fff', 70, 250);
    const u = (this.su = { top: { value: C('#fff') }, mid: { value: C('#fff') }, hor: { value: C('#fff') }, sunC: { value: C('#fff') }, cloudC: { value: C('#fff') }, sunD: { value: new THREE.Vector3() }, night: { value: 0 }, t: { value: 0 } });
    const skyM = new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }', fragmentShader: SKY_F, side: THREE.BackSide, depthWrite: false, depthTest: true });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), skyM); this.sky.frustumCulled = false; this.sky.renderOrder = -1; scene.add(this.sky);
    this.sun = new THREE.DirectionalLight('#fff', 3); this.sun.castShadow = true; const s = this.sun.shadow; s.mapSize.set(shadowSize, shadowSize); Object.assign(s.camera, { left: -17, right: 17, top: 30, bottom: -14, near: 1, far: 130 }); s.bias = -.0006; s.normalBias = .05; s.radius = 3;
    this.sun.target.position.set(0, 0, -13); this.hemi = new THREE.HemisphereLight('#fff', '#888', 1); this.fill = new THREE.DirectionalLight('#fff2e2', 1); this.fill.position.set(-3, 6, 12); this.near = new THREE.PointLight('#ffc27a', 0, 14, 1.6); this.near.position.set(1.5, 4.5, 1);
    scene.add(this.sun, this.sun.target, this.hemi, this.fill, this.near);
    // peta persekitaran bagi setiap suasana
    const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene(), ball = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 16), new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: SKY_F, side: THREE.BackSide }));
    es.add(ball); const fl = new THREE.Mesh(new THREE.CircleGeometry(9, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#777' })); fl.position.y = -1; es.add(fl);
    this.envs = PH.map((p) => { this.apply(p, p, 0); fl.material.color.copy(p.fog).multiplyScalar(.4); return pm.fromScene(es, .02).texture; });
    this.road(); this.segs = []; const vs = [0, 1, 2].map(segment);
    for (let i = 0; i < NSEG; i++) { const g = vs[i % 3].clone(); g.position.z = 24 - i * SEG; scene.add(g); this.segs.push(g); }
    this.mosque = makeMosque(); scene.add(this.mosque); this.train(); this.traffic(); this.wau();
    this.setTime(0);
  }
  road() {
    const asphalt = (g, w, h, seed) => { const r = rnd(seed); g.fillStyle = '#59606b'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { const v = 60 + r() * 75; g.fillStyle = `rgba(${v},${v + 4},${v + 12},.5)`; g.fillRect(r() * w, r() * h, 1.6, 1.6); } };
    const W = 10.7, px = (x) => (x + W / 2) / W * 1024;
    const tex = canvasTex(1024, 1024, (g, w, h) => {
      asphalt(g, w, h, 5); for (let l = -1; l <= 1; l++) for (const s of [-.62, .62]) { const x = px(l * LW + s), q = g.createLinearGradient(x - 34, 0, x + 34, 0); q.addColorStop(0, 'rgba(20,24,30,0)'); q.addColorStop(.5, 'rgba(20,24,30,.26)'); q.addColorStop(1, 'rgba(20,24,30,0)'); g.fillStyle = q; g.fillRect(x - 34, 0, 68, h); }
      g.strokeStyle = 'rgba(25,28,34,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(px(-2), 0); g.bezierCurveTo(px(-1.6), 300, px(-2.6), 600, px(-2), 1024); g.stroke();
      g.fillStyle = 'rgba(38,42,50,.2)'; g.fillRect(px(1.6), 620, 170, 210);
      g.fillStyle = '#f4f5f2'; for (const x of [-LW / 2, LW / 2]) g.fillRect(px(x) - 7, 120, 14, 420);
      g.fillStyle = '#ffc61a'; for (const x of [-4.05, 4.05]) g.fillRect(px(x) - 8, 0, 16, h);
    }, { rep: [1, 24] });
    this.roadTex = tex; const seg = (w, l, m, x, y) => { const g = new THREE.PlaneGeometry(w, l, 1, 70).rotateX(-Math.PI / 2), o = new THREE.Mesh(g, m); o.position.set(x, y, -l / 2 + 24); o.receiveShadow = true; this.scene.add(o); return o; };
    this.roadMat = std({ map: tex, roughness: .72, metalness: .05, bumpMap: tex, bumpScale: .6 }); seg(W, 288, this.roadMat, 0, 0);
    this.oppTex = canvasTex(512, 512, (g, w, h) => { asphalt(g, w, h, 9); g.fillStyle = '#f4f5f2'; for (const x of [w / 3, w * 2 / 3]) g.fillRect(x - 5, 60, 10, 210); g.fillStyle = '#ffc61a'; g.fillRect(8, 0, 9, h); g.fillRect(w - 17, 0, 9, h); }, { rep: [1, 24] }); seg(8.4, 288, std({ map: this.oppTex, roughness: .72 }), 11.6, .01);
    const gr = canvasTex(512, 512, (g, w, h) => { const r = rnd(3); g.fillStyle = '#5a9a45'; g.fillRect(0, 0, w, h); for (let i = 0; i < 15000; i++) { g.fillStyle = `hsla(${88 + r() * 30},${38 + r() * 22}%,${24 + r() * 26}%,.55)`; g.fillRect(r() * w, r() * h, 1.6, 3 + r() * 5); } }, { rep: [22, 48] }); this.grass = gr;
    const m = std({ map: gr, roughness: 1 }), a = seg(130, 288, m, 0, -.06); a.geometry.dispose(); a.geometry = new THREE.PlaneGeometry(130, 288, 16, 70).rotateX(-Math.PI / 2);
  }
  train() {
    const b = new Build(); for (let i = 0; i < 3; i++) { const z = i * 12.6; b.add('paint', rbox(2.7, 2.9, 12.2, .35, 3), '#f5f7f9', 24, 10.9, z).add('paint', box(2.74, .32, 11.6), '#e2231a', 24, 10.0, z).add('paint', box(2.74, .16, 11.6), '#0f56b3', 24, 9.7, z); for (let j = 0; j < 5; j++) b.add('head', box(2.75, .95, 1.5), '#fff', 24, 11.35, z - 4.4 + j * 2.2); }
    b.add('glass', rbox(2.2, 1.2, .1, .05), '#fff', 24, 11.3, 31.4).add('head', rbox(.4, .2, .1, .04), '#fff', 23.2, 10, 31.4).add('head', rbox(.4, .2, .1, .04), '#fff', 24.8, 10, 31.4);
    this.lrt = b.done(false); this.lrt.position.z = -260; this.scene.add(this.lrt);
  }
  traffic() {
    const cs = ['#f2f4f5', '#2266c4', '#23272c', '#d63a30', '#c3c9ce', '#e8b321', '#2f8f78']; this.opp = [];
    for (let i = 0; i < 9; i++) { const g = i % 5 === 3 ? makeBus('#1f6fc0', 'KUALA LUMPUR') : i % 3 ? makeCar(cs[i % 7]) : makeVan(cs[(i + 2) % 7]); g.rotation.y = Math.PI; g.position.set(9 + (i % 3) * 2.6, 0, -i * 30); g.traverse((o) => { o.castShadow = false; }); g.v = 11 + (i % 3) * 2; this.scene.add(g); this.opp.push(g); }
  }
  wau() { // wau bulan
    const t = canvasTex(256, 256, (g) => { g.translate(128, 128); g.fillStyle = '#e2231a'; g.beginPath(); g.ellipse(0, -36, 116, 46, 0, 0, 7); g.fill(); g.fillStyle = '#ffc61a'; g.beginPath(); g.ellipse(0, -36, 88, 30, 0, 0, 7); g.fill(); g.fillStyle = '#5b3fa8'; for (let i = -3; i < 4; i++) { g.beginPath(); g.arc(i * 23, -36, 9, 0, 7); g.fill(); } g.fillStyle = '#0e8f86'; g.beginPath(); g.moveTo(-7, -20); g.lineTo(7, -20); g.lineTo(5, 40); g.lineTo(-5, 40); g.fill(); g.strokeStyle = '#e2231a'; g.lineWidth = 24; g.beginPath(); g.arc(0, 48, 52, .25, Math.PI - .25); g.stroke(); g.strokeStyle = '#ffc61a'; g.lineWidth = 6; g.beginPath(); g.arc(0, 48, 52, .3, Math.PI - .3); g.stroke(); });
    this.waus = [[-13, 17, -62], [9, 22, -84]].map((p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide, alphaTest: .4 })); m.position.set(...p); m.home = p; this.scene.add(m); return m; });
  }
  apply(a, b, k) {
    const n = this.now, mix = (x) => (n[x] = n[x] || C('#fff')).copy(a[x]).lerp(b[x], k), num = (x) => (n[x] = a[x] + (b[x] - a[x]) * k);
    ['top', 'mid', 'hor', 'sun', 'hs', 'hg', 'fog', 'cloud'].forEach(mix);['si', 'hi', 'fill', 'night', 'exp'].forEach(num); (n.dir = n.dir || new THREE.Vector3()).copy(a.dir).lerp(b.dir, k).normalize();
    const u = this.su; u.top.value.copy(n.top); u.mid.value.copy(n.mid); u.hor.value.copy(n.hor); u.sunC.value.copy(n.sun); u.cloudC.value.copy(n.cloud); u.sunD.value.copy(n.dir); u.night.value = n.night;
  }
  setTime(dist) {
    const p = dist / PLEN, i = Math.floor(p) % 5, f = p % 1, k = THREE.MathUtils.smoothstep(f, .5, 1), j = (i + 1) % 5; this.apply(PH[i], PH[j], k); const n = this.now, S = this.scene;
    S.environment = this.envs[k < .5 ? i : j]; S.environmentIntensity = .55; S.fog.color.copy(n.fog); this.sun.color.copy(n.sun); this.sun.intensity = n.si; this.sun.position.copy(n.dir).multiplyScalar(60).add(this.sun.target.position); this.hemi.color.copy(n.hs); this.hemi.groundColor.copy(n.hg); this.hemi.intensity = n.hi; this.fill.intensity = n.fill;
    const g = n.night; M.lamp.color.set('#ffd9a0').multiplyScalar(.8 + g * 3.2); M.flame.color.set('#ffac3d').multiplyScalar(.7 + g * 4); M.tail.color.set('#ff2414').multiplyScalar(1.1 + g * 1.7); M.head.color.set('#fff0d2').multiplyScalar(.8 + g * 2.4); M.amber.color.set('#ffa51f').multiplyScalar(1 + g * 1.3);
    M.pool.opacity = g * .42; if (M.lampFar) { M.lampFar.color.set('#ffe2a8').multiplyScalar(.9 + g * 3); const a = .72 - g * .12; M.dome.color.setRGB(a, a, a).lerp(n.fog, .22); M.white.color.setRGB(a, a, a).lerp(n.fog, .3); } M.redPool.opacity = .1 + g * .45; M.whitePool.opacity = g * .35; WIN.forEach((m) => { m.emissiveIntensity = g * 1.15; }); nightSigns.forEach((m) => { m.emissiveIntensity = .12 + g * .5; }); if (M.dome) { M.dome.emissiveIntensity = g * .55; M.white.emissiveIntensity = g * .42; }
    this.near.intensity = g * 13; this.roadMat.roughness = .72 - g * .3;
  }
  resize(aspect) { this.mosque.position.set(aspect < 1 ? -24 : -27, 14, -196); this.mosque.scale.setScalar(aspect < 1 ? .62 : .74); this.mosque.rotation.y = aspect < 1 ? .1 : .26; }
  update(dt, move, t) {
    U.time.value = t; this.su.t.value = t; this.scroll += move;
    this.roadTex.offset.y = this.oppTex.offset.y = (this.scroll / 12) % 1; this.grass.offset.y = (this.scroll / 6) % 1;
    for (const s of this.segs) { s.position.z += move; if (s.position.z > 24 + SEG) s.position.z -= NSEG * SEG; }
    for (const o of this.opp) { o.position.z += move + o.v * dt; if (o.position.z > 24) o.position.z -= 270; }
    this.lrt.position.z += dt * 17 + move * .5; if (this.lrt.position.z > 90) this.lrt.position.z = -420;
    this.waus.forEach((w, i) => { w.position.x = w.home[0] + Math.sin(t * .5 + i * 2) * 2.2; w.position.y = w.home[1] + Math.sin(t * .9 + i) * 1.1; w.rotation.z = Math.sin(t * .8 + i) * .28; w.rotation.x = -.25 + Math.sin(t * 1.4) * .08; });
  }
}

/* ---------- Garisan penamat ---------- */
export function makeFinish() {
  const b = new Build(); for (const x of [-4.6, 4.6]) { b.add('metal', cyl(.16, .2, 6.6, 14), '#f2f5f8', x, 3.3, 0).add('matte', rbox(1, .5, 1, .1), '#0a2f6b', x, .25, 0).add('lamp', new THREE.SphereGeometry(.26, 16, 12), '#fff', x, 6.75, 0); }
  for (let i = 0; i < 22; i++) { const f = i / 21, x = -4.4 + f * 8.8; b.add('matte', new THREE.ConeGeometry(.17, .42, 4), ['#ffc61a', '#e2231a', '#0e8f86', '#d9559b'][i % 4], x, 4.55 - Math.sin(f * Math.PI) * .5, .1, [Math.PI, 0, 0], [1, 1, .25]); }
  const G = b.done(), s = new THREE.Mesh(new RoundedBoxGeometry(9.2, 1.5, .14, 2, .06), std({ color: '#ffffff' })); s.position.y = 6.15; s.castShadow = true; G.add(s);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.35), signMat('Tamat', { bg: '#0e8f86', w: 1536, h: 230, size: 170 })); f.position.set(0, 6.15, .08); G.add(f);
  const ck = canvasTex(512, 128, (g) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 16; x++) { g.fillStyle = (x + y) % 2 ? '#15181c' : '#ffffff'; g.fillRect(x * 32, y * 32, 32, 32); } }); const l = new THREE.Mesh(new THREE.PlaneGeometry(8, 2).rotateX(-Math.PI / 2), std({ map: ck, roughness: .7 })); l.position.y = .025; l.receiveShadow = true; G.add(l);
  return G;
}
