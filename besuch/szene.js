// Die Welt von Playtopium in 3D: Naturorte, Kokosnuss-Raumschiff, das Wesen, die Stube und die Küche.
// app.js steuert alles über window.Szene. Ohne WebGL bleiben die Funktionen leer, das Gespräch läuft trotzdem.
{
const leer = () => {}, sofort = () => Promise.resolve();
window.Szene = { ok: false, ort: '', start: leer, anflug: sofort, klopf: leer, oeffnen: sofort, pose: leer, gefuehl: leer, nicken: leer,
  buecher: leer, sortiere: leer, insKueche: sofort, inStube: sofort, giesse: sofort, ruehren: leer, fertig: sofort, kitzeln: leer, blickAuf: leer, geste: leer };

const ORTE = [
  { name: 'am stillen Bergsee', oben: '#3f86c9', unten: '#ffe1c4', nebel: '#e9d8d2', boden: ['#5d8a4a', '#87ad5c', '#cfd8dc'], licht: '#fff0d6', schatten: '#7fa3c7', berge: 5.5, wasser: '#3f8fb0', baum: 'tanne', laub: '#2f6b4a', flirr: ['#fff6d0', 26, .15] },
  { name: 'im Wald der leuchtenden Pilze', oben: '#241246', unten: '#c0568f', nebel: '#6b3672', boden: ['#4f8f86', '#67b08a', '#8f78b8'], licht: '#ffb8d8', schatten: '#4a3a86', berge: 4, baum: 'pilz', laub: '#ff7fa8', flirr: ['#baffd9', 90, .5], sterne: true },
  { name: 'in den Dünen unter zwei Monden', oben: '#40305f', unten: '#ff9a5a', nebel: '#e58a5c', boden: ['#d9874a', '#f0a865', '#f7c98a'], licht: '#ffd9a8', schatten: '#7a4a7a', berge: 5, baum: 'kaktus', laub: '#4b8f6a', monde: true, flirr: ['#ffe6b8', 30, .2] },
  { name: 'auf einer Insel im warmen Meer', oben: '#1f8fd0', unten: '#d9f6f2', nebel: '#c4ecec', boden: ['#e9d3a0', '#7fb857', '#5d9a48'], licht: '#fffbe6', schatten: '#79b3d6', berge: 0, insel: true, wasser: '#27b3b8', baum: 'palme', laub: '#3f9a4a', flirr: ['#ffffff', 16, .3] },
  { name: 'im Schnee unter dem Nordlicht', oben: '#071428', unten: '#2a5a78', nebel: '#3a6480', boden: ['#b9d3e6', '#dcecf6', '#ffffff'], licht: '#b9e4ff', schatten: '#35608a', berge: 2.2, baum: 'tanne', laub: '#3d6f7a', schnee: true, nordlicht: true, sterne: true, flirr: ['#ffffff', 220, -1] },
  { name: 'im Tal der Kirschbäume', oben: '#7fb8e8', unten: '#ffe6ef', nebel: '#f8dbe4', boden: ['#7fae5a', '#9cc46c', '#d9e3c0'], licht: '#fff3e0', schatten: '#a48fc7', berge: 6, baum: 'kirsche', laub: '#ff9fc0', flirr: ['#ffb8d0', 130, -.6] },
];

const start = (leinwand, ortNr, farben) => {
  const T = THREE, ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const r = new T.WebGLRenderer({ canvas: leinwand, antialias: true });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;

  // --- Werkzeug
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7 + ortNr * 17) * 43758.5453; return s - Math.floor(s); };
  const rausch = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, f = t => t * t * (3 - 2 * t);
    return T.MathUtils.lerp(T.MathUtils.lerp(hash(a, b), hash(a + 1, b), f(u)), T.MathUtils.lerp(hash(a, b + 1), hash(a + 1, b + 1), f(u)), f(v)); };
  const zuf = (a, b) => a + Math.random() * (b - a), kl = T.MathUtils.clamp, mix = T.MathUtils.lerp;
  const stoff = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .75, ...o });
  const netz = (g, m, x = 0, y = 0, z = 0, s = 1) => { const n = new T.Mesh(g, m); n.position.set(x, y, z); Array.isArray(s) ? n.scale.set(...s) : n.scale.setScalar(s); n.castShadow = n.receiveShadow = true; return n; };
  const kugel = new T.SphereGeometry(1, 28, 20), rolle = new T.CylinderGeometry(1, 1, 1, 24), kegel = new T.ConeGeometry(1, 1, 9);
  const bild = (w, h, malen) => { const c = document.createElement('canvas'); c.width = w; c.height = h; malen(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
  const weich = bild(64, 64, c => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.4, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const laeufe = [];                                   // laufende Bewegungen
  const lauf = (dauer, tu, kurve = t => t * t * (3 - 2 * t)) => new Promise(ok => { if (ruhig) dauer = Math.min(dauer, .05); laeufe.push({ t: 0, dauer, tu, kurve, ok }); });
  const feder = t => 1 - Math.pow(2, -9 * t) * Math.cos(t * 13);

  // --- Dampf und Funken
  const wolke = szene => { const alle = []; return { puff(p, v, c, gr, leben, hell) {
      let s = alle.find(a => a.l <= 0); if (!s) { if (alle.length > 110) return; const m = new T.Sprite(new T.SpriteMaterial({ map: weich, transparent: true, depthWrite: false })); s = { m }; alle.push(s); szene.add(m); }
      s.m.material.color.set(c); s.m.material.blending = hell ? T.AdditiveBlending : T.NormalBlending; s.m.position.copy(p); s.v = v; s.g = gr; s.l = s.L = leben; s.hell = hell; s.m.visible = true; },
    tick(d) { for (const s of alle) { if (s.l <= 0) { s.m.visible = false; continue; } s.l -= d; s.m.position.addScaledVector(s.v, d); s.v.multiplyScalar(1 - d * 1.2); const k = 1 - s.l / s.L; s.m.scale.setScalar(s.g * (s.hell ? 1 - k * .7 : .5 + k * 1.6)); s.m.material.opacity = Math.max(0, (1 - k) * (s.hell ? 1 : .6)); } } }; };

  // ================= Draußen
  const O = ORTE[ortNr], aussen = new T.Scene(), kam = new T.PerspectiveCamera(45, 1, .1, 400);
  aussen.fog = new T.Fog(O.nebel, 34, 170);
  aussen.add(new T.HemisphereLight(O.schatten, O.boden[0], 2.1));
  const sonne = new T.DirectionalLight(O.licht, 3.2); sonne.position.set(-9, 14, 10); sonne.castShadow = true; sonne.shadow.mapSize.set(1536, 1536); sonne.shadow.bias = -.0006; sonne.shadow.normalBias = .04;
  Object.assign(sonne.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, far: 50 }); aussen.add(sonne);
  const himmel = new T.Mesh(new T.SphereGeometry(180, 32, 20), new T.ShaderMaterial({ side: T.BackSide, fog: false, depthWrite: false,
    uniforms: { a: { value: new T.Color(O.oben) }, b: { value: new T.Color(O.unten) }, t: { value: 0 }, n: { value: O.nordlicht ? 1 : 0 } },
    vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 p; uniform vec3 a,b; uniform float t,n;
      void main(){ vec3 c=mix(b,a,smoothstep(-.02,.55,p.y)); float w=atan(p.x,-p.z);
      if(n>.5){ for(int i=0;i<3;i++){ float f=float(i); float y=.26+.09*f+.05*sin(w*3.+t*.25+f*2.)+.025*sin(w*9.-t*.5+f);
        float band=smoothstep(.0,.015,p.y-y)*exp(-(p.y-y)*9.); float st=.6+.4*sin(w*60.+sin(w*13.+t)*3.);
        c+=mix(vec3(.05,.9,.5),vec3(.5,.2,.9),clamp((p.y-y)*5.,0.,1.))*band*st*.55; } }
      gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
      }` }));
  aussen.add(himmel);
  if (O.sterne) { const p = []; for (let i = 0; i < 700; i++) { const v = new T.Vector3().randomDirection(); v.y = Math.abs(v.y) + .08; v.normalize().multiplyScalar(170); p.push(v.x, v.y, v.z); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); aussen.add(new T.Points(g, new T.PointsMaterial({ color: '#fff', size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: .85 }))); }
  const gestirn = (c, x, y, z, s) => { const m = new T.Mesh(kugel, new T.MeshBasicMaterial({ color: c, fog: false })); m.position.set(x, y, z); m.scale.setScalar(s); aussen.add(m); const h = new T.Sprite(new T.SpriteMaterial({ map: weich, color: c, transparent: true, opacity: .55, fog: false, depthWrite: false })); h.position.set(x, y, z); h.scale.setScalar(s * 6); aussen.add(h); };
  if (O.monde) { gestirn('#ffe9cf', -34, 40, -120, 9); gestirn('#ffc2a0', 22, 58, -130, 5); } else if (!O.nordlicht) gestirn(O.sterne ? '#ffd6ea' : '#fff7dc', -38, 34, -125, 7);

  const hoehe = (x, z) => { const d = Math.hypot(x, z); let h = (rausch(x * .11 + 40, z * .11) - .5) * 1.6 * kl((d - 4) / 8, 0, 1);
    if (O.insel) return h * .5 - Math.pow(kl((d - 8) / 9, 0, 1), 1.4) * 5;
    h += Math.pow(kl((d - 22) / 45, 0, 1), 1.5) * O.berge * 4.2 * (.35 + rausch(x * .05, z * .05 + 9) * 1.3) * (O.baum === 'kaktus' ? .5 : 1);
    if (O.wasser) h -= 3.4 * Math.exp(-((x - 15) ** 2 / 90 + (z + 16) ** 2 / 110));
    return h; };
  { const g = new T.PlaneGeometry(190, 190, 150, 150); g.rotateX(-Math.PI / 2); const p = g.attributes.position, f = [], c = new T.Color(), F = O.boden.map(b => new T.Color(b));
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = hoehe(x, z); p.setY(i, y); const n = rausch(x * .5, z * .5);
      if (O.insel) c.copy(F[0]).lerp(F[1], kl((y + .55) * 3 + n - .3, 0, 1)); else c.copy(F[0]).lerp(F[1], n).lerp(F[2], kl((y - 7 + n * 4) / 7, 0, 1)); f.push(c.r, c.g, c.b); }
    g.setAttribute('color', new T.Float32BufferAttribute(f, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 })); m.receiveShadow = true; aussen.add(m); }
  let wasser; if (O.wasser) { const g = new T.PlaneGeometry(O.insel ? 340 : 44, O.insel ? 340 : 44, 70, 70); g.rotateX(-Math.PI / 2); wasser = new T.Mesh(g, new T.MeshPhysicalMaterial({ color: O.wasser, roughness: .12, metalness: .15, transparent: true, opacity: .86, emissive: O.wasser, emissiveIntensity: .18 })); wasser.position.set(O.insel ? 0 : 15, O.insel ? -1.1 : -1.15, O.insel ? 0 : -16); aussen.add(wasser); }

  const laub = stoff(O.laub), rinde = stoff('#7a4f35'), weiss = stoff('#f7fbff'), creme = stoff('#ffeedd');
  const leuchtlaub = stoff(O.laub, { emissive: O.laub, emissiveIntensity: .45 });
  const blatt = (() => { const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(.32, .6, 0, 2); s.quadraticCurveTo(-.32, .6, 0, 0); const g = new T.ShapeGeometry(s, 10); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, -y * y * .22 - Math.abs(p.getX(i)) * .5); } g.computeVertexNormals(); return g; })();
  const wedel = [], pflanze = {
    tanne(b) { b.add(netz(rolle, rinde, 0, .4, 0, [.14, .8, .14])); for (let i = 0; i < 4; i++) { const s = 1.15 - i * .24; b.add(netz(kegel, laub, 0, 1.1 + i * .62, 0, [s, 1.15, s])); if (O.schnee) b.add(netz(kegel, weiss, 0, 1.32 + i * .62, 0, [s * .72, .75, s * .72])); } },
    pilz(b) { const h = zuf(1.2, 3.4); b.add(netz(new T.CylinderGeometry(.16, .3, h, 12), creme, 0, h / 2, 0)); b.add(netz(new T.SphereGeometry(1, 28, 14, 0, 7, 0, 1.7), Math.random() < .5 ? leuchtlaub : stoff('#8f6bff', { emissive: '#6a3fff', emissiveIntensity: .5 }), 0, h - .25, 0, [1.15, .8, 1.15])); for (let i = 0; i < 6; i++) { const a = i * 1.1, q = i % 2 ? .55 : .85; b.add(netz(kugel, creme, Math.cos(a) * 1.15 * q, h - .25 + .8 * Math.sqrt(1 - q * q), Math.sin(a) * 1.15 * q, .1)); } },
    kaktus(b) { const m = stoff(O.laub, { roughness: .6 }); const k = (x, y, h, w) => b.add(netz(new T.CapsuleGeometry(w, h, 6, 12), m, x, y, 0)); k(0, 1.1, 1.7, .32); k(.62, 1.4, .6, .19); k(-.6, 1.05, .5, .17); b.add(netz(kugel, stoff('#ff5f8a'), 0, 2.3, 0, .16)); },
    palme(b) { for (let i = 0; i < 9; i++) b.add(netz(rolle, rinde, Math.pow(i / 9, 2) * 1.1, .2 + i * .42, 0, [.2 - i * .009, .46, .2 - i * .009])); const k = new T.Group(); k.position.set(1.05, 3.95, 0); for (let i = 0; i < 9; i++) { const w = netz(blatt, stoff(O.laub, { side: T.DoubleSide, emissive: O.laub, emissiveIntensity: .3 }), 0, 0, 0, 1.15); w.rotation.set(1.25, 0, 0); const d = new T.Group(); d.rotation.y = i * .7; d.add(w); k.add(d); } for (let i = 0; i < 3; i++) k.add(netz(kugel, rinde, Math.cos(i * 2) * .22, -.18, Math.sin(i * 2) * .22, .17)); b.add(k); wedel.push(k); },
    kirsche(b) { b.add(netz(new T.CylinderGeometry(.12, .24, 1.8, 10), rinde, 0, .9, 0)); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = i ? .75 : 0; b.add(netz(kugel, i % 3 ? laub : stoff('#ffd0df'), Math.cos(a) * q, 2.2 + zuf(-.3, .6), Math.sin(a) * q, zuf(.5, .85))); } } };
  for (let i = 0, n = 0; n < (O.insel ? 7 : 42) && i < 500; i++) { const w = zuf(0, 6.283), d = O.insel ? zuf(5, 9) : 5.5 + Math.pow(Math.random(), 1.4) * 34, x = Math.cos(w) * d, z = Math.sin(w) * d, y = hoehe(x, z);
    if (z > -1 && Math.abs(x) < 5.5 + z * .4 || y < -.8 || y > 9) continue; const b = new T.Group(); pflanze[O.baum](b); b.position.set(x, y - .1, z); b.rotation.y = zuf(0, 6); b.scale.setScalar(zuf(.8, 1.6)); aussen.add(b); n++; }
  for (let i = 0; i < 26; i++) { const w = zuf(0, 6.28), d = zuf(4, 16), x = Math.cos(w) * d, z = Math.sin(w) * d; const s = zuf(.12, .5); aussen.add(netz(new T.IcosahedronGeometry(1, 1), stoff(O.schnee ? '#dfeaf2' : '#9a938c', { flatShading: true }), x, hoehe(x, z), z, [s, s * .7, s])); }
  if (!O.schnee && O.baum !== 'kaktus') { const farb = ['#ffd95e', '#ff7fb0', '#fff', '#b28cff'].map(c => stoff(c)); const st = stoff('#5f9a4a'); for (let i = 0; i < 90; i++) { const w = zuf(0, 6.28), d = zuf(3.2, 13), x = Math.cos(w) * d, z = Math.sin(w) * d, y = hoehe(x, z); if (y < -.6) continue; const h = zuf(.2, .45); aussen.add(netz(rolle, st, x, y + h / 2, z, [.015, h, .015]), netz(kugel, farb[i % 4], x, y + h, z, [.08, .05, .08])); } }
  const flirr = (() => { const [c, n, v] = O.flirr, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = zuf(-16, 16); p[i * 3 + 1] = zuf(0, 11); p[i * 3 + 2] = zuf(-16, 9); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const m = new T.Points(g, new T.PointsMaterial({ map: weich, color: c, size: v < 0 ? .16 : .24, transparent: true, depthWrite: false, blending: v < 0 ? T.NormalBlending : T.AdditiveBlending })); aussen.add(m); return { p, g, v, n }; })();

  // --- Kokosnuss-Raumschiff
  const fasern = bild(1024, 512, (c, w, h) => { c.fillStyle = '#6b4226'; c.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { const x = Math.random() * w, y = Math.random() * h, l = zuf(14, 60); c.strokeStyle = ['#8a5a34', '#4f2e19', '#a87446', '#5d3820', '#c08d59'][i % 5]; c.globalAlpha = zuf(.25, .8); c.lineWidth = zuf(.6, 2.2); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + zuf(-7, 7), y + l / 2, x + zuf(-5, 5), y + l); c.stroke(); } });
  const schiff = new T.Group(), rumpf = new T.Group(); schiff.add(rumpf); rumpf.position.y = 2.55;
  { const g = new T.SphereGeometry(2, 96, 64), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + (rausch(Math.atan2(x, z) * 9 + 30, y * 3 + 20) - .5) * .035; p.setXYZ(i, x * n, y * n * 1.06, z * n); } g.computeVertexNormals();
    rumpf.add(netz(g, new T.MeshStandardMaterial({ map: fasern, bumpMap: fasern, bumpScale: 3, roughness: .95 }))); }
  { const haar = new T.InstancedMesh(new T.CylinderGeometry(.004, .012, .3, 4), stoff('#a87446'), 900), m = new T.Matrix4(), q = new T.Quaternion(), o = new T.Vector3(0, 1, 0); for (let i = 0; i < 900; i++) { const v = new T.Vector3().randomDirection(); if (v.z > .75) v.z *= -1; const d = v.clone().add(new T.Vector3(zuf(-.7, .7), -.9, zuf(-.7, .7))).normalize(); m.compose(v.clone().multiplyScalar(2.06), q.setFromUnitVectors(o, d), new T.Vector3(1, zuf(.5, 1.4), 1)); haar.setMatrixAt(i, m); } rumpf.add(haar); }
  const metall = stoff('#c9a25a', { metalness: .8, roughness: .35 }), gluehen = new T.MeshStandardMaterial({ color: '#ffd98a', emissive: '#ffb347', emissiveIntensity: 1.4, roughness: .3 });
  const beine = []; for (let i = 0; i < 3; i++) { const b = new T.Group(); b.rotation.y = i * 2.094 + .52; const s = netz(rolle, metall, 0, -1.95, 1.35, [.07, 1.5, .07]); s.rotation.x = -.42; b.add(s, netz(rolle, stoff('#7b3fbf'), 0, -2.6, 1.66, [.34, .1, .34])); rumpf.add(b); beine.push(b); }
  const rotor = new T.Group(); rotor.position.y = 2.1; rumpf.add(rotor, netz(rolle, metall, 0, 2.15, 0, [.09, .35, .09])); for (let i = 0; i < 7; i++) { const d = new T.Group(); d.rotation.y = i * .8976; const w = netz(blatt, stoff('#7fce6a', { side: T.DoubleSide, emissive: '#3f9a3a', emissiveIntensity: .35 }), 0, .22, 0, [1.1, .95, 1]); w.rotation.x = 1.3; d.add(w); rotor.add(d); }
  for (const s of [-1, 1]) { const f = new T.Group(); f.position.set(s * 1.32, .72, 1.42); f.lookAt(s * 6, 3.3, 6.5); const ring = netz(new T.TorusGeometry(.3, .06, 12, 32), metall); f.add(ring, netz(new T.CircleGeometry(.3, 32), gluehen, 0, 0, .01)); rumpf.add(f); }
  const lichter = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, l = netz(kugel, new T.MeshStandardMaterial({ color: farben[i % farben.length], emissive: farben[i % farben.length], emissiveIntensity: 1.6 }), Math.cos(a) * 1.82, 1.08 + Math.sin(i * 1.57) * .08, Math.sin(a) * 1.82, .07); l.castShadow = false; lichter.push(l); rumpf.add(l); }
  const tuerRahmen = new T.Group(); tuerRahmen.position.set(0, -.35, 1.86); rumpf.add(tuerRahmen);
  tuerRahmen.add(netz(new T.TorusGeometry(.92, .1, 14, 48), metall), netz(new T.CircleGeometry(.92, 40), new T.MeshBasicMaterial({ color: '#ffdf9e' }), 0, 0, -.02));
  const angel = new T.Group(); angel.position.set(-.86, 0, .08); tuerRahmen.add(angel);
  const holz = bild(256, 256, (c, w) => { c.fillStyle = '#c9864b'; c.fillRect(0, 0, w, w); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#bd7a42' : '#d29356'; c.fillRect(i * 43, 0, 41, w); } for (let i = 0; i < 160; i++) { c.strokeStyle = 'rgba(80,40,15,.25)'; c.beginPath(); const x = Math.random() * w; c.moveTo(x, 0); c.bezierCurveTo(x + 5, 80, x - 5, 160, x + 3, w); c.stroke(); } });
  const blatt3 = netz(new T.CylinderGeometry(.86, .86, .12, 48), [stoff('#8a5a34'), new T.MeshStandardMaterial({ map: holz, roughness: .7 }), stoff('#8a5a34')], .86, 0, 0); blatt3.rotation.x = Math.PI / 2; angel.add(blatt3);
  angel.add(netz(new T.TorusGeometry(.3, .055, 12, 32), metall, .86, .3, .08), netz(new T.CircleGeometry(.29, 32), new T.MeshStandardMaterial({ color: '#2a1550', roughness: .2 }), .86, .3, .07), netz(new T.TorusGeometry(.13, .03, 10, 24), metall, .86, -.32, .13));
  aussen.add(schiff); const dampfA = wolke(aussen);

  // ================= Das Wesen (nach dem Playtopium-Auge)
  const macheAuge = () => { const a = new T.Group(), ball = new T.Group(); a.add(ball);
    const iris = bild(512, 512, (c, w) => { c.fillStyle = '#fffbe0'; c.fillRect(0, 0, w, w); const g = c.createRadialGradient(256, 256, 8, 256, 256, 250); g.addColorStop(0, '#fff6b8'); g.addColorStop(.35, '#ffd95e'); g.addColorStop(.75, '#ff9d3c'); g.addColorStop(1, '#d9641f'); c.fillStyle = g; c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fill(); for (let i = 0; i < 260; i++) { const q = Math.random() * 6.283; c.strokeStyle = i % 3 ? 'rgba(200,80,10,.28)' : 'rgba(255,250,200,.5)'; c.lineWidth = zuf(1, 4); c.beginPath(); c.moveTo(256 + Math.cos(q) * zuf(50, 110), 256 + Math.sin(q) * zuf(50, 110)); c.lineTo(256 + Math.cos(q + .05) * 245, 256 + Math.sin(q + .05) * 245); c.stroke(); } });
    const kugelAuge = netz(new T.SphereGeometry(.56, 48, 36), new T.MeshPhysicalMaterial({ color: '#fff3c9', roughness: .15, clearcoat: 1 }));
    const g = new T.SphereGeometry(.566, 48, 24, 0, 6.2832, 0, .98); g.rotateX(Math.PI / 2); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, .5 + p.getX(i) / .96, .5 + p.getY(i) / .96);
    ball.add(kugelAuge, netz(g, new T.MeshPhysicalMaterial({ map: iris, roughness: .12, clearcoat: 1, emissive: '#ff9d3c', emissiveMap: iris, emissiveIntensity: .22 })));
    const pg = new T.SphereGeometry(.572, 32, 24, 0, 6.2832, 0, .62); pg.rotateX(Math.PI / 2); const pupille = netz(pg, new T.MeshPhysicalMaterial({ color: '#14062f', roughness: .05, clearcoat: 1 })); pupille.castShadow = false; ball.add(pupille);
    a.add(netz(kugel, new T.MeshBasicMaterial({ color: '#fff' }), -.17, .22, .5, [.075, .09, .04]), netz(kugel, new T.MeshBasicMaterial({ color: '#fff' }), .16, -.13, .54, .03));
    const lid = (o) => { const m = netz(new T.SphereGeometry(.6, 40, 20, 0, 6.2832, 0, Math.PI / 2), new T.MeshPhysicalMaterial({ color: o ? '#a052e8' : '#6a2fc4', roughness: .5, side: T.DoubleSide, sheen: 1, sheenColor: '#ff9ecb' })); if (!o) m.rotation.x = Math.PI; const h = new T.Group(); h.add(m); a.add(h); return h; };
    a.userData = { ball, pupille, ob: lid(true), un: lid(false) }; return a; };
  // Lider: auf = 1 weit offen, 0 zu
  const lider = (a, auf, lieb = 0) => { a.userData.ob.rotation.x = mix(.42, -.72, auf); a.userData.un.rotation.x = mix(.38, .78, auf) - lieb * .5; };
  const guck = macheAuge(); guck.scale.setScalar(.46); guck.position.set(.86, .3, -.12); guck.visible = false; angel.add(guck);

  const wesen = new T.Group(), koerper = new T.Group(); wesen.add(koerper);
  const uhr = { value: 0 };
  { const g = new T.SphereGeometry(1, 120, 90), p = g.attributes.position, f = [], v = new T.Vector3(), c = new T.Color(), A = new T.Color('#ff9ecb'), B = new T.Color('#8a3ff0'), C = new T.Color('#2a1068');
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const w = Math.atan2(v.x, v.z), y = v.y, unten = kl((-y - .15) / .85, 0, 1);
      const q = Math.pow(Math.pow(Math.abs(v.x), 2.7) + Math.pow(Math.abs(v.y), 2.7) + Math.pow(Math.abs(v.z), 2.7), -1 / 2.7);
      const lapp = Math.cos(w * 5 + .4); let R = q * (1 + .035 * Math.sin(w * 3 + y * 4) + unten * lapp * .16);
      const o = [v.x * R * 1.02, v.y * R * 1.12, v.z * R * .88]; if (y < -.2) o[1] += unten * unten * (.42 - lapp * .32) * (1 - Math.pow(Math.max(0, lapp), 2) * .7);
      if (y > .3) o[1] += .06 * Math.sin(v.x * 4 + .6);
      p.setXYZ(i, ...o); const t = kl(.5 - (o[0] * -.32 + o[1] * .42 + o[2] * .12), 0, 1); t < .42 ? c.copy(A).lerp(B, t / .42) : c.copy(B).lerp(C, (t - .42) / .58); f.push(c.r, c.g, c.b); }
    g.setAttribute('color', new T.Float32BufferAttribute(f, 3)); g.computeVertexNormals();
    const m = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .42, clearcoat: .35, clearcoatRoughness: .5, sheen: 1, sheenColor: '#ffb8e0', sheenRoughness: .4 });
    m.onBeforeCompile = s => { s.uniforms.uhr = uhr; s.vertexShader = 'uniform float uhr;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * (sin(position.y*4.2+uhr*2.1)*.018 + sin(position.x*5.+uhr*1.6)*.016 + sin(position.z*6.-uhr*2.6)*.012);');
      s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float rand1 = pow(1.-clamp(dot(normalize(vNormal), normalize(vViewPosition)),0.,1.),2.6); outgoingLight += vec3(1.,.45,.85)*rand1*.5;\n#include <opaque_fragment>'); };
    koerper.add(netz(g, m)); }
  const auge = macheAuge(); auge.position.set(0, .3, .5); auge.scale.set(1.22, 1.05, 1); koerper.add(auge);
  const dunkel = stoff('#1b0b4b', { roughness: .4 }), mund = netz(kugel, dunkel, 0, -.42, .84, [.24, .02, .06]), zunge = netz(kugel, stoff('#ff6f9f', { roughness: .4 }), 0, -.45, .87, [.1, .01, .05]);
  const laecheln = netz(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(-.3, .1, -.06), new T.Vector3(0, -.2, .07), new T.Vector3(.3, .1, -.06)), 20, .028, 8), dunkel, 0, -.42, .88);
  koerper.add(mund, zunge, laecheln); const backen = [-1, 1].map(s => { const b = netz(kugel, new T.MeshStandardMaterial({ color: '#ff7fb8', transparent: true, opacity: .55, roughness: .8 }), s * .6, -.3, .74, [.14, .09, .05]); b.castShadow = false; koerper.add(b); return b; });
  const spross = new T.Group(); spross.position.set(.08, 1.08, 0); koerper.add(spross); for (let i = 0; i < 3; i++) { const w = netz(blatt, stoff('#6cc46a', { side: T.DoubleSide }), 0, 0, 0, .24); w.rotation.set(.5, 0, 0); const d = new T.Group(); d.rotation.y = i * 2.1; d.add(w); spross.add(d); }
  const hut = new T.Group(); hut.position.set(0, 1.0, 0); hut.add(netz(rolle, weiss, 0, .14, 0, [.46, .3, .46])); for (let i = 0; i < 7; i++) hut.add(netz(kugel, weiss, i ? Math.cos(i) * .36 : 0, .5 + (i ? 0 : .14), i ? Math.sin(i) * .36 : 0, .3)); hut.scale.setScalar(.001); koerper.add(hut);
  const haut = new T.MeshPhysicalMaterial({ color: '#8a3ff0', roughness: .45, clearcoat: .3, sheen: 1, sheenColor: '#ffb8e0' });
  const arme = [-1, 1].map(s => { const arm = netz(new T.BufferGeometry(), haut), hand = new T.Group(); hand.add(netz(kugel, haut, 0, 0, 0, .16)); for (let i = -1; i < 2; i++) hand.add(netz(kugel, haut, i * .11, .12 - Math.abs(i) * .03, .05, .075)); wesen.add(arm, hand); return { s, arm, hand, p: new T.Vector3(s * 1.2, .8, .5), v: new T.Vector3(), ziel: new T.Vector3() }; });

  // ================= Drinnen: Stube und Küche in der Kokosnuss
  const innen = new T.Scene(); innen.background = new T.Color('#4a2a16');
  innen.add(new T.HemisphereLight('#fff1dc', '#b07a55', 1.25)); const lampe = new T.SpotLight('#ffe2b0', 130, 24, .95, .8, 1.7); lampe.position.set(-2.6, 6.6, 6); lampe.castShadow = true; lampe.shadow.mapSize.set(1024, 1024); lampe.shadow.bias = -.0005; lampe.shadow.normalBias = .03; innen.add(lampe, lampe.target);
  const gegen = new T.PointLight('#b48cff', 22, 12); innen.add(gegen);
  const fleisch = bild(512, 512, (c, w) => { c.fillStyle = '#fbf3e6'; c.fillRect(0, 0, w, w); for (let i = 0; i < 1500; i++) { c.fillStyle = i % 2 ? 'rgba(226,205,178,.28)' : 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * w, zuf(2, 16), zuf(1, 5), 0, 0, 7); c.fill(); } });
  const raum = x => { const g = new T.Group(); g.position.x = x; const w = new T.Mesh(new T.SphereGeometry(7, 64, 40), new T.MeshStandardMaterial({ map: fleisch, bumpMap: fleisch, bumpScale: 2, side: T.BackSide, roughness: .85 })); w.position.y = 2.2; w.receiveShadow = true; g.add(w); const b = netz(rolle, new T.MeshStandardMaterial({ map: holz, roughness: .8 }), 0, -.1, 0, [6.6, .1, 6.6]); g.add(b); innen.add(g); return g; };
  const KX = 13, stube = raum(0), kueche = raum(KX);
  const kreis = (g, c, rad, y) => { const t = netz(rolle, stoff(c, { roughness: 1 }), 0, y, .2, [rad, .03, rad]); g.add(t); };
  ['#e8488a', '#ffd95e', '#7b3fbf', '#fbf3e6', '#2f9e6e'].forEach((c, i) => kreis(stube, c, 2.7 - i * .42, -.03 + i * .008));
  const blick = new T.WebGLRenderTarget(640, 640, { type: T.HalfFloatType, samples: 2 }), blickKam = new T.PerspectiveCamera(62, 1, .1, 400); blickKam.position.set(0, 2.6, 2); blickKam.lookAt(0, 3.4, -20);
  const fenster = (g, x, y, z, rad) => { const f = new T.Group(); f.position.set(x, y, z); f.lookAt(g.position.x, 1.8, 7); f.rotation.y = Math.atan2(-x, 9 - z); f.rotation.x = 0; f.add(new T.Mesh(new T.CircleGeometry(rad, 64), new T.MeshBasicMaterial({ map: blick.texture })), netz(new T.TorusGeometry(rad, .17, 16, 64), stoff('#7a4a2a'))); for (let i = 0; i < 8; i++) f.add(netz(kugel, metall, Math.cos(i * .785) * rad, Math.sin(i * .785) * rad, .15, .06)); g.add(f); };
  fenster(stube, 0, 2.9, -5.1, 2.15); fenster(kueche, 0, 3.4, -5.1, 1.5);
  const kette = (g, y) => { for (let i = 0; i < 17; i++) { const t = i / 16, x = -5 + t * 10, l = netz(kugel, new T.MeshStandardMaterial({ color: farben[i % 6], emissive: farben[i % 6], emissiveIntensity: 1.3 }), x, y - Math.sin(t * Math.PI * 3) ** 2 * .35, -4.2 + Math.abs(x) * .42, .09); l.castShadow = false; g.add(l); lichter.push(l); } }; kette(stube, 5.7); kette(kueche, 5.6);
  // Regal, Pflanze, Teekanne (Stube)
  { const reg = new T.Group(); reg.position.set(-4.3, 0, -2.3); reg.rotation.y = .75; for (let e = 0; e < 4; e++) { reg.add(netz(new T.BoxGeometry(2.3, .1, .6), rinde, 0, .5 + e * .95, 0)); let x = -1; while (x < 1) { const b = zuf(.09, .2), h = zuf(.45, .75); if (Math.random() < .85) { const k = netz(new T.BoxGeometry(b, h, .42), stoff(farben[Math.floor(Math.random() * 6)]), x + b / 2, .55 + e * .95 + h / 2, 0); k.rotation.z = Math.random() < .15 ? .15 : 0; reg.add(k); } x += b + .02; } } stube.add(reg);
    const t = new T.Group(); t.position.set(4.1, 0, -1.8); t.add(netz(new T.CylinderGeometry(.55, .4, .8, 20), stoff('#e8488a'), 0, .4, 0)); for (let i = 0; i < 9; i++) { const w = netz(blatt, stoff('#4fa65a', { side: T.DoubleSide }), 0, .8, 0, zuf(.8, 1.25)); w.rotation.x = zuf(.3, .9); const d = new T.Group(); d.rotation.y = i * .7; d.add(w); t.add(d); } stube.add(t); wedel.push(t); }
  // Küche: Regale mit Gläsern, Kräuter, Pfannen
  for (let e = 0; e < 3; e++) for (const s of [-1, 1]) { const b = new T.Group(); b.position.set(s * 3.9, 1.2 + e * 1.15, -2.9); b.rotation.y = -s * .75; b.add(netz(new T.BoxGeometry(2.4, .1, .55), rinde)); for (let i = 0; i < 5; i++) { const c = farben[(i + e * 2 + (s > 0 ? 3 : 0)) % 6], h = zuf(.3, .55); b.add(netz(rolle, new T.MeshPhysicalMaterial({ color: c, transparent: true, opacity: .82, roughness: .1, clearcoat: 1, emissive: c, emissiveIntensity: .25 }), -.95 + i * .47, .05 + h / 2, 0, [.16, h, .16]), netz(rolle, rinde, -.95 + i * .47, .1 + h, 0, [.12, .1, .12])); } kueche.add(b); }
  // Kessel
  const kessel = new T.Group(); kessel.position.set(KX, 0, 1.75); { const prof = new T.SplineCurve([[.02, .1], [.6, .14], [.95, .42], [1.02, .75], [.88, 1.03], [.99, 1.12], [.9, 1.17], [.82, 1.04], [.9, .7]].map(a => new T.Vector2(...a))).getPoints(48); kessel.add(netz(new T.LatheGeometry(prof, 48), new T.MeshStandardMaterial({ color: '#35304a', metalness: .6, roughness: .45, side: T.DoubleSide }))); for (let i = 0; i < 9; i++) { const f = netz(kegel, new T.MeshBasicMaterial({ color: i % 2 ? '#ffb347' : '#ff6a3c' }), Math.cos(i * .7) * .55, .02, Math.sin(i * .7) * .55, [.14, .35, .14]); f.castShadow = false; f.userData.flamme = i; kessel.add(f); } }
  const suppe = netz(new T.CircleGeometry(.86, 40), new T.MeshPhysicalMaterial({ color: '#7fd6c0', emissive: '#2f9e8e', emissiveIntensity: .5, roughness: .1, clearcoat: 1 }), 0, .98, 0); suppe.rotation.x = -Math.PI / 2; kessel.add(suppe); const blasen = [...Array(8)].map((_, i) => { const b = netz(kugel, suppe.material, 0, 1, 0, .1); b.userData = { a: i * .8, q: zuf(.2, .7), t: Math.random() }; kessel.add(b); return b; }); innen.add(kessel);
  const loeffel = new T.Group(); loeffel.add(netz(rolle, stoff('#d9a066'), 0, .7, 0, [.045, 1.6, .045]), netz(kugel, stoff('#d9a066'), 0, -.1, 0, [.16, .2, .06])); innen.add(loeffel);
  const schachtel = new T.Group(); schachtel.add(netz(new T.BoxGeometry(1, .3, 1), stoff('#7b3fbf')), netz(new T.BoxGeometry(1.04, .16, 1.04), stoff('#ffd95e'), 0, .14, 0)); schachtel.visible = false; schachtel.rotation.x = .7; innen.add(schachtel);

  // Sitzkissen, Zauberbücher, Requisiten: ziehen mit in die Küche
  const trupp = new T.Group(); innen.add(trupp); trupp.add(wesen); wesen.position.set(0, 1.12, 0);
  const kissen = netz(kugel, stoff('#f08a24', { roughness: 1 }), 0, .1, 0, [1.25, .22, 1.05]); stube.add(kissen);
  const MITTE = (farben.length - 1) / 2, platz = i => (i - MITTE) * .345, tiefe = i => 2.05 - Math.abs(i - MITTE) * .08 + (i % 2) * .05;
  const seiten = stoff('#fff4d8'), buch3 = farben.map((c, i) => { const b = new T.Group(); b.position.set(platz(i), .3, tiefe(i)); b.rotation.y = -(i - MITTE) * .06; const m = stoff(c, { emissive: c, emissiveIntensity: .05 });
    const bl = netz(new T.BoxGeometry(.38, .52, .11), seiten); const vorn = new T.Group(); vorn.position.set(-.21, 0, .075); vorn.add(netz(new T.BoxGeometry(.43, .58, .03), m, .215, 0, 0), netz(new T.TorusGeometry(.09, .018, 8, 24), gluehen, .215, .02, .02), netz(kugel, gluehen, .215, .02, .02, [.02, .06, .01]));
    b.add(bl, vorn, netz(new T.BoxGeometry(.43, .58, .03), m, 0, 0, -.075), netz(new T.BoxGeometry(.03, .58, .18), m, -.215, 0, 0)); b.traverse(n => n.userData.buch = i); trupp.add(b); return { b, vorn, m, voll: 0, y: .3, auf: 0, hopp: 0 }; });
  const tasse = new T.Group(); tasse.add(netz(new T.CylinderGeometry(.17, .12, .24, 24, 1, true), stoff('#fff', { side: T.DoubleSide, roughness: .2 })), netz(new T.CircleGeometry(.155, 24).rotateX(-1.571), stoff('#b5651d', { roughness: .1 }), 0, .08, 0), netz(new T.TorusGeometry(.08, .022, 8, 20), stoff('#fff'), .2, 0, 0)); trupp.add(tasse);
  const feder3 = new T.Group(); { const w = netz(blatt, stoff('#fff6ff', { side: T.DoubleSide }), 0, 0, 0, .4); feder3.add(w, netz(rolle, gluehen, 0, -.05, 0, [.01, .2, .01])); } trupp.add(feder3);
  const heft = new T.Group(); for (const s of [-1, 1]) { const d = netz(new T.BoxGeometry(.5, .03, .62), seiten, s * .25, .04, 0), u = netz(new T.BoxGeometry(.53, .03, .66), stoff('#7b3fbf'), s * .26, .01, 0); d.rotation.z = u.rotation.z = s * .14; heft.add(d, u); } trupp.add(heft);
  const fuesse = new T.Group(); [-1, 1].forEach(s => { const f = new T.Group(); f.position.set(s * .36, 0, 0); const sock = stoff(s < 0 ? '#3a8fd6' : '#ffd95e', { roughness: 1 }), k = netz(new T.CapsuleGeometry(.2, .42, 8, 20), sock, 0, 0, 0, [1, 1, .85]); f.add(k, netz(new T.CapsuleGeometry(.19, 1.2, 8, 16).rotateX(1.571), sock, 0, -.26, .75)); for (let i = 0; i < 3; i++) f.add(netz(new T.TorusGeometry(.17, .03, 8, 24).rotateX(1.571), stoff('#e8488a', { roughness: 1 }), 0, -.05 + i * .13, 0, [1.18, 1, 1])); f.rotation.x = -.15; fuesse.add(f); }); trupp.add(fuesse);
  const glitzer = wolke(innen);
  // Zeichen neben dem Kopf: Fragezeichen, Ausrufezeichen, Glühbirne
  const zeichen = {}; for (const [n, c] of [['?', '#ffd95e'], ['!', '#ff7fb0']]) { const t = bild(128, 128, (x, w) => { x.clearRect(0, 0, w, w); x.font = '900 112px Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 12; x.lineJoin = 'round'; x.strokeStyle = '#2a1068'; x.strokeText(n, 64, 68); x.fillStyle = c; x.fillText(n, 64, 68); }); zeichen[n] = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); }
  { const b = new T.Group(); b.add(netz(kugel, new T.MeshStandardMaterial({ color: '#fff3b0', emissive: '#ffd23c', emissiveIntensity: 1.8 }), 0, .12, 0, .2), netz(rolle, metall, 0, -.13, 0, [.09, .14, .09])); for (let i = 0; i < 7; i++) { const w = i / 6 * 3.6 - .23; b.add(netz(rolle, gluehen, Math.cos(w) * .36, .12 + Math.sin(w) * .36, 0, [.014, .1, .014])); b.children.at(-1).rotation.z = w - 1.571; } b.traverse(n => n.castShadow = false); zeichen.birne = b; } for (const n in zeichen) { zeichen[n].visible = false; zeichen[n].userData.k = 0; trupp.add(zeichen[n]); }

  // ================= Zustand und Bewegung
  let wo = 'aussen', haltung = 'ruhe', laune = 'neugier', zeit = 0, nick = 0, stups = 0, stupsV = 0, blinzel = 2, zu = 0, rueht = false, drehen = 1, fliegt = false, naechsteLaune = 0;
  const maus = new T.Vector2(0, .1), blickZ = new T.Vector2(), sicht = { p: new T.Vector3(0, 3, 20), z: new T.Vector3(0, 3, 0) }, V = (x, y, z) => new T.Vector3(x, y, z);
  const da = { tasse: 0, feder: 0, heft: 0, fuesse: 0, hut: 0, loeffel: 0 };
  const abstand = (breite, min) => Math.max(min, breite / (.828 * kam.aspect));
  const groesse = () => { const w = leinwand.clientWidth || innerWidth, h = leinwand.clientHeight || innerHeight; r.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix(); }; groesse(); addEventListener('resize', groesse);
  addEventListener('pointermove', e => { maus.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); letzteMaus = zeit; }); let letzteMaus = -9;
  const strahl = new T.Raycaster(); const treffer = e => { strahl.setFromCamera(V(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), kam); return wo === 'aussen' ? (strahl.intersectObject(schiff, true)[0] ? { schiff: 1 } : null) : (() => { const t = strahl.intersectObjects([...buch3.map(b => b.b), koerper], true)[0]; return t && (t.object.userData.buch !== undefined ? { buch: t.object.userData.buch } : { wesen: 1 }); })(); };
  leinwand.addEventListener('click', e => { const t = treffer(e); if (t) Szene.beiKlick?.(t); });
  leinwand.addEventListener('pointermove', e => { leinwand.style.cursor = treffer(e) ? 'pointer' : ''; });

  const posen = {
    ruhe: t => [[-1.05, .62 + Math.sin(t * 1.3) * .05, .85], [1.05, .62 + Math.sin(t * 1.3 + 1) * .05, .85]],
    hoeren: t => [[-.5, .5, 1.12], [.45, .52 + Math.sin(t) * .02, 1.14]],
    tee: t => [[-1.0, .6, .9], [.62, .95 + Math.max(0, Math.sin(t * .9)) * .12, 1.25]],
    schreiben: t => [[-.55, .42, 1.2], [.3 + Math.sin(t * 9) * .17, .62 + Math.sin(t * 17) * .04, 1.3 + Math.cos(t * 4) * .1]],
    fuesse: t => [[-.42, .62 + Math.sin(t * 5) * .1, 1.85], [.42, .62 + Math.sin(t * 5 + 3) * .1, 1.85]],
    reden: t => [[-1.05 - Math.sin(t * 2.3) * .15, 1.0 + Math.sin(t * 3.1) * .25, .95], [1.05 + Math.sin(t * 2.7) * .15, 1.0 + Math.sin(t * 2.6 + 2) * .28, .95]],
    jubel: t => [[-1.15, 2.3 + Math.sin(t * 9) * .15, .4], [1.15, 2.3 + Math.sin(t * 9 + 1) * .15, .4]],
    denken: t => [[-.5, .5, 1.12], [.45, .5, 1.14]],
    kinn: t => [[-.55, .45, 1.1], [.3, .72 + Math.sin(t * 1.4) * .03, 1.12]],
    auf_ab: t => [[-.75, .55, -.75], [.75, .55, -.75]],
    kopfstand: t => [[-.75, .1, .45], [.75, .1, .45]],
    schweben: t => [[-1.15, 1.05 + Math.sin(t * 1.2) * .05, .7], [1.15, 1.05 + Math.sin(t * 1.2) * .05, .7]],
    tippen: t => [[-1.0, .7, .9], [.72, 1.72 + Math.abs(Math.sin(t * 7)) * .12, .7]],
    fixieren: t => [[-.7, .35, 1.0], [.7, .35, 1.0]],
    lauschgang: t => [[-.4, .55, 1.12], [.4, .55, 1.12]],
    kratzen: t => [[-1.1, .6, .8], [.6 + Math.sin(t * 13) * .1, 2.12 + Math.sin(t * 13) * .05, .35]],
    schief: t => [[-1.3, 1.15, .6], [1.3, 1.15, .6]],
    schwindel: t => [[-1.35, 1.3 + Math.sin(t * 6) * .3, .5], [1.35, 1.3 - Math.sin(t * 6) * .3, .5]],
    blitz: t => [[-1.15, .9, .8], [.85, 2.45 + Math.sin(t * 12) * .06, .5]],
    strecken: t => [[-1.0, 2.4, .1], [1.0, 2.4, .1]],
    fenster: t => [[-.75, .55, -.75], [.75, .55, -.75]],
    spaziergang: t => [[-1.05, .7 + Math.sin(t * 7) * .15, .5 + Math.sin(t * 7) * .3], [1.05, .7 - Math.sin(t * 7) * .15, .5 - Math.sin(t * 7) * .3]],
    kochen: t => [[-1.1, 1.2, 1.2], [Math.cos(t * 2.6) * .4 + .1, 1.95, 1.65 + Math.sin(t * 2.6) * .3]] };
  const bogen = new T.QuadraticBezierCurve3(V(), V(), V());
  // Gesten: kurze Auftritte über der Haltung. Danach geht es zurück aufs Kissen.
  const DENKARTEN = ['auf_ab', 'kinn', 'schreiben', 'fixieren', 'kopfstand', 'tippen', 'schweben'], PAUSEN = ['spaziergang', 'fenster', 'fixieren', 'strecken', 'spaziergang', 'kinn'], LAUSCHEN = ['fixieren', 'lauschgang', 'schief'], WIRR = ['kratzen', 'schief', 'schwindel'];
  const DAUER = { auf_ab: 5.5, kinn: 3.4, schreiben: 3.6, fixieren: 2.8, kopfstand: 4, tippen: 3, schweben: 4.2, kratzen: 2.8, schief: 2.4, schwindel: 2.4, blitz: 2, strecken: 1.8, fenster: 5, spaziergang: 6, lauschgang: 6 };
  let geste = null, langeweile = 6; const zuletzt = {}; const geh = { zx: 0, zz: 0, schritt: 0, dreh: 0, um: 0, hoch: 0, unterwegs: false };
  const waehle = (liste, name) => { const l = liste.filter(x => x !== zuletzt[name] && !(ruhig && /kopfstand|schwindel|auf_ab|gang/.test(x))), n = l[Math.floor(Math.random() * l.length)]; zuletzt[name] = n; return n; };
  const weite = () => Math.min(2.3, Math.max(.35, kam.position.z * .414 * kam.aspect - 1.25)), nachHause = () => { geh.zx = geh.zz = 0; };
  const mach = n => { if (!posen[n] || wo === 'aussen' || fliegt) return; const gang = wo === 'stube'; geste = { n, t: 0, d: DAUER[n] || 2.5, i: 0 }; nachHause(); if (!gang) return; const w = weite(), s = Math.random() < .5 ? -1 : 1; geste.s = s;
    if (n === 'auf_ab') geh.zx = s * w; if (n === 'spaziergang') { geh.zx = s * w; geh.zz = -1.3; } if (n === 'lauschgang') { geh.zx = s * w * .7; geh.zz = -.4; } if (n === 'fenster') { geh.zx = s * .3; geh.zz = -2.1; } if (n === 'fixieren') geh.zz = .55; };
  const gehen = (d, P) => { const p = wesen.position, frei = wo === 'stube' && !fliegt; if (!frei) { p.x = mix(p.x, 0, 1 - Math.exp(-d * 8)); p.z = mix(p.z, 0, 1 - Math.exp(-d * 8)); geh.unterwegs = false; if (!fliegt) wesen.rotation.y = mix(wesen.rotation.y, 0, 1 - Math.exp(-d * 6)); geh.dreh = wesen.rotation.y; return; }
    const dx = geh.zx - p.x, dz = geh.zz - p.z, l = Math.hypot(dx, dz), v = (P === 'auf_ab' ? 1.7 : P === 'lauschgang' ? .55 : 1.35) * d; geh.unterwegs = l > .03; if (geh.unterwegs) { const k = Math.min(1, v / l); p.x += dx * k; p.z += dz * k; geh.schritt += d * (P === 'lauschgang' ? 5 : 9.5); }
    else if (geste) { if (P === 'auf_ab') geh.zx = -geh.zx; else if (P === 'spaziergang' && geste.i < 2) { geste.i++; geh.zx = -geste.s * weite() * (geste.i === 1 ? .8 : -.3); geh.zz = geste.i === 1 ? -.8 : .2; } }
    const zurKamera = Math.atan2(-p.x, sicht.p.z - p.z), ziel = P === 'fenster' && !geh.unterwegs ? Math.PI * .86 * (geste?.s || 1) : geh.unterwegs && P !== 'lauschgang' && P !== 'fixieren' && l > .15 ? Math.atan2(dx, dz) * .82 : zurKamera; let dw = ziel - geh.dreh; dw = Math.atan2(Math.sin(dw), Math.cos(dw)); geh.dreh += dw * (1 - Math.exp(-d * 6)); wesen.rotation.y = geh.dreh;
    const heim = kl(1 - Math.hypot(p.x, p.z) / 1.0, 0, 1), hoch = P === 'schweben' ? .5 + Math.sin(zeit * 1.5) * .07 : P === 'kopfstand' ? .16 : P === 'blitz' && geste ? Math.sin(Math.min(1, geste.t / .5) * Math.PI) * .6 : 0; geh.hoch = P === 'blitz' ? hoch : mix(geh.hoch, hoch, 1 - Math.exp(-d * 4));
    p.y = mix(.88, 1.12, heim * heim * (3 - 2 * heim)) + geh.hoch + (geh.unterwegs ? Math.abs(Math.sin(geh.schritt)) * .1 : 0); wesen.rotation.z = geh.unterwegs ? Math.sin(geh.schritt) * .07 : mix(wesen.rotation.z, 0, .1); };

  const tick = d => {
    zeit += d; uhr.value = zeit; himmel.material.uniforms.t.value = zeit;
    for (const l of [...laeufe]) { l.t += d; const k = Math.min(1, l.t / l.dauer); l.tu(l.kurve(k), k); if (k >= 1) { laeufe.splice(laeufe.indexOf(l), 1); l.ok(); } }
    lichter.forEach((l, i) => l.material.emissiveIntensity = 1.1 + Math.sin(zeit * 2 + i * 1.7) * .7);
    wedel.forEach((w, i) => w.rotation.z = Math.sin(zeit * .8 + i) * .04);
    const pegel = Szene.pegel ? Szene.pegel() : 0;
    if (geste && (geste.t += d) > geste.d) { geste = null; nachHause(); langeweile = haltung === 'hoeren' ? zuf(4, 8) : zuf(5, 11); }
    if (!geste && wo !== 'aussen' && !fliegt) { if (haltung === 'denken') mach(waehle(wo === 'stube' ? DENKARTEN : ['kinn', 'tippen', 'fixieren'], 'd')); else if (haltung === 'lauschgang') mach('lauschgang'); else if (!ruhig && (haltung === 'ruhe' || haltung === 'hoeren') && (langeweile -= d) < 0) { mach(waehle(haltung === 'hoeren' ? LAUSCHEN : wo === 'stube' ? PAUSEN : ['kinn', 'strecken'], haltung)); if (Szene.beiGeste) Szene.beiGeste(geste?.n); } }
    const P = geste ? geste.n : haltung; gehen(d, P); const daheim = Math.hypot(wesen.position.x, wesen.position.z) < .25;
    // draußen lebt es immer, auch durchs Fenster
    { const { p, g, v, n } = flirr; for (let i = 0; i < n; i++) { p[i * 3] += Math.sin(zeit * .6 + i) * d * .35; p[i * 3 + 1] += (v < 0 ? v * d * (.6 + (i % 5) * .12) : Math.sin(zeit * v * 3 + i * 2) * d * .4); if (p[i * 3 + 1] < -.3) p[i * 3 + 1] = 11; } g.attributes.position.needsUpdate = true; }
    if (wasser) { const p = wasser.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * .55 + zeit * 1.1) * .07 + Math.cos(p.getZ(i) * .7 + zeit * .9) * .06); p.needsUpdate = true; if (Math.floor(zeit * 8) % 2) wasser.geometry.computeVertexNormals(); }
    // Blick und Blinzeln
    if ((blinzel -= d) < 0) { blinzel = zuf(1.6, 5); zu = 1; } zu = Math.max(0, zu - d * 6);
    const frei = zeit - letzteMaus > 3; const ziel = P === 'schreiben' ? [0, -.75] : P === 'fuesse' ? [Math.sin(zeit) * .2, -.5] : P === 'kochen' ? [Math.sin(zeit * 2.6) * .3, -.6] : P === 'kinn' ? [-.6 + Math.sin(zeit * .8) * .15, .75] : P === 'auf_ab' ? [Math.sin(zeit * 1.3) * .3, .7] : P === 'tippen' ? [Math.sin(zeit * 2.2) * .7, .45 + Math.cos(zeit * 2.2) * .35] : P === 'schwindel' ? [Math.cos(zeit * 9) * .8, Math.sin(zeit * 9) * .7] : P === 'fixieren' || P === 'lauschgang' || P === 'schief' ? [0, .06] : P === 'blitz' ? [.35, .7] : P === 'kratzen' ? [.5 + Math.sin(zeit * 1.7) * .3, .6] : P === 'fenster' ? [0, .3] : frei ? [Math.sin(zeit * .37) * .22, Math.sin(zeit * .5) * .1] : [maus.x * .8, maus.y * .5]; blickZ.lerp(V(...ziel, 0), 1 - Math.exp(-d * 7));
    const L = { neugier: [1.08, .1, 1], freude: [1, .8, 1.2], staunen: [1.3, 0, 1.6], sanft: [.84, .4, 1.3], albern: [1.12, .55, .7], verwirrt: [.92, 0, .55], geistesblitz: [1.36, .7, 1.7] }[laune] || [1.08, .1, 1], weit = P === 'schweben' ? .04 : P === 'fixieren' ? .66 + Math.sin(zeit * 1.1) * .1 : P === 'blitz' ? 1.38 : P === 'strecken' ? .2 : L[0] + (P === 'hoeren' ? .1 : 0);
    const lid = (weit - Math.max(0, -blickZ.y) * .25) * (1 - Math.sin(Math.min(1, zu) * Math.PI)); auge.userData.lid = mix(auge.userData.lid ?? 1, lid, zu > 0 ? .7 : .16); lider(auge, auge.userData.lid, L[1]);
    auge.userData.ball.rotation.set(-blickZ.y * .55, blickZ.x * .6, 0); const pw = .46 * (P === 'fixieren' ? .5 : P === 'schwindel' ? .4 : L[2]) + pegel * .08; auge.userData.pupille.scale.x = mix(auge.userData.pupille.scale.x, pw, .1); auge.userData.pupille.scale.y = 1.05;
    if (guck.visible) { guck.userData.ball.rotation.set(-maus.y * .5, maus.x * .7 + Math.sin(zeit * 2) * .1, 0); guck.userData.pupille.scale.x = .32; lider(guck, .9 * (1 - Math.sin(Math.min(1, zu) * Math.PI))); }
    backen.forEach(b => b.material.opacity = mix(b.material.opacity, L[1] > .3 ? .85 : .4, .05));
    // Körper: Atem, Wackeln, Nicken, Stupser
    stupsV += (-stups * 130 - stupsV * 7) * d; stups += stupsV * d; nick = Math.max(0, nick - d * 1.5); const nk = Math.sin((1 - nick) * Math.PI * 4) * nick;
    const at = Math.sin(zeit * 1.7) * .018, hops = laune === 'freude' && P === 'ruhe' ? Math.abs(Math.sin(zeit * 4.2)) * .05 : 0;
    koerper.scale.set(1 - at * .6 - stups * .5 - pegel * .02, 1 + at + stups + pegel * .07, 1 - at * .6 - stups * .5);
    koerper.position.y = hops; geh.um = mix(geh.um, P === 'kopfstand' ? 1 : 0, 1 - Math.exp(-d * 5)); koerper.rotation.set(nk * .2 - blickZ.y * .1 + (P === 'schreiben' ? .14 : P === 'fixieren' ? .16 : P === 'strecken' ? -.16 : 0), blickZ.x * .22, Math.sin(zeit * .9) * .03 + (P === 'hoeren' ? Math.sin(zeit * .33) * .1 : 0) + (laune === 'albern' ? Math.sin(zeit * 6) * .06 : 0) + geh.um * Math.PI + (P === 'schief' ? .34 : P === 'schwindel' ? Math.sin(zeit * 7) * .2 : P === 'kinn' ? -.1 : 0));
    const offen = kl(pegel * 1.5, 0, 1), spricht = offen > .06 || laune === 'staunen' || P === 'blitz' || P === 'strecken'; mund.visible = zunge.visible = spricht; laecheln.visible = !spricht; { const m = /kratzen|schief|schwindel/.test(P) && laune === 'verwirrt' ? -.55 : 1; laecheln.scale.y = mix(laecheln.scale.y, m, .15); } const mo = laune === 'staunen' || P === 'blitz' || P === 'strecken' ? Math.max(.09, offen * .2) : offen * .2; mund.scale.set(.2 - offen * .05, .02 + mo, .07); zunge.scale.set(.1, .01 + mo * .4, .05); zunge.position.y = -.42 - mo * .5;
    spross.rotation.set(Math.sin(zeit * 1.9) * .15 + stups, 0, Math.sin(zeit * 1.4) * .15 - blickZ.x * .3);
    // Arme
    const H = (posen[P] || posen.ruhe)(zeit); arme.forEach((a, i) => { a.ziel.set(...H[i]).y -= wesen.position.y; a.v.addScaledVector(a.ziel.clone().sub(a.p), d * 90).multiplyScalar(Math.exp(-d * 13)); a.p.addScaledVector(a.v, d); const s = V(a.s * .86, -.08 + koerper.position.y, .22); bogen.v0.copy(s); bogen.v2.copy(a.p); bogen.v1.copy(s).add(a.p).multiplyScalar(.5).add(V(a.s * .42, -.28, .15)); a.arm.geometry.dispose(); a.arm.geometry = new T.TubeGeometry(bogen, 16, .1, 10); a.hand.position.copy(a.p); a.hand.rotation.z = -a.s * .4; });
    // Requisiten
    const will = { tasse: P === 'tee' && daheim, feder: P === 'schreiben' && daheim, heft: P === 'schreiben' && daheim, fuesse: P === 'fuesse', hut: wo === 'kueche', loeffel: wo === 'kueche' }; for (const k in da) da[k] = mix(da[k], will[k] ? 1 : 0, 1 - Math.exp(-d * 7));
    const an = (o, k, s = 1) => { o.visible = k > .02; o.scale.setScalar(Math.max(.001, k * s)); }; const hand = arme[1].p; an(tasse, da.tasse); tasse.position.set(hand.x + .02, hand.y + 1.3, hand.z + .1); an(feder3, da.feder); feder3.position.set(hand.x + .05, hand.y + 1.16, hand.z + .12); feder3.rotation.set(-.3, 0, -.5 + Math.sin(zeit * 9) * .2); an(heft, da.heft, 1.15); heft.position.set(.05, .52, 1.32); heft.rotation.x = .5; an(hut, da.hut); hut.rotation.z = -.12 + Math.sin(zeit * 1.4) * .05; spross.visible = da.hut < .5;
    fuesse.visible = da.fuesse > .02; fuesse.position.set(0, .62, 2.1 + (1 - da.fuesse) * 3); fuesse.children.forEach((f, i) => f.rotation.z = Math.sin(zeit * 5 + i * 3) * .13);
    if (da.tasse > .8 && Math.random() < d * 8) glitzer.puff(V(tasse.position.x + trupp.position.x, tasse.position.y + .15, tasse.position.z), V(zuf(-.05, .05), .4, 0), '#ffffff', .22, 1.3);
    if (P === 'schreiben' && daheim && Math.random() < d * 22) glitzer.puff(feder3.position.clone().add(trupp.position), V(zuf(-.6, .6), zuf(.2, 1), .3), farben[Math.floor(Math.random() * 6)], .16, .8, true);
    // Zeichen am Kopf
    { const an2 = { '?': P === 'kratzen' || P === 'schief' && laune === 'verwirrt' || P === 'schwindel', '!': false, birne: P === 'blitz' }; for (const n in zeichen) { const z = zeichen[n], u = z.userData; u.k = mix(u.k, an2[n] ? 1 : 0, 1 - Math.exp(-d * 10)); z.visible = u.k > .03; z.scale.setScalar(Math.max(.001, u.k * (n === 'birne' ? 1 : .62))); z.position.set(wesen.position.x - (n === 'birne' ? 1.12 : .95), wesen.position.y + (n === 'birne' ? .72 : 1.0) + Math.sin(zeit * 3) * .05, wesen.position.z + .5); if (n !== 'birne') z.material.rotation = Math.sin(zeit * 4) * .2; } if (P === 'blitz' && Math.random() < d * 40) glitzer.puff(wesen.position.clone().add(trupp.position).add(V(-1.12, .85, .5)), V(zuf(-1.6, 1.6), zuf(-.3, 1.6), zuf(0, .8)), '#ffe28a', .2, .8, true); if (P === 'schwindel' && Math.random() < d * 16) glitzer.puff(wesen.position.clone().add(trupp.position).add(V(Math.cos(zeit * 7) * 1.1, 1.15, Math.sin(zeit * 7) * .8)), V(0, .1, 0), '#ffd95e', .24, .5, true); if (P === 'schweben' && Math.random() < d * 12) glitzer.puff(wesen.position.clone().add(trupp.position).add(V(zuf(-.8, .8), -.9, zuf(-.3, .8))), V(0, -.4, 0), '#c9a2ff', .22, .9, true); }
    // Bücher schweben
    buch3.forEach((b, i) => { b.hopp = Math.max(0, b.hopp - d * .8); const h = Math.sin(b.hopp * Math.PI); b.auf = mix(b.auf, b.hopp > .1 ? 1.9 : 0, .12); b.vorn.rotation.y = -b.auf; if (!b.weg) { b.b.position.y = b.y + Math.sin(zeit * 1.4 + i * .9) * .035 + h * .4 - da.fuesse * 1.3; b.b.rotation.z = Math.sin(zeit * 1.1 + i) * .03; b.b.rotation.x = -.12; } b.m.emissiveIntensity = mix(b.m.emissiveIntensity, .04 + b.voll * .55 + h * .8, .1); b.b.scale.setScalar(.76 + b.voll * .06); if (b.voll >= 1 && Math.random() < d * .9) glitzer.puff(b.b.position.clone().add(trupp.position).add(V(zuf(-.2, .2), .3, .1)), V(0, .5, 0), '#ffe28a', .13, 1.1, true); });
    // Küche
    kessel.children.forEach(f => { if (f.userData.flamme !== undefined) f.scale.y = .3 + Math.sin(zeit * 11 + f.userData.flamme * 2) * .12; }); blasen.forEach(b => { const u = b.userData; u.t += d * (rueht ? 1.4 : .5); if (u.t > 1) { u.t = 0; u.a = Math.random() * 6; u.q = zuf(.1, .7); } b.position.set(Math.cos(u.a) * u.q, .97 + u.t * .06, Math.sin(u.a) * u.q); b.scale.setScalar(.02 + Math.sin(u.t * Math.PI) * .11); }); if (wo === 'kueche' && Math.random() < d * (rueht ? 14 : 4)) glitzer.puff(V(KX + zuf(-.6, .6), 1.15, 1.75), V(zuf(-.2, .2), zuf(.6, 1.2), 0), rueht ? farben[Math.floor(Math.random() * 6)] : '#ffffff', rueht ? .3 : .5, 1.6, rueht);
    loeffel.visible = da.loeffel > .02; loeffel.position.set(trupp.position.x + hand.x, hand.y + .32, hand.z + .02); loeffel.rotation.set(-.12, 0, hand.x * .3); if (P !== 'kochen') { loeffel.position.set(KX + .45, 1.0, 1.75); loeffel.rotation.set(0, 0, -.4); }
    if (schachtel.visible) schachtel.rotation.y += d * 1.2;
    rotor.rotation.y += d * drehen * 16; dampfA.tick(d); glitzer.tick(d); gegen.position.set(trupp.position.x + 2.6, 3, -2); lampe.target.position.set(trupp.position.x, .9, .5); lampe.position.x = trupp.position.x - 2.6;
    // Kamera
    const wackel = ruhig ? 0 : 1; if (wo !== 'aussen' && !fliegt) { const D = abstand(wo === 'kueche' ? 4.3 : 3.8, 6.9); sicht.p.lerp(V(trupp.position.x + maus.x * .35 * wackel, 1.75 + maus.y * .15 * wackel, D), 1 - Math.exp(-d * 3)); sicht.z.lerp(V(trupp.position.x, kam.aspect < .8 ? 1.15 : 1.12, 0), 1 - Math.exp(-d * 3)); }
    kam.position.copy(sicht.p); if (wo === 'aussen') { kam.position.x += Math.sin(zeit * .3) * .15 * wackel; kam.position.y += Math.sin(zeit * .43) * .08 * wackel; } kam.lookAt(sicht.z); Szene.nachTick?.(d); Szene.schiffTick?.(d);
  };
  let bildNr = 0, alt = 0, traege = .016, stufe = 0; const male = now => { requestAnimationFrame(male); if (document.hidden) { alt = now; return; } const d = Math.min(.05, (now - alt) / 1000 || .016); alt = now; tick(d);
    traege = mix(traege, d, .03); if (traege > .034 && now > 6000 && stufe < 2) { stufe++; traege = .016; r.setPixelRatio([1, 1, .7][stufe]); groesse(); if (stufe === 2) r.shadowMap.enabled = false; }
    if (wo === 'aussen') r.render(aussen, kam); else { if (bildNr++ % 5 === 0) { schiff.visible = false; r.setRenderTarget(blick); r.render(aussen, blickKam); r.setRenderTarget(null); schiff.visible = true; } r.render(innen, kam); } };

  // ================= Was app.js ruft
  const fahrt = (p, z, dauer) => { const a = sicht.p.clone(), b = sicht.z.clone(); return lauf(dauer, t => { sicht.p.lerpVectors(a, p, t); sicht.z.lerpVectors(b, z, t); }); };
  Object.assign(Szene, { ok: true, ort: O.name,
    async anflug() { schiff.position.set(-20, 21, -30); sicht.p.set(3, 4.2, 17); sicht.z.set(-3, 9, -14); const D = abstand(6.2, 10.5);
      const bahn = new T.CatmullRomCurve3([V(-20, 21, -30), V(9, 15, -17), V(5, 8.5, -5), V(0, 5.5, 0), V(0, 0, 0)]); lauf(5.4, t => { sicht.p.lerpVectors(V(3, 4.2, 17), V(0, 2.5, D), t); });
      await lauf(5.4, (t, k) => { bahn.getPoint(t, schiff.position); schiff.rotation.z = Math.sin(k * 15) * .22 * (1 - k); schiff.rotation.x = Math.cos(k * 11) * .16 * (1 - k); schiff.rotation.y = (1 - t) * 5; sicht.z.lerp(V(schiff.position.x, schiff.position.y + 2.3 - t * .2, schiff.position.z), .09); if (!ruhig) for (let i = 0; i < 2; i++) dampfA.puff(schiff.position.clone().add(V(zuf(-.4, .4), .3, zuf(-.4, .4))), V(zuf(-.7, .7), -2.2, zuf(-.7, .7)), k > .75 ? O.nebel : '#fff', .9, 1.2); }, k => 1 - Math.pow(1 - k, 2.1));
      schiff.rotation.set(0, 0, 0); Szene.beiLandung?.(); if (!ruhig) for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283; dampfA.puff(V(Math.cos(a) * 1.4, .15, Math.sin(a) * 1.4), V(Math.cos(a) * 4.5, zuf(.3, 1), Math.sin(a) * 4.5), O.boden[1], 1.5, 1.6); }
      lauf(2.2, t => drehen = mix(1, .02, t)); fahrt(V(0, 2.5, D), V(0, 2.3, 0), .6); await lauf(1.1, t => { rumpf.scale.set(1 + (1 - t) * .22, .72 + t * .28, 1 + (1 - t) * .22); }, feder); },
    klopf(n) { lauf(.5, t => rumpf.rotation.z = Math.sin(t * 25) * .05 * (1 - t), t => t); if (n >= 1 && !guck.visible) { guck.visible = true; guck.position.y = -.35; lauf(.5, t => guck.position.y = mix(-.3, .3, t)); } if (n === 2) zu = 1; },
    async oeffnen() { lauf(1.1, t => angel.rotation.y = -1.95 * t, feder); await new Promise(o => setTimeout(o, ruhig ? 0 : 450)); const p = V(0, 2.25, 3.0); await fahrt(p, V(0, 2.2, 0), 1.3); wo = 'stube'; trupp.position.x = 0; sicht.p.set(0, 1.9, 3.4); sicht.z.set(0, 1.4, 0); stupsV = 3; },
    pose(p) { if (p !== haltung) { const bleibt = p === 'reden' && geste && /blitz|kratzen|schief|schwindel/.test(geste.n); if (!bleibt && geste) { geste = null; nachHause(); } langeweile = p === 'hoeren' ? zuf(3, 7) : zuf(6, 12); } haltung = p; },
    geste: mach, gefuehl(g) { laune = g; if (g === 'verwirrt') mach(waehle(WIRR, 'w')); if (g === 'geistesblitz') mach('blitz'); }, nicken() { nick = 1; }, blickAuf(x, y) { maus.set(x, y); letzteMaus = zeit; },
    kitzeln() { stupsV = -5; zu = 1; laune = 'albern'; clearTimeout(naechsteLaune); naechsteLaune = setTimeout(() => laune = 'freude', 1400); for (let i = 0; i < 12; i++) glitzer.puff(V(trupp.position.x + zuf(-.8, .8), zuf(1, 2.2), 1.1), V(zuf(-1, 1), zuf(.5, 2), .3), farben[i % 6], .2, 1, true); },
    buecher(v) { v.forEach((x, i) => buch3[i].voll = x); },
    sortiere(i) { const b = buch3[i]; if (!b) return; const von = V(trupp.position.x + .2, 1, 1.5), nach = b.b.position.clone().add(trupp.position); lauf(.7, t => { const p = von.clone().lerp(nach, t); p.y += Math.sin(t * Math.PI) * .8; glitzer.puff(p, V(zuf(-.2, .2), zuf(-.2, .2), 0), farben[i], .24, .6, true); }).then(() => { b.hopp = 1; for (let k = 0; k < 10; k++) glitzer.puff(nach.clone().add(V(0, .3, .1)), V(zuf(-1, 1), zuf(.6, 2), zuf(0, .6)), farben[i], .2, .9, true); }); },
    async insKueche() { if (wo === 'kueche') return; haltung = 'reden'; fliegt = true; const D = abstand(3.8, 6.9); await lauf(3, (t, k) => { trupp.position.x = KX * t; wesen.position.y = 1.12 + Math.abs(Math.sin(k * 22)) * .28 * (1 - k * k); wesen.rotation.z = Math.sin(k * 22) * .12 * (1 - k); wesen.rotation.y = Math.sin(k * Math.PI) * .9; sicht.p.set(KX * t, 1.75, D); sicht.z.set(KX * t, 1.12, 0); }); wo = 'kueche'; fliegt = false; await lauf(.8, t => { wesen.position.y = 1.12 + .5 * t; buch3.forEach((b, i) => { const links = i <= MITTE, reiheB = links ? i : farben.length - 1 - i; b.b.position.x = mix(platz(i), (links ? -1 : 1) * (1.3 + (reiheB % 2) * .26), t); b.b.position.z = mix(tiefe(i), 1.7, t); b.y = mix(.3, .3 + reiheB * .56, t); }); }); haltung = 'ruhe'; },
    async inStube() { if (wo !== 'kueche') return; schachtel.visible = false; rueht = false; haltung = 'reden'; const y0 = wesen.position.y; wo = 'stube'; fliegt = true; const D = abstand(3.8, 6.9); await lauf(2.6, (t, k) => { trupp.position.x = KX * (1 - t); wesen.position.y = mix(y0, 1.12, t) + Math.abs(Math.sin(k * 20)) * .25 * (1 - k); buch3.forEach((b, i) => { b.weg = false; b.b.visible = true; b.b.position.x = mix(b.b.position.x, platz(i), t); b.b.position.z = mix(b.b.position.z, tiefe(i), t); b.y = mix(b.y, .3, t); }); sicht.p.set(KX * (1 - t), 1.75, D); sicht.z.set(KX * (1 - t), 1.12, 0); }); fliegt = false; haltung = 'ruhe'; },
    async giesse(i) { const b = buch3[i]; if (!b || b.weg) return; b.weg = true; const a = b.b.position.clone(), c = V(a.x * .35, 1.95, 1.75); await lauf(.7, t => { b.b.position.lerpVectors(a, c, t); b.b.rotation.z = -Math.sign(a.x) * t * 2.2; }); b.hopp = 1; const f = new T.Color(farben[i]), alt2 = suppe.material.color.clone(); await lauf(.8, t => { glitzer.puff(b.b.position.clone().add(trupp.position).add(V(0, -.25, .1)), V(zuf(-.1, .1), -1.6, 0), farben[i], .34, .55, true); suppe.material.color.lerpColors(alt2, f, t * .75); suppe.material.emissive.copy(suppe.material.color).multiplyScalar(.5); }); stupsV = 1.5; await lauf(.6, t => { b.b.position.lerpVectors(c, a, t); b.b.rotation.z = -Math.sign(a.x) * (1 - t) * 2.2; }); b.weg = false; },
    ruehren(ja) { rueht = ja; haltung = ja ? 'kochen' : 'ruhe'; },
    async fertig() { rueht = false; haltung = 'jubel'; laune = 'freude'; schachtel.visible = true; schachtel.scale.setScalar(.01); for (let i = 0; i < 60; i++) glitzer.puff(V(KX, 1.2, 1.75), V(zuf(-2.4, 2.4), zuf(1.5, 4.5), zuf(-1, 1.5)), farben[i % 6], .32, 1.7, true); await lauf(1.6, t => { schachtel.position.set(KX, 1 + t * 1.15, 2.3); schachtel.scale.setScalar(.01 + t * .8); }, feder); },
  });
  window.Schiff?.({ T, r, aussen, schiff, rumpf, rotor, tuerRahmen, angel, guck, dampfA, sicht, lauf, fahrt, abstand, lider, O, ortNr, ruhig, maus, setzeDrehen: x => { drehen = x; }, lage: () => ({ wo, zeit }) });
  window.Kulisse?.({ T, r, innen, aussen, lampe, gegen, trupp, wesen, koerper, auge, arme, buch3, kessel, suppe, loeffel, stube, kueche, kissen, lage: () => ({ haltung, geste: geste?.n || null, laune, wo, zeit, rueht }) });
  requestAnimationFrame(male);
};
Szene.start = (leinwand, nr, farben) => { try { start(leinwand, nr % ORTE.length, farben); } catch (e) { console.warn('3D nicht verfügbar', e); leinwand.hidden = true; } };
Szene.orte = ORTE.length;
}
