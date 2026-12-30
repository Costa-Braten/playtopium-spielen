// Das Raumschiff aus Blender: Kokosnuss mit Graffiti, Fliegerbrille, Zahntür, Orgeltriebwerk und Plateaustiefeln. Dazu Ruf, Anflug, Landung und das Auge im Guckloch.
// szene.js ruft window.Schiff am Ende von start und Szene.schiffTick nach jedem Bild. Fehlt eine Datei, fliegt die alte Kokosnuss.
{
const klein = Math.min(innerWidth, innerHeight) < 600 || (navigator.deviceMemory || 8) < 4, F = Math.PI / 180;
let fertig = null;

// Browser erlauben Ton erst nach einem Tipp. Darum ruft man Playtopium herbei, dann kommt es mit vollem Klang.
window.Ruf = () => new Promise(ok => { const k = document.querySelector('#rufen'), h = document.querySelector('#hinweis'); if (!k || !window.THREE || !Szene.ok || Szene.ohneRuf) return ok(); k.hidden = false; h.textContent = 'Es ist ganz still hier.';
  k.onclick = async () => { k.hidden = true; h.textContent = ''; Stimme.wach(); Stimme.ruf?.(); setTimeout(ok, 1500); }; });

// Zeit, Ort x y z, Neigung vor, Drehung, Rolle. Unten ist (0,0,0) der Landeplatz.
const FLUG = [[0, -40, 17, -84, 0, 0, .1], [1.5, -17, 13, -46, .1, 2.2, -.35], [2.6, 3.6, 6.2, -12, .15, 4.7, -.6], [3.25, 5.4, 4.7, 2.2, .1, 5.95, -.75], [3.9, 8.6, 8.2, -12, -.4, 7.6, -.4], [4.7, 0, 13, -21, -.7, 9.8, .9], [5.4, -6, 9.6, -12, .3, 11.5, .6], [6.05, -1.6, 8, -3, .1, 12.3, .25], [6.55, 0, 8.3, 0, 0, 12.5, -.12], [6.95, 0, 8.1, 0, .05, 12.55, .1], [7.6, 0, 1.7, 0, -.12, 12.7, -.08], [8.05, 0, 1.15, 0, .05, 12.56, .05], [8.5, 0, 1.4, 0, 0, 12.566, 0], [8.8, 0, 0, 0, 0, 12.566, 0]];
const DAUER = 8.8, STILLE = 6.35, DUESEN = 7.05;
const weg = t => { let i = 0; while (i < FLUG.length - 2 && FLUG[i + 1][0] < t) i++; const a = FLUG[i], b = FLUG[i + 1], v = FLUG[Math.max(0, i - 1)], n = FLUG[Math.min(FLUG.length - 1, i + 2)], h = b[0] - a[0], k = Math.min(1, Math.max(0, (t - a[0]) / h)), k2 = k * k, k3 = k2 * k;
  if (i === FLUG.length - 2) return a.slice(1).map((x, j) => x + (b[j + 1] - x) * k2);
  return a.slice(1).map((x, j) => { const y = b[j + 1], ma = i ? (y - v[j + 1]) / (b[0] - v[0]) * h : y - x, mb = (n[j + 1] - x) / (n[0] - a[0]) * h; return (2 * k3 - 3 * k2 + 1) * x + (k3 - 2 * k2 + k) * ma + (3 * k2 - 2 * k3) * y + (k3 - k2) * mb; }); };

window.Schiff = s => { const { T, r, aussen, schiff, rumpf, rotor, tuerRahmen, angel, guck, dampfA, sicht, lauf, fahrt, abstand, lider, O, ortNr, ruhig, maus, setzeDrehen, lage } = s, { modell, bild, netz } = Lader(T);
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), kl = T.MathUtils.clamp, mix = T.MathUtils.lerp, gl = T.MathUtils.smoothstep, zuf = (a, b) => a + Math.random() * (b - a), M4 = (x, y, z, rx = 0, ry = 0, rz = 0) => new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), V(1, 1, 1));
  const richtung = (az, el) => V(Math.sin(az * F) * Math.cos(el * F), Math.sin(el * F), Math.cos(az * F) * Math.cos(el * F)), auf = (az, el, q = 2.02) => { const d = richtung(az, el), x = V(0, 1, 0).cross(d).normalize(), y = d.clone().cross(x); return new T.Matrix4().makeBasis(x, y, d).setPosition(d.x * q, d.y * q * 1.06, d.z * q); };
  const uhr = { value: 0 }, takt = { value: 0 }, gefahr = { value: 0 }, schwung = { value: V() }, gier = { value: 0 }, ENDE = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}', EIN = '\n#include <fog_fragment>\n'; let ziel = 0, flugzeit = -1, duesen = 0, blinzel = 0, winken = 0, blickArt = '', blickSeit = 0, klopfT = 9;
  Object.assign(sicht, {}); sicht.p.set(1.5, 3, 16); sicht.z.set(-5, 6.5, -18); schiff.position.set(-40, 17, -84); schiff.visible = false;

  // ---------- Bauen
  const baue = async () => { const g = klein ? 2048 : 4096, [B, sf, sr, ss, f, re, st, gt] = await Promise.all([modell('schiff'), bild('schale-farbe', true, g), bild('schale-relief', false, g / 2), bild('schale-stoff', false, g / 2), bild('schiff-farbe', true, g), bild('schiff-relief', false, g / 2), bild('schiff-stoff', false, g / 2), bild('schiff-glut', true, 1024)]);
    [sf, sr, ss, f, re, st, gt].forEach(t => r.initTexture(t));
    // Spiegelungen vom jeweiligen Ort
    const p = new T.PMREMGenerator(r), alt = aussen.position.y; aussen.position.y = -2.4; aussen.updateMatrixWorld(true); const env = p.fromScene(aussen, 0, .1, 400).texture; aussen.position.y = alt; aussen.updateMatrixWorld(true); p.dispose();
    const schale = new T.MeshStandardMaterial({ map: sf, normalMap: sr, aoMap: ss, roughnessMap: ss, roughness: 1, metalness: 0, normalScale: new T.Vector2(1.3, 1.3), envMap: env, envMapIntensity: .55 });
    const teil = new T.MeshStandardMaterial({ map: f, normalMap: re, aoMap: st, roughnessMap: st, metalnessMap: st, roughness: 1, metalness: 1, emissiveMap: gt, emissive: '#fff', emissiveIntensity: 1.5, envMap: env, envMapIntensity: 1.15 }), blattStoff = teil.clone(); blattStoff.side = T.DoubleSide; blattStoff.envMapIntensity = .8;
    rumpf.children.forEach(k => { if (k !== tuerRahmen && k !== rotor) k.visible = false; }); tuerRahmen.children.forEach((k, i) => { if (k !== angel) { if (i === 0) k.visible = false; else k.position.z = -.24; } }); tuerRahmen.position.z = 1.74; angel.children.forEach(k => { if (k !== guck) k.visible = false; }); rotor.children.forEach(k => k.visible = false);
    netz(B.schale, schale, rumpf); netz(B.rumpfteile, teil, rumpf); const tuer = netz(B.tuer, teil, angel); tuer.position.set(.86, 0, .08); const klopfer = netz(B.klopfer, teil, angel); klopfer.position.set(.86, -.58, .2);
    guck.scale.setScalar(.5); guck.position.set(.86, 0, -.9); guck.traverse(o => { o.castShadow = false; }); for (const l of [guck.userData.ob, guck.userData.un]) { const m = l.children[0].material; m.color.set('#4a1a80'); m.sheen = .15; m.roughness = .6; } const schwelle = new T.PointLight('#ff2030', 0, 3.2, 1.6); schwelle.position.set(.86, 0, .5); angel.add(schwelle);
    const beine = [0, 1, 2].map(i => { const a = new T.Group(), b = netz(B.bein, teil); a.rotation.y = i * 2.094 + .52; b.position.set(0, -1.43, 1.05); a.add(b); rumpf.add(a); return b; });
    const wedel = [...Array(9)].map((_, i) => { const a = new T.Group(), b = netz(B.wedel, blattStoff); a.rotation.y = i * .698; b.scale.setScalar(i % 2 ? 1.12 : .92); a.add(b); a.position.y = .1; rotor.add(a); return b; });
    const schuessel = netz(B.schuessel, blattStoff, rumpf); schuessel.position.set(1.22, 1.78, .42);
    const boxen = [[-53, -38, .42], [-84, -30, .27]].map(([a, e, q]) => { const h = new T.Group(), m = netz(B.membran, blattStoff); h.applyMatrix4(auf(a, e, 1.96)); m.position.z = .14; m.scale.setScalar(q * .92); h.add(m); rumpf.add(h); return { m, q }; });

    // Brillengläser: friedlich ein bunter Strudel, bei Gefahr dunkel mit fremden Augen darin
    const glaeser = [-1, 1].map(q => { const m = new T.ShaderMaterial({ uniforms: { uhr, takt, gefahr, q: { value: q } }, vertexShader: 'varying vec2 p; void main(){ p=position.xy/.42; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: `varying vec2 p; uniform float uhr,takt,gefahr,q; float h(float n){ return fract(sin(n*127.1)*4375.5); }
          float auge(vec2 u,float i){ float an=smoothstep(.25,.4,sin(uhr*(.6+h(i)*.5)+i*2.7+q))*(1.-smoothstep(.93,.99,sin(uhr*2.3+i*5.))); u/=vec2(.16+.07*h(i+3.),(.085+.05*h(i+5.))*an+.0001); float a=1.-smoothstep(.8,1.,length(u)); return a*(1.-smoothstep(.1,.16,abs(u.x*.9))*0.)*step(.13,abs(u.x)); }
          void main(){ float d=length(p),w=atan(p.y,p.x); float s=sin(w*3.*q+d*9.-uhr*2.2)*.5+.5; vec3 bunt=mix(vec3(.02,.32,.42),vec3(.05,.95,.9),s*s); bunt=mix(bunt,vec3(1.,.18,.65),smoothstep(.55,1.,sin(d*7.-uhr*1.7)*.5+.5)*.75); bunt*=.55+.5*takt+.25*(1.-d);
          vec3 nacht=vec3(.035,.0,.03)+vec3(.25,.0,.03)*pow(d,3.); for(int i=0;i<4;i++){ float f=float(i)+q*7.; vec2 o=vec2(h(f)-.5,h(f+9.)-.5)*1.05; nacht+=(auge(p-o-vec2(.13,.0),f)+auge(p-o+vec2(.13,.0),f))*mix(vec3(1.,.08,.05),vec3(1.,.75,.1),h(f+2.)); }
          vec3 c=mix(bunt,nacht,gefahr); float gz=smoothstep(.12,.0,abs(length(p-vec2(.25,-.3))-.98))*smoothstep(.1,.8,p.y-p.x*.4)*step(d,.96); c+=gz*vec3(.55,.6,.7); c*=smoothstep(1.02,.86,d)*.6+.4; gl_FragColor=vec4(c,1.);` + ENDE });
      const g2 = new T.SphereGeometry(.84, 40, 12, 0, 6.2832, 0, .5236); g2.rotateX(Math.PI / 2); g2.translate(0, 0, -.727); const n = new T.Mesh(g2, m); n.applyMatrix4(auf(q * 40, 21, 1.95).multiply(M4(0, 0, .22, 0, q * .12))); rumpf.add(n); return n; });

    // Biegsames: Locken aus Leuchtschlauch und ein neugieriger Fangarm. Die Kurve rechnet der Grafikchip.
    const biege = (m, kurve, kopf) => { m.onBeforeCompile = q => { Object.assign(q.uniforms, { uhr, schwung, gier, takt }); q.vertexShader = `uniform float uhr,gier; uniform vec3 schwung;\n${kopf}\nvec3 kurve(float t){ ${kurve} }\n` + q.vertexShader
        .replace('#include <beginnormal_vertex>', `float bt=position.y; vec3 bc=kurve(bt), ba=normalize(kurve(bt+.02)-kurve(bt-.02)), bn=normalize(cross(ba,vec3(.31,.13,.94))), bb=cross(ba,bn); vec3 objectNormal=normalize(bn*normal.z+bb*normal.x+ba*normal.y);
#ifdef USE_TANGENT
vec3 objectTangent=vec3(tangent.xyz);
#endif`).replace('#include <begin_vertex>', 'vec3 transformed=bc+(bn*position.z+bb*position.x)*DICKE;'); if (m.userData.nach) m.userData.nach(q); }; m.customProgramCacheKey = () => kurve; return m; };
    const LN = klein ? 12 : 18, lg = new T.InstancedBufferGeometry(); lg.index = B.locke.index; for (const k in B.locke.attributes) lg.setAttribute(k, B.locke.attributes[k]); lg.instanceCount = LN; { const a = [], b = []; for (let i = 0; i < LN; i++) { const az = 62 + i / (LN - 1) * 236 + zuf(-4, 4); a.push(az * F, zuf(.62, 1.05), zuf(.036, .06), Math.random() * 6); const c = new T.Color(['#ff2f9e', '#3dff9a', '#1c1426', '#25d8ff', '#a24bff', '#1c1426'][i % 6]); b.push(c.r, c.g, c.b); } lg.setAttribute('loc', new T.InstancedBufferAttribute(new Float32Array(a), 4)); lg.setAttribute('ton', new T.InstancedBufferAttribute(new Float32Array(b), 3)); }
    const lm = new T.MeshStandardMaterial({ roughness: .45, envMap: env, envMapIntensity: .7 }); lm.userData.nach = q => { q.vertexShader = q.vertexShader.replace('void main() {', 'varying vec3 vT; varying float vL; void main() { vT=ton; vL=position.y;'); q.fragmentShader = 'uniform float takt; varying vec3 vT; varying float vL;\n' + q.fragmentShader.replace('#include <color_fragment>', 'float ri=smoothstep(.35,.6,abs(fract(vL*7.)-.5)*2.); vec3 lf=mix(vT,vec3(.05,.03,.08),ri*.85); diffuseColor.rgb=lf;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=lf*(.35+.5*takt)*(1.-ri);'); };
    const locken = new T.Mesh(lg, biege(lm, `float w=loc.x+sin(t*3.+uhr*1.1+loc.w)*.05*t, o=mix(.24,1.55,t*loc.y), R=2.1+.32*sin(min(1.,t*1.5)*3.1416)+.12*t; vec3 c=vec3(sin(w)*sin(o)*R,cos(o)*R*1.05+.12*(1.-t),cos(w)*sin(o)*R); return c+(schwung*vec3(1.,1.,1.)+vec3(sin(uhr*1.7+loc.w),0.,cos(uhr*1.4+loc.w))*.05)*t*t;`, 'attribute vec4 loc; attribute vec3 ton;\n#define DICKE loc.z\n')); locken.frustumCulled = false; rumpf.add(locken);
    const am = teil.clone(); am.emissiveIntensity = 0; am.envMapIntensity = .9; const arm = netz(B.tentakel, biege(am, `float s=t*2.5; vec3 b=vec3(-1.55,-.35,-1.1); float z=gier, w=sin(uhr*1.9-t*3.2)*.42*t*z; vec3 c=b+vec3(-.62*sin(min(t*1.6,1.)*1.57)-.18*t, 0., .35*t); c.y+=mix(.05,1.,z)*(pow(t,1.35)*2.35)-.1; c.x+=w+.42*z*smoothstep(.55,1.,t)*sin(uhr*2.6)*.6; c.z+=.25*sin(uhr*1.3+t*4.)*t; float k=smoothstep(.72,1.,t); c+=vec3(-.32*k*k,-.4*k*k*k,0.); return mix(b+vec3(.5*t,0.,.3*t),c+schwung*t*t*.6,smoothstep(0.,.3,z));`, '#define DICKE .17\n'), rumpf); arm.frustumCulled = false;

    // Flagge des Krähennests
    const fl = document.createElement('canvas'); fl.width = 384; fl.height = 256; { const c = fl.getContext('2d'); c.fillStyle = '#160b20'; c.fillRect(0, 0, 384, 256); c.lineCap = 'round'; for (const q of [-1, 1]) { c.save(); c.translate(192, 138); c.rotate(q * .75); c.strokeStyle = '#f3e6c8'; c.lineWidth = 13; c.beginPath(); c.moveTo(0, 104); c.lineTo(0, -80); c.stroke(); c.fillStyle = '#f3e6c8'; c.beginPath(); c.ellipse(0, -94, 21, 28, 0, 0, 7); c.fill(); c.restore(); }
      c.fillStyle = '#fff6df'; c.beginPath(); c.arc(192, 116, 66, 0, 7); c.fill(); c.fillRect(158, 160, 68, 40); c.fillStyle = '#ffb52e'; c.beginPath(); c.arc(192, 112, 40, 0, 7); c.fill(); c.fillStyle = '#160b20'; c.beginPath(); c.ellipse(192, 112, 9, 34, 0, 0, 7); c.fill(); c.lineWidth = 5; c.strokeStyle = '#160b20'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(166 + i * 17, 176); c.lineTo(166 + i * 17, 198); c.stroke(); } c.fillStyle = '#ff2f9e'; c.beginPath(); c.moveTo(142, 62); c.lineTo(150, 14); c.lineTo(176, 40); c.lineTo(194, 4); c.lineTo(210, 40); c.lineTo(238, 16); c.lineTo(242, 62); c.fill(); }
    const ft = new T.CanvasTexture(fl); ft.colorSpace = T.SRGBColorSpace; const fm = new T.MeshStandardMaterial({ map: ft, side: T.DoubleSide, roughness: .9 }); fm.onBeforeCompile = q => { Object.assign(q.uniforms, { uhr, schwung }); q.vertexShader = 'uniform float uhr; uniform vec3 schwung;\n' + q.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position; float k=uv.x; transformed.z+=sin(k*6.-uhr*6.)*.09*k; transformed.y+=sin(k*4.-uhr*5.)*.03*k-.1*k*k;'); };
    const fahne = netz(new T.PlaneGeometry(.78, .5, 16, 4).translate(.4, 0, 0), fm, rumpf); fahne.applyMatrix4(M4(1, 1.75, -.45, -.05, 0, -.24).multiply(M4(0, 2.32, 0))); fahne.rotation.set(0, 0, 0);

    // Fasern, die nicht über die Bemalung wachsen
    { const n = klein ? 420 : 800, h = new T.InstancedMesh(new T.CylinderGeometry(.003, .011, .26, 4), new T.MeshStandardMaterial({ color: '#a5764a', roughness: 1 }), n), m = new T.Matrix4(), q = new T.Quaternion(), o = V(0, 1, 0), cc = new T.Color(); let i = 0; while (i < n) { const az = zuf(-180, 180), el = Math.asin(zuf(-1, .85)) / F, aa = Math.abs(az); if (aa < 34 && el < 62 || aa < 98 && el > -26 && el < 40 || aa > 146 && Math.abs(el) < 22) continue; const v = richtung(az, el), d = v.clone().add(V(zuf(-.7, .7), -.9, zuf(-.7, .7))).normalize(); m.compose(v.multiplyScalar(2.05).multiply(V(1, 1.05, 1)), q.setFromUnitVectors(o, d), V(1, zuf(.5, 1.4), 1)); h.setMatrixAt(i, m); h.setColorAt(i, cc.set(['#a5764a', '#6d4526', '#c99a62'][i % 3])); i++; } rumpf.add(h); }

    // Düsen unter den Stiefeln
    const dm = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uhr, k: { value: 0 } }, vertexShader: 'varying vec2 vUv; varying vec3 n,e; void main(){ vUv=uv; n=normalize(normalMatrix*normal); vec4 q=modelViewMatrix*vec4(position,1.); e=normalize(-q.xyz); gl_Position=projectionMatrix*q; }',
      fragmentShader: 'varying vec2 vUv; varying vec3 n,e; uniform float uhr,k; void main(){ float t=1.-vUv.y, r=pow(abs(dot(n,e)),1.6); float f=.65+.35*sin(vUv.x*25.+t*14.-uhr*42.)*sin(t*22.-uhr*60.); vec3 c=mix(vec3(.6,1.,.95),mix(vec3(1.,.2,.7),vec3(.4,.15,1.),t),smoothstep(.0,.45,t)); gl_FragColor=vec4(c*r*f*pow(1.-t,1.7)*k*1.15,1.);' + ENDE });
    const flammen = beine.map(b => { const n = new T.Mesh(new T.CylinderGeometry(.24, .04, 1, 20, 1, true).translate(0, -.5, 0), dm); n.position.set(0, -1.17, .42); b.add(n); return n; }); const schein = new T.PointLight('#c050ff', 0, 12, 1.7); schein.position.set(0, -2.2, .6); rumpf.add(schein);
    r.compile(aussen, new T.PerspectiveCamera());
    return { teil, blattStoff, klopfer, beine, wedel, schuessel, boxen, glaeser, dm, flammen, schein, schwelle, fahne }; };
  fertig = baue().catch(e => { console.warn('Altes Schiff bleibt', e); return null; });
  window.SchiffBereit = fertig; let S = null; fertig.then(x => { S = x; });

  // ---------- Bei jedem Bild
  const vor = V(), geschw = V(), quer = V(), qi = new T.Quaternion(); let blattAuf = 1;
  Szene.schiffTick = d => { if (!S || lage().wo !== 'aussen' && !schiff.visible) return; uhr.value += d; if (lage().wo !== 'aussen') return; const u = uhr.value, z = k => 1 - Math.exp(-k * d);
    takt.value = window.Stimme?.beat?.() ?? 0; gefahr.value += (ziel - gefahr.value) * z(5); const G = gefahr.value;
    geschw.subVectors(schiff.position, vor).divideScalar(Math.max(d, .004)); vor.copy(schiff.position); qi.copy(schiff.quaternion).invert(); quer.copy(geschw).applyQuaternion(qi).multiplyScalar(-.05).clampLength(0, 1.1); schwung.value.lerp(quer, z(6));
    const fliegt = flugzeit >= 0; blattAuf += ((fliegt ? 1 : 0) - blattAuf) * z(fliegt ? 4 : 1.6); S.wedel.forEach((b, i) => { b.rotation.x = mix(-.62, -.05, blattAuf) + Math.sin(u * 1.7 + i * 1.3) * .035 + schwung.value.y * -.5; });
    S.beine.forEach((b, i) => { b.rotation.x = fliegt ? mix(b.rotation.x, .35 + Math.sin(u * 5 + i * 2) * .16 - duesen * .3, z(6)) : mix(b.rotation.x, 0, z(16)); });
    S.boxen.forEach(({ m, q }) => { m.position.z = .14 + takt.value * .07; m.scale.setScalar(q * (.92 + takt.value * .05)); }); S.schuessel.rotation.y = fliegt ? u * 5 : Math.sin(u * .35) * 1.2 + .3;
    const licht = mix(.75 + takt.value * 1., .7 + .4 * Math.sin(u * 9) * Math.sin(u * 23), G); for (const m of [S.teil, S.blattStoff]) { m.emissiveIntensity = licht; m.emissive.setRGB(1, mix(1, .05, G), mix(1, .1, G)); }
    S.dm.uniforms.k.value = duesen; S.flammen.forEach((f, i) => f.scale.set(.7 + duesen * .5, .2 + duesen * (2 + Math.sin(u * 40 + i) * .3), .7 + duesen * .5)); S.schein.intensity = duesen * 60 + (fliegt ? 10 : 5) * takt.value * (1 - G); S.schein.color.setHSL((.8 + Math.sin(u * .9) * .12) % 1, 1, .6);
    winken = Math.max(0, winken - d); gier.value += ((fliegt ? .25 : G > .5 ? .12 : winken > 0 ? 1 : .55) - gier.value) * z(2.4);
    klopfT += d; S.klopfer.rotation.x = -Math.abs(Math.sin(klopfT * 11)) * .9 * Math.exp(-klopfT * 4);
    // Das Auge im Guckloch: erst ein roter Schlitz, der sucht. Dann erkennt es dich.
    S.schwelle.intensity = G * (1.5 + .6 * Math.sin(u * 11)); if (guck.visible) { const A = guck.userData, iris = A.ball.children[1].material; iris.emissive.setRGB(1, mix(.36, .03, G), mix(.05, .0, G)); iris.emissiveIntensity = mix(.22, 1.1, G); blickSeit += d; blinzel -= d; if (blinzel < -zuf(2.4, 5)) blinzel = .16; const zu = blinzel > 0 ? Math.sin(blinzel / .16 * Math.PI) : 0;
      const lauer = blickArt === 'lauern', sx = lauer ? (blickSeit < .55 ? 0 : blickSeit < 1.3 ? -.75 : blickSeit < 2.1 ? .75 : maus.x * .6) : maus.x * .6 + Math.sin(u * 2) * .06, sy = lauer ? (blickSeit > 1.3 && blickSeit < 2.1 ? .2 : 0) : -maus.y * .45; A.ball.rotation.y += (sx - A.ball.rotation.y) * z(18); A.ball.rotation.x += (sy - A.ball.rotation.x) * z(18);
      A.weit = mix(A.weit ?? .1, lauer ? .13 + .03 * Math.sin(u * 7) : .95, z(lauer ? 12 : 5)); A.pupille.scale.set(A.weit, lauer ? 1.12 : 1, 1); A.auf = mix(A.auf ?? 0, lauer ? .36 : 1.02, z(lauer ? 5 : 9)); lider(guck, A.auf * (1 - zu)); }
  };

  // ---------- Anflug, Klopfen
  const alterAnflug = Szene.anflug, altesKlopf = Szene.klopf;
  Szene.anflug = async () => { await Promise.race([fertig, new Promise(o => setTimeout(o, 20000))]); schiff.visible = true; if (!S) { schiff.rotation.set(0, 0, 0); window.Stimme?.flug(); return alterAnflug(); }
    const D = abstand(6.7, 11.6), eng = kl((innerWidth / innerHeight) / 1.35, .42, 1), P0 = sicht.p.clone(), P1 = V(0, 2.7, D), blick = sicht.z.clone(), ruck = { v: 0 };
    if (ruhig) { schiff.position.set(0, 0, 0); schiff.rotation.set(0, 0, 0); setzeDrehen(.02); sicht.p.copy(P1); sicht.z.set(0, 2.4, 0); window.Stimme?.landung?.(); winken = 4; return; }
    // Hörbild: Abstand und Seite alle 50 ms, daraus macht stimme.js Lautstärke, Dopplereffekt und Richtung
    const hoer = []; for (let t = 0; t <= DAUER; t += .05) { const [x, y, z] = weg(t), k = gl(t, 0, DAUER * .8), kx = mix(P0.x, 0, k), kz = mix(P0.z, D, k); hoer.push({ d: Math.hypot(x * eng - kx, y - 2, z - kz), s: kl((x * eng - kx) / 9, -1, 1) }); }
    window.Stimme?.anflug?.({ hoer, dauer: DAUER, stille: STILLE, duesen: DUESEN }); setzeDrehen(1.6); flugzeit = 0; let puffT = 0, gelandet = false, alt = 0;
    await lauf(DAUER, (_, k) => { const t = k * DAUER, d = t - alt; alt = t; flugzeit = t; const [x, y, z, rx, ry, rz] = weg(t); schiff.position.set(x * eng, y, z); const w = t < STILLE ? 1 : .35; schiff.rotation.set(rx + Math.sin(t * 7) * .05 * w, ry, rz + Math.sin(t * 9.3) * .06 * w, 'YXZ');
      duesen = t < STILLE ? .55 : t < DUESEN ? Math.max(0, .55 - (t - STILLE) * 6) : gl(t, DUESEN, DUESEN + .2) * (1 - gl(t, 8.5, 8.75)); setzeDrehen(t < STILLE ? 1.6 : t < DUESEN ? .12 : .8);
      const m = gl(t, 0, DAUER * .8); sicht.p.lerpVectors(P0, P1, m); blick.lerp(V(x * eng, y + mix(1.5, 2.4, gl(t, 6.5, 8.8)), z), 1 - Math.exp(-d * (t > 6.4 ? 9 : 6.5))); sicht.z.copy(blick); if (t > 2.7 && t < 3.6) { const q = Math.sin((t - 2.7) / .9 * Math.PI) * .09; sicht.z.x += Math.sin(t * 61) * q; sicht.z.y += Math.sin(t * 73) * q; }
      puffT += d; if (puffT > .045 && (t < STILLE || t > DUESEN)) { puffT = 0; const c = ['#ff7fd0', '#8dffce', '#b28cff', '#ffe98a'][Math.floor(t * 9) % 4]; dampfA.puff(schiff.localToWorld(V(-1.1, 5.2, -.8)), V(zuf(-.5, .5), zuf(.6, 1.4), zuf(-.5, .5)), c, 1.1, 1.5); if (t > DUESEN) for (let i = 0; i < 2; i++) { const a = zuf(0, 6.28); dampfA.puff(V(Math.cos(a) * 1.2, .2, Math.sin(a) * 1.2), V(Math.cos(a) * 6, zuf(.1, .7), Math.sin(a) * 6), O.boden[1], 1.1, .8); } } }, k => k);
    duesen = 0; flugzeit = -1; schiff.position.set(0, 0, 0); schiff.rotation.set(0, 0, 0); Szene.beiLandung?.(); for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283; dampfA.puff(V(Math.cos(a) * 1.4, .15, Math.sin(a) * 1.4), V(Math.cos(a) * 5, zuf(.3, 1), Math.sin(a) * 5), O.boden[1], 1.5, 1.6); }
    lauf(1.4, t => setzeDrehen(mix(.8, .012, t))); lauf(.5, t => { sicht.z.set(Math.sin(t * 40) * .05 * (1 - t), 2.4 + Math.sin(t * 47) * .13 * (1 - t), 0); sicht.p.copy(P1); }, t => t);
    await lauf(1.2, t => { const q = 1 - t; rumpf.scale.set(1 + q * .2, 1 - q * .26, 1 + q * .2); rumpf.position.y = 2.55 - q * .5; }, t => 1 - Math.pow(2, -7 * t) * Math.cos(t * 15)); rumpf.scale.set(1, 1, 1); rumpf.position.y = 2.55; winken = 4.5; };

  Szene.klopf = n => { if (!S) return altesKlopf(n); klopfT = 0; lauf(.5, t => { rumpf.rotation.z = Math.sin(t * 25) * .04 * (1 - t); }, t => t);
    if (n === 1) { ziel = 1; window.Stimme?.lauern?.(); setTimeout(() => { guck.visible = true; blickArt = 'lauern'; blickSeit = 0; lauf(.7, t => { guck.position.z = mix(-.75, -.17, t); }); }, ruhig ? 0 : 900); }
    if (n === 2) { if (!guck.visible) { guck.visible = true; guck.position.z = -.17; } blinzel = .16; setTimeout(() => { blickArt = 'freund'; ziel = 0; winken = 5; window.Stimme?.erkannt?.(); const c = ['#ff2f9e', '#3dff9a', '#25d8ff', '#ffd23f']; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; dampfA.puff(V(Math.cos(a) * 1.1, 2.2 + Math.sin(a) * 1.1, 2.3), V(Math.cos(a) * 3, Math.sin(a) * 3, 1.2), c[i % 4], .28, 1.1, true); } }, 330); } };
};
}
