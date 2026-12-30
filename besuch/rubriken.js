// Die Zauberbücher: acht Zutaten, die Playtopium im Gespräch sammelt. Jede beantwortet eine eigene Frage (fuer).
// Kennungen (id) der Felder sind dieselben wie in schmiede/fragen.json, dazu kommt bilder.
// kern: true = ohne das wird noch nicht gekocht. warum = was Playtopium sonst raten müsste.
// reihe = wann das Buch im Gespräch drankommt. Neue Bücher erfindet Playtopium selbst (id "neu:Titel").
window.BUECHER = [
  { id: 'funke', titel: 'Der Funke', farbe: '#e8488a', reihe: 1, fuer: 'Was ist deine Idee, und in welcher Welt spielt sie?', warum: 'Ohne Funken wird es irgendein Spiel, nicht deins.', felder: [
    { id: 'idee', name: 'Die Idee', kern: true, frage: 'Wenn du dein Spiel einer Freundin in einem Atemzug erzählst, was sagst du?' },
    { id: 'thema', name: 'Welt und Thema', kern: true, frage: 'In welcher Welt sind wir da eigentlich gelandet?' },
    { id: 'name', name: 'Name', frage: 'Hat das Kind schon einen Namen, wenigstens zum Arbeiten?' },
    { id: 'ursprung', name: 'Woher sie kommt', frage: 'Wo hat dich die Idee erwischt? Was war da gerade los?' },
    { id: 'besonders', name: 'Das Besondere', frage: 'Was gibt es in deinem Spiel, das du noch nirgends gesehen hast?' },
    { id: 'vergleich', name: 'Verwandte Spiele', frage: 'Welche Spiele sind mit deinem verwandt, und wo biegt deins ab?' }] },
  { id: 'gaeste', titel: 'Die Gäste', farbe: '#d9701a', reihe: 5, fuer: 'Wer spielt, wo und wie lange?', warum: 'Ohne Gäste weiß ich nicht, für wie viele ich koche.', felder: [
    { id: 'spieler', name: 'Wie viele', kern: true, frage: 'Wie viele sitzen am Tisch, damit es richtig gut wird?' },
    { id: 'zielgruppe', name: 'Wer und wo', kern: true, frage: 'Wen siehst du da sitzen, und wo sitzen sie?' },
    { id: 'dauer', name: 'Wie lange', kern: true, frage: 'Wie lange bleibt ihr dran, bis eine Partie vorbei ist?' },
    { id: 'alter', name: 'Alter', frage: 'Ab welchem Alter macht das Freude?' },
    { id: 'sicherheit', name: 'Damit es allen gut geht', frage: 'Worauf müssen wir achten, damit sich alle wohlfühlen?' }] },
  { id: 'ablauf', titel: 'Der Ablauf', farbe: '#2a8a60', reihe: 3, fuer: 'Was tut man der Reihe nach, vom Anfang bis zum Ende?', warum: 'Ohne Ablauf muss ich mir die Regeln selbst ausdenken.', felder: [
    { id: 'kernmechanik', name: 'Was man immer wieder tut', kern: true, frage: 'Was tun die Leute mit Händen, Mund oder Kopf, immer und immer wieder?' },
    { id: 'zug', name: 'Eine Runde', kern: true, frage: 'Nimm mich mit in eine Runde. Was passiert zuerst, und was dann?' },
    { id: 'miteinander', name: 'Mit oder gegen', kern: true, frage: 'Spielt ihr gegeneinander, miteinander oder irgendwie beides?' },
    { id: 'sieg', name: 'Das Ende', kern: true, frage: 'Woran merkt ihr, dass es vorbei ist?' }] },
  { id: 'kitzel', titel: 'Der Nervenkitzel', farbe: '#b83232', reihe: 7, fuer: 'Was macht es spannend? Entscheiden, wagen, scheitern, besser werden.', warum: 'Ohne Nervenkitzel läuft das Spiel ab, aber niemand hält die Luft an.', felder: [
    { id: 'entscheidungen', name: 'Entscheidungen', kern: true, frage: 'Wo muss man sich entscheiden, und es kribbelt dabei?' },
    { id: 'scheitern', name: 'Wenn etwas schiefgeht', frage: 'Was passiert, wenn jemand danebenhaut? Tut es weh, oder wird es lustig?' },
    { id: 'zufall', name: 'Glück und Können', frage: 'Wie viel davon ist Glück, und wie viel kann man können?' },
    { id: 'rueckmeldung', name: 'Woran man es merkt', frage: 'Woran merkt jemand sofort, dass der Zug gut war?' },
    { id: 'lernkurve', name: 'Beim zehnten Mal', frage: 'Was entdeckt man erst, wenn man es zum zehnten Mal spielt?' }] },
  { id: 'gefuehl', titel: 'Das Gefühl', farbe: '#2f7fc4', reihe: 2, fuer: 'Was spürt man, während man spielt, und was passiert zwischen den Menschen?', warum: 'Ohne Gefühl weiß ich nicht, wonach es schmecken soll.', felder: [
    { id: 'flow', name: 'Die Stimmung im Raum', kern: true, frage: 'Wie soll sich der Raum anfühlen, während ihr spielt?' },
    { id: 'moment', name: 'Der beste Moment', kern: true, frage: 'Welchen Moment würdest du am liebsten filmen?' },
    { id: 'sozial', name: 'Zwischen den Menschen', frage: 'Was passiert da zwischen den Leuten am Tisch?' },
    { id: 'nochmal', name: 'Noch eine Runde', frage: 'Warum will man sofort noch mal?' }] },
  { id: 'sinn', titel: 'Der Sinn', farbe: '#5a4bd0', reihe: 8, fuer: 'Was bleibt, wenn die Schachtel wieder zu ist?', warum: 'Ohne Sinn schmeckt es gut, macht aber nicht satt.', felder: [
    { id: 'kern_lektion', name: 'Worum es wirklich geht', kern: true, frage: 'Worum geht es darunter, wenn man das Thema einmal wegnimmt?' },
    { id: 'wert', name: 'Was dir wichtig ist', frage: 'Was ist dir daran im Herzen wichtig?' },
    { id: 'faehigkeiten', name: 'Was dabei wächst', frage: 'Was können die Leute danach ein kleines bisschen besser?' },
    { id: 'danach', name: 'Am nächsten Morgen', frage: 'Was erzählen sie am nächsten Morgen davon?' }] },
  { id: 'gewand', titel: 'Das Gewand', farbe: '#96601f', reihe: 6, fuer: 'Wie sieht es aus, und woraus ist es gemacht?', warum: 'Ohne Gewand muss ich Stil, Farben und Schriften raten.', felder: [
    { id: 'stimmung', name: 'Stil', kern: true, frage: 'Wenn dein Spiel ein Plakat an der Wand wäre, wie sähe es aus?' },
    { id: 'farben', name: 'Farben', kern: true, frage: 'Welche drei Farben gehören hinein, und welche auf keinen Fall?' },
    { id: 'material', name: 'Material', kern: true, frage: 'Was liegt alles auf dem Tisch?' },
    { id: 'schrift', name: 'Schrift', frage: 'Wenn die Karten sprechen könnten, wie klingt ihre Schrift: laut, zart, krakelig oder feierlich?' },
    { id: 'bilder', name: 'Bilder', frage: 'Was ist auf den Karten zu sehen: Figuren, Zeichen, Muster oder gar nichts?' },
    { id: 'format', name: 'Größe', frage: 'Passt es in die Hosentasche, oder braucht es einen Rucksack?' },
    { id: 'nachhaltigkeit', name: 'Nachhaltigkeit', frage: 'Aus was soll es gemacht sein, damit der Planet es auch mag?' }] },
  { id: 'handarbeit', titel: 'Du und die KI', farbe: '#8a3fb8', reihe: 4, fuer: 'Was machst du selbst, und wo darf KI mitrühren?', warum: 'Sonst nehme ich dir vielleicht genau das weg, was du selbst machen wolltest.', felder: [
    { id: 'ki_mitspielen', name: 'Wer kocht was', kern: true, frage: 'Was willst du unbedingt selbst machen, und wo darf ich mitrühren?' },
    { id: 'ki_erlaubnis', name: 'Wo keine KI hinein soll', kern: true, frage: 'Gibt es eine Stelle, an der ich die Finger weglassen soll?' },
    { id: 'ki_klarheit', name: 'Suchen oder wissen', frage: 'Weißt du schon genau, was du willst, oder suchst du noch?' },
    { id: 'ki_skills', name: 'Worin du wachsen willst', frage: 'Worin möchtest du bei diesem Spiel selbst besser werden?' },
    { id: 'ki_aufwand', name: 'Wofür es sich lohnt', frage: 'Wobei würde dir KI wirklich Arbeit abnehmen, und wobei nur den Spaß?' },
    { id: 'ki_pruefen', name: 'Wer testet mit', frage: 'Mit wem probierst du es zuerst aus, und wem glaubst du, wenn es noch nicht gut ist?' }] },
];
// Fragearten: Playtopium wechselt sie ab, damit es kein Fragebogen wird.
window.FRAGEARTEN = [
  'Szene: Lass dir einen konkreten Augenblick am Tisch erzählen, wie im Film.',
  'Wahl: Stell zwei sehr verschiedene Richtungen nebeneinander und frag, wohin es zieht.',
  'Beispiel: Bitte um ein einziges konkretes Beispiel, etwa eine Karte, einen Satz oder einen Zug.',
  'Gegenteil: Frag, was auf keinen Fall passieren soll oder wann das Spiel misslungen wäre.',
  'Darunter: Frag behutsam, was daran wichtig ist oder woher das kommt.',
  'Sinne: Frag, was man sieht, hört, anfasst oder riecht.',
  'Vorschlag: Mach selbst einen kleinen, etwas schrägen Vorschlag und frag, ob er passt oder was besser wäre.',
  'Zahl: Frag nach etwas Zählbarem, zum Beispiel wie viele, wie lange oder wie oft.',
];
