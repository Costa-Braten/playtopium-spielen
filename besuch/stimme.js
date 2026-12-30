// Playtopiums Stimme: tiefe, weiche Aliensprache, komplett im Browser erzeugt. Dazu Klopfen, Landung und Funkeln.
{
let ctx, aus, mess, puffer, an = true, rausch;
const los = () => { if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A();
    aus = ctx.createGain(); aus.gain.value = an ? .9 : 0; aus.connect(ctx.destination); mess = ctx.createAnalyser(); mess.fftSize = 512; puffer = new Float32Array(512);
    const hall = ctx.createConvolver(), n = ctx.sampleRate * 1.3, b = ctx.createBuffer(2, n, ctx.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); } hall.buffer = b; const hg = ctx.createGain(); hg.gain.value = .16; mess.connect(aus); mess.connect(hall).connect(hg).connect(aus);
    rausch = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); let l = 0; const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++) { l = (l + (Math.random() * 2 - 1) * .06) / 1.02; d[i] = l * 4; } }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; };
const huelle = (g, t, laut, an, dauer) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(laut, t + an); g.gain.exponentialRampToValueAtTime(.0001, t + dauer); };
const ton = (f, t, dauer, laut, art = 'sine', bis = f, ziel = aus) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = art; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(bis, t + dauer); huelle(g, t, laut, .008, dauer); o.connect(g).connect(ziel); o.start(t); o.stop(t + dauer + .05); };
const wind = (t, dauer, laut, f0, f1, ziel = aus) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = rausch; s.loop = true; f.type = 'bandpass'; f.Q.value = .7; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dauer); huelle(g, t, laut, dauer * .3, dauer); s.connect(f).connect(g).connect(ziel); s.start(t); s.stop(t + dauer + .1); };
const VOKALE = [[300, 870], [440, 1020], [620, 1180], [400, 1700], [280, 2100], [360, 640]];
// eine Silbe: zwei leicht verstimmte Wellen durch zwei Formanten, die in den nächsten Vokal gleiten
const silbe = (t, d, f, a, b, laut) => { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(laut, t + d * .28); g.gain.setValueAtTime(laut * .85, t + d * .6); g.gain.exponentialRampToValueAtTime(.0001, t + d * 1.08);
  const tief = ctx.createBiquadFilter(); tief.type = 'lowpass'; tief.frequency.value = 2300; g.connect(tief).connect(mess);
  const form = [0, 1].map(i => { const q = ctx.createBiquadFilter(), v = ctx.createGain(); q.type = 'bandpass'; q.Q.value = i ? 9 : 5; q.frequency.setValueAtTime(a[i], t); q.frequency.linearRampToValueAtTime(b[i], t + d); v.gain.value = i ? .8 : 1.9; q.connect(v).connect(g); return q; });
  for (const [m, w, art] of [[1, .5, 'sawtooth'], [1.007, .4, 'sawtooth'], [.5, .5, 'triangle']]) { const o = ctx.createOscillator(), v = ctx.createGain(); o.type = art; v.gain.value = w; o.frequency.setValueAtTime(f * m * .94, t); o.frequency.linearRampToValueAtTime(f * m * 1.06, t + d * .4); o.frequency.linearRampToValueAtTime(f * m * .9, t + d); o.connect(v); if (m === .5) v.connect(g); form.forEach(q => v.connect(q)); o.start(t); o.stop(t + d + .1); }
  wind(t, d, laut * .22, a[1], b[1], mess); };
