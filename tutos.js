// Tutos illustrés : bonshommes dessinés à partir d'angles (0° = vers le bas, 90° = droite, 180° = haut).
import { EXERCICES } from './detect.js';

const BASE = { hanche: [0, 0], tronc: 180, cuisse: [0, 0], tibia: [0, 0], bras: [0, 0], avant: [0, 0], face: false };
const ALLONGE = { tronc: 92, cuisse: [-130, -130], tibia: [-40, -40] };

export const TUTOS = {
  squat: {
    place: 'De face ou de profil, corps entier visible.',
    etapes: ['Pieds largeur d’épaules, buste droit.', 'Descends les fesses en arrière, cuisses presque parallèles au sol.', 'Remonte jusqu’à tendre complètement les jambes.'],
    poses: [{ bras: [14, 14], avant: [20, 20] }, { hanche: [-20, 70], cuisse: [75, 75], tibia: [-35, -35], tronc: 155, bras: [80, 80], avant: [90, 90] }],
  },
  pompe: {
    place: 'Téléphone au sol à 2 m. De profil (idéal) ou de face, tête et mains visibles.',
    etapes: ['Mains un peu plus larges que les épaules, corps gainé et bien droit.', 'Descends la poitrine près du sol, coudes pliés à 90° ou moins.', 'Pousse jusqu’à tendre les bras. Sur les genoux, ça compte aussi.'],
    poses: [{ tronc: 112, cuisse: [-70, -70], tibia: [-70, -70] }, { tronc: 95, cuisse: [-83, -83], tibia: [-83, -83], bras: [-80, -80], avant: [50, 50] }],
  },
  fente: {
    place: 'De profil uniquement.',
    etapes: ['Debout, pieds joints, buste droit.', 'Fais un grand pas en avant et descends : les deux genoux vers 90°.', 'Pousse sur le pied avant et reviens debout.'],
    poses: [{ bras: [14, 14], avant: [20, 20] }, { hanche: [0, 70], cuisse: [75, -30], tibia: [-5, -80], bras: [14, 14], avant: [20, 20] }],
  },
  jack: {
    place: 'De face, avec de la place au-dessus de la tête.',
    etapes: ['Pieds joints, bras le long du corps.', 'Saute en écartant les pieds et monte les mains au-dessus de la tête.', 'Saute pour revenir.'],
    poses: [{ face: true, bras: [-8, 8], avant: [-8, 8] }, { face: true, bras: [-145, 145], avant: [-165, 165], cuisse: [-22, 22], tibia: [-22, 22] }],
  },
  genou: {
    place: 'De face ou légèrement de côté.',
    etapes: ['Debout, buste droit.', 'Monte un genou à hauteur de hanche.', 'Repose le pied, puis l’autre : chaque genou compte.'],
    poses: [{}, { cuisse: [90, 0], bras: [-30, 50], avant: [40, 130] }],
  },
  abdo: {
    place: 'De profil, téléphone au sol.',
    etapes: ['Allongé sur le dos, genoux pliés, pieds à plat.', 'Enroule le buste vers les genoux, sans tirer sur la nuque.', 'Redescends jusqu’à poser les épaules.'],
    poses: [{ ...ALLONGE, bras: [-60, -60], avant: [-150, -150] }, { ...ALLONGE, tronc: 140, bras: [40, 40], avant: [120, 120] }],
  },
  curl: {
    place: 'De face, debout (dessin vu de côté).',
    etapes: ['Bras tendus le long du corps, coudes près du buste.', 'Plie les coudes et monte les mains vers les épaules.', 'Redescends jusqu’à tendre les bras, sans balancer le dos.'],
    poses: [{ bras: [8, 8], avant: [22, 22] }, { bras: [8, 8], avant: [160, 160] }],
  },
  epaule: {
    place: 'De face, mains visibles en haut.',
    etapes: ['Mains à hauteur des épaules, coudes sous les mains.', 'Pousse au-dessus de la tête jusqu’à tendre les bras.', 'Redescends aux épaules, sans cambrer.'],
    poses: [{ face: true, bras: [-60, 60], avant: [180, 180] }, { face: true, bras: [-168, 168], avant: [180, 180] }],
  },
  gainage: {
    place: 'De profil, téléphone au sol. À choisir dans la liste.',
    etapes: ['En appui sur les avant-bras et la pointe des pieds.', 'Aligne épaules, hanches et chevilles, ventre serré.', 'Tiens : le chrono compte les secondes.'],
    poses: [{ tronc: 101, cuisse: [-78, -78], tibia: [-78, -78], avant: [90, 90] }],
  },
};

