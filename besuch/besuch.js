// Zu Besuch bei Playtopium, die öffentliche Fassung: landen, anklopfen, ein paar Fragen, ein eigenes Spielblatt.
// Alles ist fest geschrieben. Keine KI, kein Server, keine Kosten. Antworten bleiben im Browser.
import { anmelden, istMail, PASSAGE } from './passage.js';

const $ = s => document.querySelector(s), warte = ms => new Promise(o => setTimeout(o, ms));
const el = (tag, eig = {}, ...kinder) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(eig)) k === 'f' ? e.style.setProperty('--f', v) : k in e ? e[k] = v : e.setAttribute(k, v); e.append(...kinder.flat().filter(x => x != null && x !== false)); return e; };
const knopf = (text, tu, klasse = 'zart') => el('button', { type: 'button', className: klasse, textContent: text, onclick: tu });
const { Szene, Stimme, BUECHER } = window;

// ---------- Was Playtopium fragt und sagt. Kennungen und Fragen kommen aus wesen/rubriken.js.
const FRAGEN = [
  { id: 'idee', frage: 'Ich habe so das Gefühl, da braut sich eine Idee in dir zusammen. Willst du mir davon erzählen?', danke: 'Oh. Das hat einen Funken. Den lege ich gleich ins erste Buch.', laune: 'staunen' },
  { id: 'moment', danke: 'Den Moment sehe ich vor mir. Darauf darf das ganze Spiel hinarbeiten.', laune: 'freude' },
  { id: 'kernmechanik', danke: 'Gut. Wenn schon dieses eine Tun Freude macht, trägt es das ganze Spiel.', laune: 'neugier' },
  { id: 'zielgruppe', danke: 'Schön, jetzt weiß ich, für wen wir hier überhaupt Stühle rücken.', laune: 'freude' },
  { id: 'kern_lektion', danke: 'Mmmh. Das ist der Teil, der noch da ist, wenn die Schachtel wieder zu ist.', laune: 'sanft' },
];
// „Wer bist du?“: Man fragt Playtopium aus, statt eine Verkaufsseite zu lesen. Nur, was heute stimmt. Pläne heißen Pläne.
const WER = [
  { frage: 'Was machst du hier?', laune: 'freude', text: 'Ich helfe Spielen auf die Welt. Du erzählst, ich höre zu und frage nach dem, was man leicht vergisst. Halb fertig ist mir am liebsten.' },
  { frage: 'Woher weißt du das alles?', laune: 'neugier', text: 'Von „A Theory of Fun“ weiß ich: Spaß ist Lernen. Markus Utomo fragt, wo KI mitrühren darf. Und als Nächstes schaue ich mir bei EMPAMOS aus Nürnberg ab, was an Brettspielen motiviert.' },
  { frage: 'Was wird aus meiner Idee?', laune: 'staunen', text: 'In meiner Werkstatt wird daraus ein Spiel zum Ausdrucken. Dann testen, ändern, noch einmal testen. An einer Art Dashboard kann man jeden Text direkt umschreiben. Noch probieren wir das nur an unseren eigenen Spielen aus.' },
  { frage: 'Für wen ist das?', laune: 'sanft', text: 'Für alle, die mit Spielen etwas bewegen wollen. Leute, die Spiele entwickeln, unterrichten oder therapeutisch arbeiten. Und für dich, falls du schon immer eine Spielidee mit dir herumträgst.' },
  { frage: 'Wie geht es weiter?', laune: 'freude', text: 'Erst testen wir, dann mache ich die Küche auf. Später möchten wir uns auf Discord treffen und zusammen an Spielen bauen. Das ist noch ein Plan. In der Playful Passage erfährst du, wenn es so weit ist.' },
];
const feld = id => { for (let i = 0; i < BUECHER.length; i++) { const f = BUECHER[i].felder.find(x => x.id === id); if (f) return { ...f, buch: i }; } };

// ---------- Merken, nur auf diesem Gerät
const LS = 'playtopium.besuch.v1';
let S = { nr: 0, notizen: {} }; try { S = { ...S, ...JSON.parse(localStorage.getItem(LS)) }; } catch { }
const sichern = () => { try { localStorage.setItem(LS, JSON.stringify(S)); } catch { } };
const voll = () => BUECHER.map(b => b.felder.some(f => S.notizen[f.id]) ? 1 : 0);

