// Die Anmeldung zur Playful Passage. Einzige Stelle, die Ghost kennt: Bei einem Umzug wird nur diese Datei getauscht.
// Auch der Besuch bei Playtopium (app/besuch) benutzt sie. Deshalb hier nichts aus React Native einbinden.
const GHOST = 'https://www.playtipus.games/members/api/';

/** Wo die Einladung steht. `davor` zeigt sie einmal vor dem ersten Spiel, immer zum Überspringen. */
export const EINLADUNG = { davor: true, danach: true };

export const PASSAGE = {
  titel: 'Playful Passage',
  text: 'Unser Newsletter: Neues zu unseren Spielen, wenn es etwas gibt. Kein Spam, abmelden geht jederzeit.',
  dank: 'Fast geschafft. Bitte bestätige den Link in der Mail, die gerade zu dir unterwegs ist.',
  datenschutz: 'https://www.playtipus.games/datenschutz/',
};

export const istMail = (t        )          => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t.trim());

/** Schickt die Bestätigungsmail. `herkunft` und `mehr` stehen danach als Labels an der Adresse. */
export async function anmelden(mail        , herkunft        , mehr           = [])                {
  const schein = await fetch(`${GHOST}integrity-token/`);
  if (!schein.ok) throw new Error(`Ghost ${schein.status}`);
  const antwort = await fetch(`${GHOST}send-magic-link/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: mail.trim(), emailType: 'signup', labels: ['Spielen-Seite', herkunft, ...mehr], integrityToken: await schein.text(), urlHistory: [],
    }),
  });
  if (!antwort.ok) throw new Error(`Ghost ${antwort.status}`);
}
