// Muzik latar, kesan bunyi (Web Audio) dan bacaan.
const MUSIC_LEN = 61.93546485260771;
export class Bunyi {
  constructor(set) { this.set = set; this.vol = .5; }
  async mula() { // panggil dari klik
    if (this.c) { this.c.resume(); return; }
    const c = (this.c = new (window.AudioContext || window.webkitAudioContext)()); c.resume();
    this.out = c.createDynamicsCompressor(); this.out.threshold.value = -10; this.out.connect(c.destination);
    this.sfx = c.createGain(); this.sfx.connect(this.out); this.mus = c.createGain(); this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 18000; this.mus.gain.value = 0; this.mus.connect(this.lp).connect(this.out); this.rec = c.createGain(); this.rec.connect(this.out);
    const n = (this.nz = c.createBuffer(1, c.sampleRate, c.sampleRate)).getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
    this.tetapan();
    try { const b = await c.decodeAudioData(await (await fetch('audio/music.mp3')).arrayBuffer()); const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = .1; s.loopEnd = .1 + MUSIC_LEN; s.connect(this.mus); s.start(0, .1); this.src = s; this.muzik(this.vol, .8); } catch (e) { console.warn('muzik', e); }
  }
  tetapan() { if (!this.c) return; this.sfx.gain.value = this.set.sfx ? .9 : 0; this.muzik(this.vol, .2); }
  muzik(v, t = .5) { this.vol = v; if (!this.c) return; const g = this.mus.gain, n = this.c.currentTime, x = this.set.muzik && !this.baca ? v : 0; g.cancelScheduledValues(n); g.setValueAtTime(g.value, n); g.linearRampToValueAtTime(x, n + t); }
  perlahan(on) { this.sfx.gain.setTargetAtTime(this.set.sfx ? (on ? .14 : .9) : 0, this.c.currentTime, .12); } // kesan bunyi hampir senyap ketika ayat dibaca
  redup(on) { if (this.lp) this.lp.frequency.setTargetAtTime(on ? 700 : 18000, this.c.currentTime, .15); }
  tone(f, d, o = {}) { if (!this.c) return; const c = this.c, t = c.currentTime + (o.at || 0), g = c.createGain(), w = c.createOscillator(); w.type = o.type || 'sine'; w.frequency.setValueAtTime(f, t); if (o.to) w.frequency.exponentialRampToValueAtTime(o.to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.v ?? .2, t + (o.a ?? .005)); g.gain.exponentialRampToValueAtTime(.0008, t + d); w.connect(g).connect(this.sfx); w.start(t); w.stop(t + d + .02); }
  noise(d, f, o = {}) { if (!this.c) return; const c = this.c, t = c.currentTime + (o.at || 0), s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.nz; s.loop = true; b.type = o.ft || 'bandpass'; b.Q.value = o.q ?? 1; b.frequency.setValueAtTime(f, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.v ?? .3, t + (o.a ?? .01)); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b).connect(g).connect(this.sfx); s.start(t, Math.random() * .5); s.stop(t + d + .02); }
  syiling(n) { const s = [0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, n)], f = 988 * 2 ** (s / 12); this.tone(f, .09, { type: 'triangle', v: .13 }); this.tone(f * 1.5, .26, { type: 'triangle', v: .12, at: .05 }); }
  huruf() { [659, 831, 988, 1319].forEach((f, i) => { this.tone(f, .5, { v: .12, at: i * .05 }); this.tone(f * 2.76, .18, { v: .03, at: i * .05 }); }); }
  lompat() { this.noise(.28, 500, { to: 2200, v: .22 }); this.tone(260, .22, { to: 620, v: .1, type: 'triangle' }); }
  guling() { this.noise(.34, 1500, { to: 300, v: .28 }); }
  alih() { this.noise(.16, 900, { to: 2000, v: .13 }); }
  mendarat() { this.tone(120, .14, { to: 55, v: .32 }); this.noise(.08, 700, { v: .14, ft: 'lowpass' }); }
  tapak(k) { this.noise(.05, k ? 380 : 460, { v: .10, ft: 'lowpass' }); }
  langgar() { this.tone(150, .4, { to: 38, v: .6 }); this.noise(.45, 1800, { to: 200, v: .55, ft: 'lowpass' }); this.tone(415, .5, { type: 'square', v: .05, at: .12 }); this.tone(523, .5, { type: 'square', v: .05, at: .12 }); }
  hon() { for (const f of [392, 494]) { this.tone(f, .16, { type: 'sawtooth', v: .035 }); this.tone(f, .28, { type: 'sawtooth', v: .035, at: .22 }); } }
  betul() { [523, 659, 784, 1047].forEach((f, i) => { this.tone(f, .7, { v: .14, at: i * .08 }); this.tone(f * 2, .5, { v: .05, at: i * .08, type: 'triangle' }); }); this.tone(131, .8, { v: .25 }); }
  salah() { this.tone(233, .28, { type: 'triangle', v: .2, to: 196 }); this.tone(175, .45, { type: 'triangle', v: .22, to: 147, at: .2 }); }
  kuasa() { [440, 554, 659, 880, 1109].forEach((f, i) => this.tone(f, .28, { type: 'triangle', v: .11, at: i * .055 })); this.noise(.5, 800, { to: 5000, v: .08 }); }
  gerbang() { this.tone(784, .5, { v: .13 }); this.tone(1175, .8, { v: .12, at: .16 }); }
  klik() { this.tone(700, .07, { type: 'triangle', v: .13, to: 980 }); }
  khatam() { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { this.tone(f, 1.4, { v: .11, at: i * .11 }); this.tone(f / 2, 1.2, { v: .07, at: i * .11, type: 'triangle' }); }); for (let i = 0; i < 4; i++) { this.noise(.7, 900, { to: 200, v: .16, at: .5 + i * .45 }); } }
  // bacaan qari: muzik berhenti sepenuhnya
  async bacaAyat(i, selesai) {
    this.henti(); if (!this.c || !this.set.bacaan) { selesai?.(); return 0; } const tok = (this.tok = (this.tok || 0) + 1); this.baca = true; this.muzik(this.vol, .25); this.perlahan(true);
    try { this.ab ||= {}; const b = (this.ab[i] ||= await this.c.decodeAudioData(await (await fetch(`audio/ayat${i + 1}.mp3`)).arrayBuffer())); if (tok !== this.tok) return 0; const s = (this.rs = this.c.createBufferSource()); s.buffer = b; s.connect(this.rec); s.onended = () => { if (tok === this.tok) { this.baca = false; this.perlahan(false); this.muzik(this.vol, .9); selesai?.(); } }; s.start(this.c.currentTime + .2); return b.duration + .2; } catch (e) { this.baca = false; this.perlahan(false); this.muzik(this.vol, .5); selesai?.(); return 0; }
  }
  henti() { this.tok = (this.tok || 0) + 1; try { this.rs?.stop(); } catch { } this.rs = null; if (this.baca) { this.baca = false; this.perlahan(false); this.muzik(this.vol, .5); } }
}
