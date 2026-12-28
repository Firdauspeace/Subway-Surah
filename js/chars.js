// Adam dan Hawa: model, rangka dan animasi.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTex } from './world.js';

const std = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .72, sheen: .5, sheenRoughness: .5, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#fff'), .5), ...o });
const mesh = (g, m, p, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
const grp = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
const lathe = (pts, n = 32) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map((p) => new THREE.Vector2(...p))).getPoints(22), n);
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 16);
const sph = (r, a = 24, b = 18) => new THREE.SphereGeometry(r, a, b);

const songket = () => canvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#5c2166'; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#f0c14a'; g.lineWidth = 3;
  for (let y = 0; y < 5; y++) for (let x = 0; x < 17; x++) { const X = x * 32 + (y % 2) * 16, Y = 30 + y * 40; g.beginPath(); g.moveTo(X, Y - 13); g.lineTo(X + 10, Y); g.lineTo(X, Y + 13); g.lineTo(X - 10, Y); g.closePath(); g.stroke(); g.beginPath(); g.arc(X, Y, 3.4, 0, 7); g.fill(); }
  g.fillRect(0, 236, w, 9); g.fillRect(0, 222, w, 4); g.fillRect(0, 6, w, 5);
}, { rep: [1, 1] });
const bunga = (bg, a, b) => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) { const X = x * 86 + (y % 2) * 43 + 22, Y = y * 102 + 48; g.fillStyle = a; for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(X + Math.cos(i * 1.257) * 12, Y + Math.sin(i * 1.257) * 12, 10, 7, i * 1.257, 0, 7); g.fill(); } g.fillStyle = b; g.beginPath(); g.arc(X, Y, 6, 0, 7); g.fill(); }
}, { rep: [1, 1] });

function face(head, skin) {
  const dark = new THREE.MeshPhysicalMaterial({ color: '#1b1412', roughness: .12, clearcoat: 1 }), white = new THREE.MeshBasicMaterial({ color: '#fff' }), brow = std('#2b1d18');
  const eyes = grp(head);
  for (const s of [-1, 1]) {
    const e = mesh(sph(.043, 18, 14), dark, eyes, s * .098, .012, .243); e.scale.set(.86, 1.25, .5); e.castShadow = false;
    const w = mesh(sph(.013, 10, 8), white, eyes, s * .098 + .013, .034, .264); w.castShadow = false;
    const w2 = mesh(sph(.007, 8, 6), white, eyes, s * .098 - .012, -.004, .265); w2.castShadow = false;
    const b = mesh(cap(.010, .058), brow, head, s * .1, .092, .247); b.rotation.set(0, s * .35, Math.PI / 2 - s * .16); b.castShadow = false;
    const c = mesh(sph(.042, 14, 10), new THREE.MeshStandardMaterial({ color: '#ef8f77', roughness: .9, transparent: true, opacity: .55 }), head, s * .158, -.066, .203); c.scale.set(1, .62, .3); c.castShadow = false;
  }
  const n = mesh(sph(.026, 14, 10), skin, head, 0, -.036, .272); n.castShadow = false;
  const m = mesh(new THREE.TorusGeometry(.056, .0105, 8, 20, Math.PI * .84), new THREE.MeshStandardMaterial({ color: '#8d3a30', roughness: .5 }), head, 0, -.076, .247); m.rotation.set(.14, 0, Math.PI + Math.PI * .08); m.castShadow = false;
  return eyes;
}
function shoe(p, sole) {
  const g = grp(p, 0, -.30, .035); mesh(new RoundedBoxGeometry(.155, .105, .29, 4, .045), std('#fbfcfd', { roughness: .45 }), g, 0, .012, .02); mesh(new RoundedBoxGeometry(.168, .045, .31, 3, .02), std(sole, { roughness: .5 }), g, 0, -.045, .02); mesh(new RoundedBoxGeometry(.162, .035, .1, 3, .012), std(sole), g, 0, .038, -.03); return g;
}