const vers = ([x, y], d, l) => [x + l * Math.sin(d * Math.PI / 180), y + l * Math.cos(d * Math.PI / 180)];

function corps(pose) {
  const p = { ...BASE, ...pose };
  const cou = vers(p.hanche, p.tronc, 100);
  const tete = vers(p.hanche, p.tronc, 128);
  const traits = [[p.hanche, cou]], membres = [];
  [0, 1].forEach(s => {
    const cote = p.face ? (s ? 1 : -1) : 0;
    const ha = [p.hanche[0] + 14 * cote, p.hanche[1]], ep = [cou[0] + 24 * cote, cou[1]];
    const ge = vers(ha, p.cuisse[s], 90), co = vers(ep, p.bras[s], 60);
    traits.push([ha, ge], [ge, vers(ge, p.tibia[s], 90)]);
    membres.push([ep, co], [co, vers(co, p.avant[s], 60)]);
    if (p.face) traits.push([cou, ep], [p.hanche, ha]);
  });
  return { traits, membres, tete };
}

const ligne = (traits, couleur) => `<path d="${traits.map(([a, b]) => `M${a.map(Math.round)}L${b.map(Math.round)}`).join('')}" fill="none" style="stroke:${couleur}" stroke-width="9" stroke-linecap="round"/>`;

function images(poses) {
  const dessins = poses.map(corps);
  const pts = dessins.flatMap(d => [...d.traits.flat(), ...d.membres.flat(), [d.tete[0] - 18, d.tete[1] - 18], [d.tete[0] + 18, d.tete[1] + 18]]);
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x = Math.min(...xs) - 10, y = Math.min(...ys) - 10, sol = Math.max(...ys) + 4;
  const vue = [x, y, Math.max(...xs) + 10 - x, sol + 6 - y].map(Math.round).join(' ');
  return dessins.map((d, i) => `<figure><svg viewBox="${vue}" aria-hidden="true">
    <path d="M${x} ${sol}h2000" style="stroke:var(--sol,#8890b5)" stroke-width="3"/>
    ${ligne(d.traits, 'var(--corps,#2436d9)')}${ligne(d.membres, 'var(--bras,#ff6038)')}
    <circle cx="${d.tete[0]}" cy="${d.tete[1]}" r="17" style="fill:var(--corps,#2436d9)"/>
  </svg><figcaption>${poses.length === 1 ? 'Position à tenir' : i ? '2. Effort' : '1. Départ'}</figcaption></figure>`).join('');
}

// Dessin seul (position d'effort), pour les cartes d'accueil.
export const vignette = cle => images(TUTOS[cle].poses).match(/<svg[\s\S]*?<\/svg>/g).at(-1);

export function htmlTuto(cle) {
  const t = TUTOS[cle];
  return `<div class="poses">${images(t.poses)}</div>
    <ol>${t.etapes.map(e => `<li>${e}</li>`).join('')}</ol>
    <p><b>Caméra :</b> ${t.place}</p>
    <p><a href="https://www.youtube.com/results?search_query=${encodeURIComponent('tuto ' + EXERCICES[cle].replace(' (s)', '') + ' technique débutant')}" target="_blank" rel="noopener">▶ Voir des vidéos sur YouTube</a></p>
  `;
}