// ---------- Sprechen: Text erscheint im Takt der Stimme. Ein Tipp auf die Blase zeigt alles sofort.
let redeNr = 0, eilig = false;
const sprich = async (text, ziel, laune) => { const nr = ++redeNr, w = text.split(/(\s+)/); eilig = false; $('#blase').hidden = false; Szene.pose('reden'); if (laune) Szene.gefuehl(laune); const dauer = Stimme.sprich(text); ziel.textContent = '';
  for (const t of w) { if (nr !== redeNr) return false; ziel.textContent += t; $('#blase').scrollTop = 1e5; if (t.trim() && !eilig) await warte(dauer * 1000 / (w.length / 2 + .5)); } if (nr !== redeNr) return false; Szene.pose('ruhe'); return true; };
const sage = async (frage, spiegel = '', laune) => { $('#spiegel').textContent = $('#frage').textContent = ''; if (spiegel) { if (!await sprich(spiegel, $('#spiegel'), laune)) return false; await warte(280); } return sprich(frage, $('#frage'), laune); };
$('#blase').onclick = () => { eilig = true; };
const hinweis = t => { $('#hinweis').textContent = t || ''; };
const knoepfe = (...k) => $('#knoepfe').replaceChildren(...k.filter(Boolean));
const zeigeTippen = ja => { $('#tippen').hidden = $('#leise').hidden = !ja; };

// ---------- Das Gespräch
let beschaeftigt = false;
const zeigeZiel = f => { const z = $('#ziel'); z.hidden = !f; if (f) { z.textContent = `${BUECHER[f.buch].titel}: ${f.name}`; z.style.setProperty('--f', BUECHER[f.buch].farbe); } };
const frag = async (vorher = '', laune = 'neugier') => { sichern(); const q = FRAGEN[S.nr]; if (!q) return amEnde(vorher); const f = feld(q.id); knoepfe(); zeigeZiel(f); $('#feld').value = S.entwurf || ''; zeigeTippen(true); $('#blase').hidden = false; await sage(q.frage || f.frage, vorher, laune); };
const antworte = async () => { const t = $('#feld').value.trim(); Stimme.wach(); if (beschaeftigt) return; if (!t) { $('#feld').focus(); return; } beschaeftigt = true; $('#feld').blur(); zeigeTippen(false);
  const q = FRAGEN[S.nr], f = feld(q.id); S.notizen[q.id] = t; S.entwurf = ''; S.nr++; sichern(); redeNr++; Stimme.mhm(); Szene.nicken(); Szene.pose('schreiben'); $('#spiegel').textContent = ''; $('#frage').textContent = 'Moment, das schreibe ich auf.'; await warte(500); Szene.sortiere(f.buch); setTimeout(() => Stimme.glitzer(f.buch), 650); await warte(900); Szene.buecher(voll()); hinweis('Im Zauberbuch: ' + BUECHER[f.buch].titel); setTimeout(() => hinweis(''), 3500); beschaeftigt = false; await frag(q.danke, q.laune); };
$('#senden').onclick = antworte;
$('#feld').onkeydown = e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) antworte(); };
$('#feld').oninput = e => { S.entwurf = e.target.value; sichern(); if (/[.!?,]$/.test(e.target.value)) Szene.nicken(); };
$('#weiter').onclick = () => { if (beschaeftigt) return; Stimme.wach(); S.nr++; S.entwurf = ''; frag('Kein Problem. Das findet sich.', 'sanft'); };
let gefragt = new Set();
const erzaehl = async (i, zurueck) => { Stimme.wach(); zeigeTippen(false); zeigeZiel(null); if (i != null) gefragt.add(i);
  knoepfe(...WER.map((w, n) => gefragt.has(n) ? null : knopf(w.frage, () => erzaehl(n, zurueck), 'zart')), knopf('Zu meiner Idee', () => { gefragt = new Set(); zurueck(); }, 'voll'));
  if (i == null) await sage('Ich? Oh. Frag ruhig, was du wissen magst.', '', 'staunen'); else await sage(WER[i].text, '', WER[i].laune); };
$('#wer').onclick = () => { if (!beschaeftigt) erzaehl(null, () => frag()); };
const amEnde = async (vorher = '') => { zeigeTippen(false); zeigeZiel(null); const da = Object.keys(S.notizen).length; knoepfe(knopf('Mein Spielblatt ansehen', zeigeBlatt, 'voll gold'), knopf('Wer bist du?', () => erzaehl(null, () => amEnde())), knopf('Eine neue Idee', neueIdee));
  await sage(da ? 'Daraus könnten wir jetzt kochen. Meine Küche ist nur noch nicht für alle offen. Dein Spielblatt kannst du aber schon mitnehmen.' : 'Kein Drama, manche Ideen brauchen noch. Nimm dir das Spielblatt mit, die Fragen darauf warten gern.', vorher, 'freude'); };