export class Watak {
  constructor(kind) {
    const girl = kind === 'hawa', skin = std('#dca27a', { roughness: .56, sheenColor: new THREE.Color('#ffb999') });
    this.kind = kind; this.root = new THREE.Group(); this.spin = grp(this.root, 0, .8, 0); const body = (this.body = grp(this.spin, 0, -.8, 0));
    const main = girl ? std('#ffffff', { map: bunga('#e0559c', '#ffd0e6', '#ffe58a') }) : std('#17988f'), mainPlain = girl ? std('#e0559c') : main, leg = std(girl ? '#8f2c66' : '#148279');
    // kaki
    this.legs = [-1, 1].map((s) => { const h = grp(body, s * .105, .74, 0); mesh(cap(.092, .26), leg, h, 0, -.17, 0); const k = grp(h, 0, -.35, 0); mesh(cap(.078, .22), leg, k, 0, -.13, 0); shoe(k, girl ? '#0e8f86' : '#ff6a1f'); return { h, k }; });
    // badan
    const t = (this.torso = grp(body, 0, .74, 0));
    const bodyG = lathe(girl ? [[.02, -.02], [.205, -.02], [.2, .12], [.215, .3], [.19, .43], [.075, .52], [.02, .53]] : [[.02, -.06], [.215, -.06], [.215, .1], [.232, .3], [.2, .43], [.08, .52], [.02, .53]]);
    mesh(bodyG, main, t).scale.z = .8;
    if (girl) {
      const sk = (this.skirt = mesh(new THREE.CylinderGeometry(.2, .335, .72, 32, 12, true).translate(0, -.33, 0), std('#ffffff', { map: bunga('#c23f86', '#f59fc9', '#ffe58a'), side: THREE.DoubleSide }), t)); sk.scale.z = .86; this.sk0 = sk.geometry.attributes.position.array.slice();
      mesh(new THREE.CylinderGeometry(.207, .275, .34, 32, 1, true).translate(0, -.12, 0), std('#ffffff', { map: bunga('#e0559c', '#ffd0e6', '#ffe58a'), side: THREE.DoubleSide }), t).scale.z = .85;
    } else {
      const sp = (this.skirt = mesh(new THREE.CylinderGeometry(.226, .292, .36, 32, 6, true).translate(0, -.12, 0), std('#ffffff', { map: songket(), side: THREE.DoubleSide, roughness: .42, metalness: .15 }), t)); sp.scale.z = .84; this.sk0 = sp.geometry.attributes.position.array.slice();
      mesh(new THREE.TorusGeometry(.222, .02, 10, 32).rotateX(Math.PI / 2), std('#f0c14a', { metalness: .6, roughness: .35 }), t, 0, .06, 0).scale.z = .84;
      mesh(new RoundedBoxGeometry(.052, .2, .02, 2, .008), std('#0f7069'), t, 0, .36, .172).rotation.x = -.12; for (let i = 0; i < 3; i++) mesh(sph(.012, 10, 8), std('#f7cf5c', { metalness: .8, roughness: .25 }), t, 0, .43 - i * .06, .182 + i * .005);
      const col = mesh(new THREE.TorusGeometry(.083, .021, 10, 24).rotateX(Math.PI / 2), std('#0f7069'), t, 0, .505, 0); col.scale.z = .9;
    }
    // tangan
    this.arms = [-1, 1].map((s) => { const a = grp(t, s * .222, .40, 0); mesh(cap(girl ? .072 : .07, .17), mainPlain, a, 0, -.115, 0); const e = grp(a, 0, -.235, 0); mesh(girl ? new THREE.CylinderGeometry(.062, .092, .22, 18) : new THREE.CylinderGeometry(.064, .075, .22, 18), mainPlain, e, 0, -.1, 0); mesh(sph(.066), mainPlain, e); const hd = mesh(sph(.06), skin, e, 0, -.245, 0); hd.scale.set(.85, 1.12, .95); const th = mesh(cap(.02, .035), skin, e, -s * .042, -.235, .03); th.rotation.z = -s * .6; return { a, e }; });
    // kepala
    const hd = (this.head = grp(t, 0, .56, 0)), H = grp(hd, 0, .23, 0); mesh(cap(.066, .08), skin, hd, 0, -.01, 0); const sk = mesh(sph(.272, 36, 28), skin, H); sk.scale.set(1, .98, .95); this.eyes = face(H, skin);
    if (girl) {
      const cloth = std('#6a48c4', { roughness: .6, side: THREE.DoubleSide }), g = new THREE.SphereGeometry(.312, 72, 54), P = g.attributes.position, ix = g.index.array, keep = [], inF = (i) => { const x = P.getX(i) / .312, y = P.getY(i) / .312, z = P.getZ(i); return z > 0 && (x / .69) ** 2 + ((y + .03) / .73) ** 2 < 1; };
      for (let i = 0; i < ix.length; i += 3) if (!(inF(ix[i]) && inF(ix[i + 1]) && inF(ix[i + 2]))) keep.push(ix[i], ix[i + 1], ix[i + 2]);
      for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = Math.max(0, -y / .312); P.setXYZ(i, x * (1 - k * .16), y * (y > 0 ? 1.03 : 1.1), z * (z < 0 ? 1.06 : 1) * (1 - k * .1)); }
      g.setIndex(keep); g.computeVertexNormals(); mesh(g, cloth, H);
      const ring = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2, x = .69 * Math.cos(a), y = -.03 + .73 * Math.sin(a), z = Math.sqrt(Math.max(.02, 1 - x * x - y * y)), k = Math.max(0, -y); ring.push(new THREE.Vector3(x * .312 * (1 - k * .16), y * .312 * (y > 0 ? 1.03 : 1.1), z * .312 * (1 - k * .1))); }
      mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring, true), 80, .021, 10, true), std('#7e5cda', { roughness: .55 }), H);
      const dr = lathe([[.17, .1], [.215, .02], [.285, -.08], [.33, -.2], [.335, -.27]], 48), D = dr.attributes.position; for (let i = 0; i < D.count; i++) { const x = D.getX(i), y = D.getY(i), z = D.getZ(i), a = Math.atan2(x, z), k = Math.max(0, .1 - y) / .37; const f = 1 + Math.sin(a * 9) * .035 * k; D.setXYZ(i, x * f, y - (Math.cos(a) > 0 ? Math.cos(a) * .09 * k : -Math.cos(a) * .03 * k), z * f * .84); } dr.computeVertexNormals(); mesh(dr, cloth, hd, 0, .02, 0);
      const tg = new THREE.PlaneGeometry(.42, .5, 8, 10).translate(0, -.25, 0); this.tail = mesh(tg, cloth, hd, 0, -.02, -.23); this.tail0 = tg.attributes.position.array.slice();
      mesh(sph(.02, 12, 8), std('#ffd45c', { metalness: .9, roughness: .2 }), hd, .12, -.06, .235);
    } else {
      const hair = std('#241a17', { roughness: .5 }), hg = new THREE.SphereGeometry(.284, 36, 24, 0, Math.PI * 2, 0, Math.PI * .56), hm = mesh(hg, hair, H, 0, .012, -.024); hm.rotation.x = -.72;
      for (const s of [-1, 1]) { const e = mesh(sph(.056, 16, 12), skin, H, s * .268, -.015, -.01); e.scale.set(.5, 1, .8); mesh(new RoundedBoxGeometry(.03, .11, .06, 2, .012), hair, H, s * .262, .055, .045); }
      const kop = std('#ffffff', { roughness: .66 }), k = grp(H, 0, .125, -.012); k.rotation.x = -.09;
      mesh(lathe([[.287, 0], [.289, .06], [.28, .15], [.268, .19], [.235, .212], [.12, .222], [.002, .224]], 48), kop, k).scale.z = .97;
      const band = canvasTex(1024, 128, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#c9a24a'; g.lineWidth = 4; g.fillRect(0, 10, w, 5); g.fillRect(0, h - 15, w, 5); for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 32, 28); g.lineTo(x + 64, 64); g.lineTo(x + 32, 100); g.closePath(); g.stroke(); g.beginPath(); g.arc(x + 32, 64, 9, 0, 7); g.fill(); } });
      mesh(new THREE.CylinderGeometry(.288, .2915, .085, 48, 1, true), new THREE.MeshPhysicalMaterial({ map: band, roughness: .5 }), k, 0, .048, 0).scale.z = .97;
    }
    // payung pelindung
    const um = (this.umb = grp(t, .3, .5, .05)), pc = ['#e2231a', '#ffffff']; um.visible = false; mesh(new THREE.CylinderGeometry(.014, .014, 1.35, 8), std('#c9a26a'), um, 0, .32, 0);
    for (let i = 0; i < 8; i++) { const g = new THREE.SphereGeometry(.92, 6, 8, i * Math.PI / 4, Math.PI / 4, 0, Math.PI * .36); mesh(g, std(pc[i % 2], { side: THREE.DoubleSide, roughness: .35 }), um, 0, .16, 0); } mesh(sph(.03), std('#ffc61a'), um, 0, 1.1, 0);
    // cawan teh tarik di tangan
    const cg = (this.cup = grp(this.arms[1].e, 0, -.3, .07)); cg.visible = false; mesh(new THREE.CylinderGeometry(.06, .05, .13, 18), new THREE.MeshPhysicalMaterial({ color: '#c9793a', roughness: .15, clearcoat: 1 }), cg); mesh(new THREE.CylinderGeometry(.061, .061, .03, 18), std('#fff1dc'), cg, 0, .07, 0);
    this.ph = Math.random() * 6; this.sq = 1; this.w = {}; this.blink = 2;
  }
  // pose: idle, run, jump, roll, hit, win, wave
  anim(dt, pose, sp = 1, o = {}) {
    const S = Math.sin, K = Math.cos, lerp = THREE.MathUtils.lerp, a = 1 - Math.exp(-dt * 16); this.ph += dt * (pose === 'run' ? 9.2 * sp : 2.2); const p = this.ph, r = {};
    const T = { hl: 0, hr: 0, kl: 0, kr: 0, al: 0, ar: 0, el: -.25, er: -.25, zl: .12, zr: -.12, tx: 0, ty: 0, tz: 0, hx: 0, hy: 0, hz: 0, y: 0 };
    if (pose === 'run') { const L = S(p), R = -L; Object.assign(T, { hl: -L * .98 - .15, hr: -R * .98 - .15, kl: Math.max(.12, K(p) * 1.25 + .45), kr: Math.max(.12, -K(p) * 1.25 + .45), al: L * 1.05, ar: R * 1.05, el: -1.45, er: -1.45, zl: .16, zr: -.16, tx: .2, ty: L * .2, tz: K(p) * .03, hx: -.14, hy: -L * .12, y: Math.abs(K(p)) * .085 }); }
    else if (pose === 'jump') Object.assign(T, { hl: -1.15, hr: .35, kl: 1.35, kr: .75, al: -2.5, ar: -2.3, el: -.5, er: -.5, zl: .5, zr: -.5, tx: .06, hx: -.2 });
    else if (pose === 'roll') Object.assign(T, { hl: -1.95, hr: -1.95, kl: 2.1, kr: 2.1, al: -1.1, ar: -1.1, el: -1.7, er: -1.7, tx: .8, hx: .7, y: -.32 });
    else if (pose === 'hit') Object.assign(T, { hl: -.9, hr: -.55, kl: .5, kr: .9, al: -2.2, ar: -2.6, el: -.4, er: -.4, zl: 1, zr: -1, tx: -.25, hx: .3 });
    else if (pose === 'win') { const j = Math.abs(S(p * 2.2)); Object.assign(T, { al: -2.75, ar: -2.75, el: -.35 - j * .3, er: -.35 - j * .3, zl: .45, zr: -.45, kl: (1 - j) * .5, kr: (1 - j) * .5, hl: -(1 - j) * .3, hr: -(1 - j) * .3, y: j * .24 - .03, hx: -.12 }); }
    else { const w = pose === 'wave'; Object.assign(T, { tx: S(p) * .015, y: S(p) * .008, al: S(p) * .05, ar: w ? -2.7 : -S(p) * .05, er: w ? -.5 + S(p * 4.5) * .35 : -.25, zr: w ? -.35 + S(p * 4.5) * .22 : -.12, hy: S(p * .37) * .28, hz: S(p * .6) * .05, tz: S(p * .5) * .02 }); }
    if (this.kind === 'hawa' && pose === 'run') { T.kl *= .42; T.kr *= .42; T.hl *= .82; T.hr *= .82; } // langkah lebih kemas supaya kaki tidak menembusi kain
    if (o.umb) { T.al = T.al * .3; T.ar = -2.05; T.er = -.7; T.zr = -.05; }
    for (const k in T) r[k] = this.w[k] = lerp(this.w[k] ?? T[k], T[k], pose === 'run' ? Math.min(1, a * 1.6) : a);
    const [l, q] = this.legs, [m, n] = this.arms; l.h.rotation.x = r.hl; q.h.rotation.x = r.hr; l.k.rotation.x = r.kl; q.k.rotation.x = r.kr; m.a.rotation.set(r.al, 0, -r.zl); n.a.rotation.set(r.ar, 0, -r.zr); m.e.rotation.x = r.el; n.e.rotation.x = r.er;
    this.torso.rotation.set(r.tx, r.ty, r.tz); this.head.rotation.set(r.hx, r.hy, r.hz); this.sq = lerp(this.sq, 1, 1 - Math.exp(-dt * 11)); this.body.position.y = -.8 + r.y; this.body.scale.set(1 + (1 - this.sq) * .6, this.sq, 1 + (1 - this.sq) * .6);
    // kain ikut langkah
    const P = this.skirt.geometry.attributes.position, A = P.array, B = this.sk0, len = this.kind === 'hawa' ? .72 : .36, amp = this.kind === 'hawa' ? .30 : .15, c = pose === 'roll' ? .3 : 1;
    for (let i = 0; i < A.length; i += 3) { const x = B[i], y = B[i + 1], z = B[i + 2], h = Math.min(1, Math.max(0, (.04 - y) / len)), sd = THREE.MathUtils.clamp(x / .16, -1, 1), f = -(r.hl * (1 - sd) + r.hr * (1 + sd)) * .5; A[i] = x * (1 + h * .05 * Math.abs(r.hl - r.hr)); A[i + 1] = y + h * h * Math.abs(f) * .12 * c; A[i + 2] = z + h * amp * f * c - h * h * (pose === 'run' ? .05 : 0) + S(p * 2 + y * 8 + x * 5) * .008 * h; }
    P.needsUpdate = true; this.skirt.geometry.computeVertexNormals();
    if (this.tail) { const Q = this.tail.geometry.attributes.position, E = Q.array, F = this.tail0, fl = pose === 'run' || pose === 'jump' ? 1 : .15; for (let i = 0; i < E.length; i += 3) { const h = -F[i + 1] / .5; E[i] = F[i] * (1 - h * .2); E[i + 1] = F[i + 1] * (1 - fl * h * .3); E[i + 2] = -h * fl * .26 + S(p * 1.7 - h * 4 + F[i] * 6) * .05 * h * (.3 + fl); } Q.needsUpdate = true; this.tail.geometry.computeVertexNormals(); }
    this.blink -= dt; this.eyes.scale.y = this.blink < .1 ? .1 : 1; this.eyes.position.y = this.blink < .1 ? .012 : 0; if (this.blink < 0) this.blink = 1.8 + Math.random() * 3;
    const us = o.umb ? 1 : 0; this.us = lerp(this.us || 0, us, 1 - Math.exp(-dt * 10)); this.umb.visible = this.us > .03; this.umb.scale.set(this.us, .4 + this.us * .6, this.us); this.umb.rotation.set(-.12 + S(p) * .03, 0, -.1); this.cup.visible = !!o.cup;
  }
}