window.Stimme = {
  wach: los, get an() { return an; }, set an(x) { an = x; if (aus) aus.gain.value = x ? .9 : 0; },
  pegel() { if (!ctx || ctx.state !== 'running' || !an) return Stimme.stumm ? Stimme.stumm() : 0; mess.getFloatTimeDomainData(puffer); let s = 0; for (const x of puffer) s += x * x; return Math.min(1, Math.sqrt(s / 512) * 6); },
  // liefert die Dauer in Sekunden; der Text erscheint im selben Takt
  sprich(text) { const w = text.split(/\s+/).filter(Boolean).length, n = Math.max(3, Math.min(34, Math.round(w * 1.15))), frageton = /\?\s*$/.test(text); let t = 0, a = VOKALE[0]; const plan = [];
    for (let i = 0; i < n; i++) { const d = .13 + Math.random() * .13, b = VOKALE[Math.floor(Math.random() * 6)], rest = i / n; let f = 104 - rest * 18 + Math.sin(i * .9) * 13 + Math.random() * 10; if (frageton && i > n - 4) f += (i - n + 4) * 17; plan.push([t, d, f, a, b]); a = b; t += d * .92 + (Math.random() < .15 ? .16 : 0); }
    if (los() && an) { const s = ctx.currentTime + .04; plan.forEach(([p, d, f, a, b]) => silbe(s + p, d, f, a, b, .3)); if (Math.random() < .5) ton(210, s + t, .22, .05, 'sine', 420, mess); }
    const beginn = performance.now(); Stimme.stumm = () => { const z = (performance.now() - beginn) / 1000; return z < t ? Math.abs(Math.sin(z * 17)) * .5 : 0; }; return t; },
  mhm() { if (!los() || !an) return; const t = ctx.currentTime; silbe(t, .22, 92, VOKALE[5], VOKALE[0], .26); silbe(t + .24, .4, 118, VOKALE[0], VOKALE[5], .28); },
  haeh() { if (!los() || !an) return; const t = ctx.currentTime; silbe(t, .3, 96, VOKALE[5], VOKALE[2], .26); ton(130, t + .3, .35, .07, 'sine', 250, mess); },
  idee() { if (!los() || !an) return; const t = ctx.currentTime; [659, 988, 1319].forEach((f, i) => ton(f, t + i * .07, .8, .09)); },
  kicher() { if (!los() || !an) return; const t = ctx.currentTime; for (let i = 0; i < 6; i++) silbe(t + i * .1, .1, 230 - i * 14 + (i % 2) * 40, VOKALE[3], VOKALE[1], .24); },
  klopf() { if (!los()) return; const t = ctx.currentTime; for (const p of [0, .17]) { ton(190, t + p, .13, .8, 'sine', 75); ton(420, t + p, .05, .25, 'triangle', 200); wind(t + p, .06, .5, 900, 300); } },
  flug() { if (!navigator.userActivation?.hasBeenActive || !los() || !an) return; const t = ctx.currentTime; wind(t, 5.4, .5, 1500, 160); for (let i = 0; i < 40; i++) ton(150 - i * 2, t + i * (.07 + i * .0022), .07, .08, 'triangle', 90); },
  plumps() { if (!los()) return; const t = ctx.currentTime; ton(120, t, .5, .8, 'sine', 38); wind(t, .7, .7, 500, 100); },
  tuer() { if (!los()) return; const t = ctx.currentTime; ton(160, t, .7, .08, 'sawtooth', 260); [392, 494, 587, 784].forEach((f, i) => ton(f, t + .35 + i * .09, .9, .09)); },
  glitzer(i = 0) { if (!los()) return; const t = ctx.currentTime, f = [523, 587, 659, 784, 880, 1047][i % 6]; ton(f, t, .7, .1); ton(f * 2, t + .07, .8, .06); ton(f * 3, t + .13, .6, .03); },
  platsch() { if (!los()) return; const t = ctx.currentTime; for (let i = 0; i < 5; i++) ton(260 + Math.random() * 300, t + i * .06, .14, .14, 'sine', 700 + Math.random() * 400); },
  tada() { if (!los()) return; const t = ctx.currentTime; [262, 330, 392, 523, 659, 784].forEach((f, i) => { ton(f, t + i * .08, 1.4, .11, 'triangle'); ton(f * 2, t + i * .08, 1, .04); }); },
};
}