const vonVorn = () => { S = { nr: 0, notizen: {} }; sichern(); Szene.buecher(voll()); frag('Gern. Neues Kissen, neue Idee.', 'freude'); };
const neueIdee = () => { if (!Object.keys(S.notizen).length) return vonVorn(); zeigeZiel(null); knoepfe(knopf('Erst das Spielblatt sichern', zeigeBlatt, 'voll gold'), knopf('Ja, neu anfangen', vonVorn), knopf('Doch nicht', () => amEnde()));
  sage('Ich habe nur Platz für ein Spielblatt. Fangen wir neu an, ist das alte weg. Willst du das?', '', 'sanft'); };

// ---------- Das Spielblatt: eigene Antworten, offene Fragen aus allen acht Büchern, drucken, anmelden
const waechst = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; };
// Browser innerhalb von Apps wie Instagram können oft nicht drucken. Text teilen oder kopieren geht fast überall.
const mitnehmen = async e => { const k = e.currentTarget, text = 'Mein Spielblatt\n\n' + BUECHER.map(b => b.titel + '\n' + b.felder.filter(f => f.kern || S.notizen[f.id]).map(f => f.frage + '\n' + (S.notizen[f.id] || '…')).join('\n\n')).join('\n\n\n');
  try { if (navigator.share) await navigator.share({ title: 'Mein Spielblatt', text }); else { await navigator.clipboard.writeText(text); k.textContent = 'Kopiert'; setTimeout(() => { k.textContent = 'Als Text mitnehmen'; }, 2500); } } catch (f) { if (f.name !== 'AbortError') k.textContent = 'Das kann dieser Browser leider nicht'; } };
const zeigeBlatt = () => { const d = $('#blatt'), zeile = f => { const druck = el('p', { className: 'druck', textContent: S.notizen[f.id] || '' }), t = el('textarea', { value: S.notizen[f.id] || '', rows: 1, placeholder: 'Hier ist Platz für dich', oninput: e => { druck.textContent = e.target.value; const v = e.target.value.trim(); if (v) S.notizen[f.id] = v; else delete S.notizen[f.id]; sichern(); waechst(e.target); Szene.buecher(voll()); } }); t.setAttribute('aria-label', f.frage); return el('label', { className: 'zeile' }, el('span', { textContent: f.frage }), t, druck); };
  $('#blattinhalt').replaceChildren(
    el('div', { className: 'kopf' }, el('h1', { textContent: 'Dein Spielblatt' }), knopf('Zuklappen', () => d.close(), 'zu')),
    el('p', { className: 'nurschirm', textContent: 'Deine Antworten und die Fragen, die ich dir als Nächstes stellen würde. Füll aus, was dir einfällt. Es bleibt auf deinem Gerät.' }),
    el('div', { className: 'leiste nurschirm' }, knopf('Drucken oder als PDF sichern', () => window.print(), 'voll gold'), knopf('Als Text mitnehmen', mitnehmen)),
    ...BUECHER.map(b => el('section', { className: 'rubrik', f: b.farbe }, el('h2', { textContent: b.titel }), el('p', { textContent: b.fuer }), b.felder.filter(f => f.kern || S.notizen[f.id]).map(zeile))),
    el('section', { className: 'nurschirm' }, el('h2', { textContent: 'Wenn die Küche aufmacht' }), el('p', { textContent: 'Dann kochen wir aus so einem Blatt ein Spiel zum Ausdrucken. In der Playful Passage erfährst du es zuerst.' }), anmeldung()));
  if (!d.open) d.showModal(); d.scrollTop = 0; d.querySelectorAll('textarea').forEach(waechst); };
const MERK = 'playtopium.passage.v1', merk = () => { try { return JSON.parse(localStorage.getItem(MERK)) || {}; } catch { return {}; } };
const WERTE = ['Nichts', '3 €', '5 €', '10 €', '20 € oder mehr'];
const anmeldung = () => { if (merk().angemeldet) return el('p', { className: 'ergaenzt', textContent: 'Du bist schon dabei. Schön!' });
  const mail = el('input', { type: 'email', autocomplete: 'email', placeholder: 'Deine Mailadresse', required: true }), los = el('button', { className: 'voll', textContent: 'Ich bin dabei' }), info = el('p', { role: 'status' }); mail.setAttribute('aria-label', 'Deine Mailadresse');
  const wert = el('div', { className: 'wert', role: 'group' }, el('strong', { textContent: 'Was wäre dir dein eigenes Spiel wert?' }), el('p', { textContent: 'Zum Ausdrucken, mit ein paar Überarbeitungen. Nur wenn du magst. Es kostet jetzt nichts, die Antwort kommt mit deiner Anmeldung zu uns.' }),
    el('div', { className: 'leiste' }, WERTE.map(w => { const k = knopf(w, () => { S.wert = S.wert === w ? undefined : w; sichern(); k.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.textContent === S.wert)); }); k.setAttribute('aria-pressed', S.wert === w); return k; }))); wert.setAttribute('aria-label', 'Was wäre dir dein eigenes Spiel wert?');
  const form = el('form', { className: 'passage', noValidate: true }, wert, el('strong', { textContent: PASSAGE.titel }), el('p', { textContent: PASSAGE.text }), mail, los, info, el('a', { href: PASSAGE.datenschutz, target: '_blank', rel: 'noopener', textContent: 'Datenschutz' }));
  form.onsubmit = async e => { e.preventDefault(); if (!istMail(mail.value)) { info.textContent = 'Da fehlt noch etwas an der Mailadresse.'; mail.focus(); return; } los.disabled = true; info.textContent = 'Einen Moment …';
    try { await anmelden(mail.value, 'Besuch bei Playtopium', S.wert ? ['Wert: ' + S.wert] : []); try { localStorage.setItem(MERK, JSON.stringify({ ...merk(), angemeldet: true })); } catch { } mail.remove(); los.remove(); wert.remove(); info.textContent = PASSAGE.dank; Stimme.tada(); } catch { los.disabled = false; info.textContent = 'Das hat nicht geklappt. Bist du online? Versuch es bitte gleich noch einmal.'; } }; return form; };

// ---------- Ankommen
// Mit offener Bildschirmtastatur bleibt alles im sichtbaren Rest. iOS und Android verschieben sonst das Textfeld aus dem Bild.
const sicht = window.visualViewport; if (sicht) { const passe = () => { const m = $('main'), auf = innerHeight - sicht.height > 120 && sicht.scale < 1.05; document.body.classList.toggle('tastatur', auf); m.style.top = auf ? sicht.offsetTop + 'px' : ''; m.style.bottom = auf ? 'auto' : ''; m.style.height = auf ? sicht.height + 'px' : ''; }; sicht.addEventListener('resize', passe); sicht.addEventListener('scroll', passe); }
$('#ton').onclick = e => { Stimme.an = !Stimme.an; e.currentTarget.setAttribute('aria-pressed', Stimme.an); };
Szene.pegel = () => Stimme.pegel(); Szene.beiLandung = () => Stimme.plumps();
Szene.beiKlick = t => { Stimme.wach(); if (t.schiff && !$('#klopfen').hidden) return $('#klopfen').click(); if (t.wesen && !beschaeftigt) { Szene.kitzeln(); Stimme.kicher(); } };
let klopfer = 0; $('#klopfen').onclick = async () => { Stimme.wach(); klopfer++; Stimme.klopf(); Szene.klopf(klopfer); if (klopfer === 1) { $('#klopfen').textContent = 'Noch mal klopfen'; hinweis('Da hat etwas geblinzelt.'); return; } if (klopfer > 2) return; $('#klopfen').hidden = true; hinweis(''); await warte(700); Stimme.mhm(); await warte(600); Stimme.tuer(); const warm = setTimeout(() => { $('#blende').className = 'warm'; }, 1150); await Szene.oeffnen(); clearTimeout(warm); await warte(450); $('#blende').className = 'warm weg'; document.body.dataset.ort = 'stube'; await warte(650);
  Szene.buecher(voll()); if (!S.nr) return frag('Hey. Schön, dass du klopfst.'); if (S.nr >= FRAGEN.length) return amEnde('Du bist wieder da!'); return frag('Du bist wieder da! Wir waren mittendrin.', 'freude'); };
const nr = window.PLAYTOPIUM_ORT ?? Math.floor(Math.random() * (Szene.orte || 1));
if (window.THREE) Szene.start($('#welt'), nr, BUECHER.map(b => b.farbe));
await warte(120); $('#blende').className = 'weg'; await window.Ruf?.(); if (!window.Schiff) Stimme.flug(); await Szene.anflug();
hinweis(Szene.ok ? 'Playtopium ist gelandet: ' + Szene.ort + '.' : 'Dein Browser zeigt die 3D-Welt nicht, reden könnt ihr trotzdem.'); $('#klopfen').hidden = false;
