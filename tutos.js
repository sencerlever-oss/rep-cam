// Tutos : mannequin articulé dessiné à partir d'angles (0° = vers le bas, 90° = droite, 180° = haut).
import { EXERCICES } from './detect.js';

const BASE = { hanche: [0, 0], tronc: 180, cuisse: [0, 0], tibia: [0, 0], bras: [0, 0], avant: [0, 0], pied: null };
const DEBOUT = { bras: [6, 6], avant: [14, 14] };
const ALLONGE = { tronc: 92, cuisse: [-130, -130], tibia: [-40, -40], pied: [-90, -90] };

// phases : [légende de l'aller, légende du retour]
export const TUTOS = {
  squat: {
    muscles: 'Cuisses, fessiers, gainage du tronc.', cibles: ['cuisses', 'fessiers'],
    camera: ['face', '3/4'], distance: '2 à 3 m', compte: 'Genoux pliés sous 120° (ou hanches nettement descendues vu de face), puis jambes tendues.',
    place: 'De face ou de trois quarts, à 2 ou 3 m, téléphone à hauteur de hanche, pieds visibles.',
    phases: ['Descends en inspirant', 'Remonte en soufflant'],
    etapes: ['Place les pieds largeur d’épaules, pointes légèrement ouvertes.', 'Gaine le ventre, poitrine sortie, regard droit devant.', 'Pousse les fesses en arrière comme pour t’asseoir, puis plie les genoux.', 'Descends jusqu’à avoir les cuisses presque parallèles au sol, genoux dans l’axe des pieds.', 'Pousse dans les talons et remonte jusqu’à tendre les jambes.'],
    erreurs: ['Talons qui décollent : recule le poids du corps.', 'Genoux qui rentrent : pousse-les vers l’extérieur.', 'Dos rond : garde la poitrine fière.'],
    facile: 'Assieds-toi sur une chaise et relève-toi.', dur: 'Descends en 3 secondes, ou tiens un poids contre la poitrine.',
    poses: [{ ...DEBOUT }, { hanche: [-32, 66], cuisse: [78, 78], tibia: [-32, -32], tronc: 148, bras: [78, 78], avant: [92, 92] }],
  },
  pompe: {
    muscles: 'Pectoraux, triceps, avant des épaules, abdos.', sol: true, cibles: ['torse', 'bras', 'epaules'],
    camera: ['profil', '3/4', 'face'], distance: '2 m', compte: 'Coudes pliés sous 110° (de face : épaules près des mains), puis bras tendus.',
    place: 'De profil, de trois quarts ou de face, téléphone bas (20 à 40 cm du sol) à 2 m. Tête et mains visibles.',
    phases: ['Descends en inspirant', 'Pousse en soufflant'],
    etapes: ['Mains au sol un peu plus larges que les épaules, doigts vers l’avant.', 'Recule les pieds : épaules, hanches et chevilles forment une ligne.', 'Serre les abdos et les fesses.', 'Descends la poitrine près du sol, coudes à environ 45° du buste.', 'Pousse le sol jusqu’à tendre les bras.'],
    erreurs: ['Bas du dos qui se creuse : serre les fesses.', 'Coudes écartés à l’horizontale : rapproche-les du corps.', 'Demi-mouvement : descends jusqu’à 90° aux coudes au moins.'],
    facile: 'Sur les genoux, ou les mains sur une table.', dur: 'Pieds surélevés sur une marche.',
    poses: [{ tronc: 112, cuisse: [-70, -70], tibia: [-70, -70] }, { tronc: 95, cuisse: [-83, -83], tibia: [-83, -83], bras: [-80, -80], avant: [50, 50] }],
  },
  fente: {
    muscles: 'Cuisses, fessiers, équilibre.', alterne: true, cibles: ['cuisses', 'fessiers'],
    camera: ['profil'], distance: '3 m', compte: 'Pieds écartés d’avant en arrière et un genou sous 115°, puis retour debout.',
    place: 'De profil, à 3 m, téléphone à hauteur de hanche. Les deux pieds restent visibles pendant le pas.',
    phases: ['Grand pas et descends', 'Pousse et reviens'],
    etapes: ['Debout, pieds largeur de hanches, mains sur les hanches ou le long du corps.', 'Fais un grand pas en avant.', 'Descends à la verticale : les deux genoux vers 90°, le genou arrière frôle le sol.', 'Garde le buste droit et le talon avant au sol.', 'Pousse sur le pied avant pour revenir, puis change de jambe.'],
    erreurs: ['Pas trop court : le genou avant part loin devant le pied.', 'Buste penché en avant : regarde droit devant.', 'Pieds alignés comme sur un fil : garde la largeur des hanches.'],
    facile: 'Tiens-toi à un mur, descends moins bas.', dur: 'Un poids dans chaque main.',
    poses: [{ ...DEBOUT }, { hanche: [0, 62], cuisse: [78, -22], tibia: [-4, -82], bras: [6, 6], avant: [14, 14] }],
  },
  jack: {
    muscles: 'Cardio, mollets, épaules.', face: true, duree: 1.5, cibles: ['mollets', 'epaules'],
    camera: ['face'], distance: '3 m', compte: 'Mains au-dessus de la tête et pieds écartés, puis mains en bas et pieds serrés.',
    place: 'De face, à 3 m, avec de la place au-dessus de la tête.',
    phases: ['Saute et écarte', 'Saute et resserre'],
    etapes: ['Pieds joints, bras le long du corps.', 'Saute en écartant les pieds plus large que les épaules.', 'En même temps, monte les bras sur les côtés jusqu’au-dessus de la tête.', 'Reviens d’un saut à la position de départ.', 'Atterris sur l’avant du pied, genoux souples.'],
    erreurs: ['Atterrissage jambes raides : fléchis un peu.', 'Bras à mi-hauteur : monte les mains au-dessus de la tête.', 'Bras et jambes décalés : ralentis pour les synchroniser.'],
    facile: 'Sans sauter, un pied de côté puis l’autre.', dur: 'Accélère le rythme.',
    poses: [{ bras: [-10, 10], avant: [-6, 6] }, { bras: [-142, 142], avant: [-168, 168], cuisse: [-22, 22], tibia: [-22, 22] }],
  },
  genou: {
    muscles: 'Fléchisseurs de hanche, abdos, cardio.', alterne: true, duree: 1.8, cibles: ['cuisses', 'abdos'],
    camera: ['face', '3/4'], distance: '2 à 3 m', compte: 'Un genou monte près de la hanche, puis les deux pieds au sol.',
    place: 'De face, à 2 ou 3 m, des pieds à la tête.',
    phases: ['Monte le genou', 'Repose le pied'],
    etapes: ['Debout, pieds largeur de hanches, buste droit.', 'Monte un genou jusqu’à la hauteur de la hanche.', 'Balance le bras opposé vers l’avant.', 'Repose sur l’avant du pied et enchaîne avec l’autre jambe.'],
    erreurs: ['Buste qui part en arrière : serre les abdos.', 'Genou trop bas : vise la hanche.', 'Pieds qui claquent : atterris en douceur.'],
    facile: 'En marchant, sans sauter.', dur: 'En courant sur place.',
    poses: [{ ...DEBOUT }, { cuisse: [92, 0], tibia: [4, 0], bras: [-35, 50], avant: [30, 130] }],
  },
  abdo: {
    muscles: 'Abdominaux.', sol: true, dos: true, cibles: ['abdos'],
    camera: ['profil'], distance: '2 m', compte: 'Buste relevé d’au moins 35°, puis épaules reposées.',
    place: 'De profil, téléphone à l’horizontale au sol, à 2 m.',
    phases: ['Enroule en soufflant', 'Redescends en inspirant'],
    etapes: ['Allonge-toi sur le dos, genoux pliés, pieds à plat.', 'Mains près des tempes, coudes ouverts.', 'Plaque le bas du dos au sol.', 'Enroule les épaules puis le haut du dos vers les genoux.', 'Redescends lentement sans relâcher le ventre.'],
    erreurs: ['Tirer sur la nuque : les mains ne font qu’accompagner.', 'Élan avec les bras : monte avec le ventre.', 'Pieds qui décollent : ralentis.'],
    facile: 'Bras tendus vers les genoux, petite amplitude.', dur: 'Tiens 2 secondes en haut.',
    poses: [{ ...ALLONGE, bras: [-60, -60], avant: [-150, -150] }, { ...ALLONGE, tronc: 138, bras: [30, 30], avant: [120, 120] }],
  },
  curl: {
    muscles: 'Biceps, avant-bras.', halteres: true, cibles: ['bras', 'avantbras'],
    camera: ['3/4', 'profil'], distance: '2 m', compte: 'Coude plié sous 70°, puis bras tendu (plus de 140°).',
    place: 'De trois quarts, à 2 m, des pieds à la tête (le dessin est vu de côté).',
    phases: ['Monte en soufflant', 'Descends en inspirant'],
    etapes: ['Debout, un haltère ou une bouteille dans chaque main, paumes vers l’avant.', 'Coudes collés au buste.', 'Plie les coudes et monte les mains vers les épaules.', 'Serre les biceps une seconde.', 'Descends lentement jusqu’à tendre les bras.'],
    erreurs: ['Balancer le dos : prends moins lourd.', 'Coudes qui avancent : garde-les à leur place.', 'Descente lâchée : freine le poids.'],
    facile: 'Un bras après l’autre.', dur: 'Descends en 3 secondes.',
    poses: [{ bras: [4, 4], avant: [14, 14] }, { bras: [8, 8], avant: [158, 158] }],
  },
  epaule: {
    muscles: 'Épaules, triceps.', face: true, halteres: true, cibles: ['epaules', 'bras'],
    camera: ['face'], distance: '2 à 3 m', compte: 'Bras tendus au-dessus de la tête, puis mains aux épaules.',
    place: 'De face, à 2 ou 3 m, mains visibles bras tendus.',
    phases: ['Pousse en soufflant', 'Redescends en inspirant'],
    etapes: ['Debout, pieds largeur de hanches, abdos serrés.', 'Mains à hauteur des épaules, coudes sous les mains, avant-bras verticaux.', 'Pousse au-dessus de la tête jusqu’à tendre les bras.', 'Redescends lentement aux épaules.'],
    erreurs: ['Dos cambré : serre fesses et ventre.', 'Épaules vers les oreilles : garde la nuque longue.', 'Charge trop lourde : tu dois rester immobile.'],
    facile: 'Assis, avec des bouteilles légères.', dur: 'Un bras à la fois, sans pencher.',
    poses: [{ bras: [-62, 62], avant: [180, 180] }, { bras: [-168, 168], avant: [180, 180] }],
  },
  gainage: {
    muscles: 'Abdos profonds, dos, épaules.', sol: true, cibles: ['abdos', 'epaules'],
    camera: ['profil'], distance: '2 m', compte: 'Chaque seconde tenue en appui, corps aligné.',
    place: 'De profil, téléphone à l’horizontale au sol, à 2 m.',
    phases: ['Tiens et respire calmement'],
    etapes: ['Avant-bras au sol, coudes sous les épaules.', 'Tends les jambes, en appui sur la pointe des pieds.', 'Aligne tête, épaules, hanches et chevilles.', 'Serre le ventre et les fesses, respire lentement.', 'Arrête dès que le bas du dos se creuse.'],
    erreurs: ['Fesses trop hautes : descends le bassin.', 'Bassin qui tombe : serre le ventre.', 'Bloquer la respiration : souffle régulièrement.'],
    facile: 'Sur les genoux.', dur: 'Lève un pied quelques secondes.',
    poses: [{ tronc: 101, cuisse: [-78, -78], tibia: [-78, -78], avant: [90, 90] }],
  },
};

const vers = ([x, y], d, l) => [x + l * Math.sin(d * Math.PI / 180), y + l * Math.cos(d * Math.PI / 180)];
const pt = p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

// Segment de membre effilé, aux extrémités arrondies.
function membre(a, b, ra, rb, couleur) {
  const d = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2, c = Math.cos(d), s = Math.sin(d);
  return `<path fill="${couleur}" d="M${pt([a[0] + c * ra, a[1] + s * ra])}L${pt([b[0] + c * rb, b[1] + s * rb])}A${rb} ${rb} 0 0 0 ${pt([b[0] - c * rb, b[1] - s * rb])}L${pt([a[0] - c * ra, a[1] - s * ra])}A${ra} ${ra} 0 0 0 ${pt([a[0] + c * ra, a[1] + s * ra])}Z"/>`;
}

function squelette(t, pose) {
  const p = { ...BASE, ...pose };
  const epaules = vers(p.hanche, p.tronc, 92), cou = vers(p.hanche, p.tronc, 104), tete = vers(p.hanche, p.tronc, 128);
  const cotes = [0, 1].map(i => {
    const k = i ? 1 : -1;
    // De face : les deux côtés sont écartés. De profil : le côté éloigné est à peine décalé.
    const ha = t.face ? [p.hanche[0] + 13 * k, p.hanche[1]] : [p.hanche[0] - (i ? 0 : 7), p.hanche[1] - (i ? 0 : 3)];
    const ep = t.face ? [epaules[0] + 27 * k, epaules[1]] : [epaules[0] - (i ? 0 : 7), epaules[1] - (i ? 0 : 3)];
    const ge = vers(ha, p.cuisse[i], 88), ch = vers(ge, p.tibia[i], 86);
    const co = vers(ep, p.bras[i], 58), po = vers(co, p.avant[i], 56);
    const orteil = vers(ch, p.pied ? p.pied[i] : t.face ? 70 * k : p.tibia[i] + 90, t.face ? 13 : 23);
    return { ha, ep, ge, ch, co, po, orteil };
  });
  return { hanche: p.hanche, tronc: p.tronc, epaules, cou, tete, cotes };
}

const points = s => [...s.cotes.flatMap(c => [c.ha, c.ge, c.ch, c.orteil, c.co, c.po, c.ep]), [s.tete[0] - 20, s.tete[1] - 22], [s.tete[0] + 20, s.tete[1] + 20]];

function corps(t, s) {
  const peau = '#eaa985', ombre = '#c4805f', haut = '#ff6038', hautOmbre = '#c9401f', short = '#343a63', shortOmbre = '#23284a';
  const jambe = (c, loin) => membre(c.ha, c.ge, 14, 8.5, loin ? ombre : peau)
    + membre(c.ha, [c.ha[0] + (c.ge[0] - c.ha[0]) * .55, c.ha[1] + (c.ge[1] - c.ha[1]) * .55], 14.5, 11.5, loin ? shortOmbre : short)
    + membre(c.ge, c.ch, 9, 5, loin ? ombre : peau) + membre(c.ch, c.orteil, 6.5, 4.5, loin ? '#1a279c' : '#3550ff');
  const bras = (c, loin) => membre(c.ep, c.co, 9.5, 6.5, loin ? ombre : peau)
    + membre(c.ep, [c.ep[0] + (c.co[0] - c.ep[0]) * .45, c.ep[1] + (c.co[1] - c.ep[1]) * .45], 10, 8.5, loin ? hautOmbre : haut)
    + membre(c.co, c.po, 6.5, 4, loin ? ombre : peau) + `<circle cx="${c.po[0]}" cy="${c.po[1]}" r="6" fill="${loin ? ombre : peau}"/>`
    + (t.halteres ? `<g stroke="#8890b5" stroke-linecap="round"><path d="M${c.po[0] - 11} ${c.po[1]}h22" stroke-width="4"/><path d="M${c.po[0] - 12} ${c.po[1] - 7}v14M${c.po[0] + 12} ${c.po[1] - 7}v14" stroke-width="7"/></g>` : '');
  const [a, b] = s.cotes;
  const torse = t.face
    ? `<path fill="${haut}" stroke="${haut}" stroke-width="12" stroke-linejoin="round" d="M${pt([a.ep[0] + 5, a.ep[1] + 3])}L${pt([b.ep[0] - 5, b.ep[1] + 3])}L${pt(b.ha)}L${pt(a.ha)}Z"/>` + membre(a.ha, b.ha, 12, 12, short)
    : membre(s.hanche, s.epaules, 15, 20, haut) + membre(s.hanche, vers(s.hanche, s.tronc, 16), 16, 15.5, short);
  const [x, y] = s.tete;
  // Visage : vers l'avant de profil, vers le haut quand on est sur le dos.
  const regard = s.tronc + (t.dos ? 90 : -90);
  const tete = membre(s.epaules, s.tete, 8, 7, peau) + `<circle cx="${x}" cy="${y}" r="17" fill="${peau}"/>`
    + (t.face
      ? `<path fill="#3a2418" d="M${x - 17} ${y - 2}a17 17 0 0 1 34 0q-9-9-17-8t-17 8z"/><g fill="#3a2418"><circle cx="${x - 6}" cy="${y + 2}" r="2"/><circle cx="${x + 6}" cy="${y + 2}" r="2"/></g><path d="M${x - 5} ${y + 9}q5 3 10 0" fill="none" stroke="#3a2418" stroke-width="1.8" stroke-linecap="round"/>`
      : `<circle cx="${vers(s.tete, regard, 16.5)[0]}" cy="${vers(s.tete, regard, 16.5)[1]}" r="3.5" fill="${peau}"/><circle cx="${vers(vers(s.tete, regard, 9), s.tronc, 4)[0]}" cy="${vers(vers(s.tete, regard, 9), s.tronc, 4)[1]}" r="2" fill="#3a2418"/>`
        + `<path fill="#3a2418" d="M${pt(vers(s.tete, s.tronc + (t.dos ? -50 : 50), 17.5))}A17.5 17.5 0 0 ${t.dos ? 0 : 1} ${pt(vers(s.tete, s.tronc + (t.dos ? 125 : -125), 17.5))}Q${pt(s.tete)} ${pt(vers(s.tete, s.tronc + (t.dos ? -50 : 50), 17.5))}Z"/>`);
  // Muscles travaillés, en jaune par-dessus le côté visible.
  const vise = m => t.cibles?.includes(m);
  const part = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  const lueur = (p, q, de, a2, r) => membre(part(p, q, de), part(p, q, a2), r, r * .7, '#ffc93c');
  const muscles = c => (vise('cuisses') ? lueur(c.ha, c.ge, .2, .85, 8) : '') + (vise('mollets') ? lueur(c.ge, c.ch, .1, .6, 6) : '')
    + (vise('fessiers') ? `<circle cx="${c.ha[0]}" cy="${c.ha[1]}" r="9" fill="#ffc93c"/>` : '');
  const musclesBras = c => (vise('bras') ? lueur(c.ep, c.co, .3, .88, 5.5) : '') + (vise('avantbras') ? lueur(c.co, c.po, .08, .6, 4.5) : '')
    + (vise('epaules') ? `<circle cx="${c.ep[0]}" cy="${c.ep[1]}" r="7.5" fill="#ffc93c"/>` : '');
  const bas = s.hanche, hautT = s.epaules;
  const tronc = (vise('abdos') ? lueur(bas, hautT, .15, .55, 8) : '') + (vise('torse') ? lueur(bas, hautT, .68, .88, 11) : '');
  const J = (c, loin) => jambe(c, loin) + (loin ? '' : muscles(c)), B = (c, loin) => bras(c, loin) + (loin ? '' : musclesBras(c));
  return t.face
    ? J(a) + J(b) + torse + tronc + tete + B(a) + B(b)
    : J(a, true) + B(a, true) + J(b) + torse + tronc + tete + B(b);
}

const mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a + (b - a) * k;
const entre = (a, b, k) => {
  const x = { ...BASE, ...a }, y = { ...BASE, ...b };
  return Object.fromEntries(Object.keys(BASE).map(c => [c, x[c] === null ? y[c] : mix(x[c], y[c] ?? x[c], k)]));
};
// Même pose avec les jambes et les bras échangés (fentes, genoux).
const miroir = p => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, ['cuisse', 'tibia', 'bras', 'avant'].includes(k) ? [v[1], v[0]] : v]));

function cadre(t) {
  const poses = t.alterne ? [...t.poses, ...t.poses.map(p => miroir({ ...BASE, ...p }))] : t.poses;
  const tous = poses.flatMap(p => points(squelette(t, p)));
  const xs = tous.map(p => p[0]), ys = tous.map(p => p[1]);
  const x = Math.min(...xs) - 18, y = Math.min(...ys) - 14, sol = Math.max(...ys) + 7;
  return { x, sol, l: Math.max(...xs) + 18 - x, vue: [x, y, Math.max(...xs) + 18 - x, sol + 12 - y].map(Math.round).join(' ') };
}

function scene(t, c, pose) {
  const tapis = t.sol ? `<rect x="${c.x + 6}" y="${c.sol - 1}" width="${c.l - 12}" height="9" rx="4.5" fill="#8fa0ff"/>` : `<path d="M${c.x} ${c.sol}h${c.l}" style="stroke:var(--sol,#c3c8e4)" stroke-width="3"/>`;
  return tapis + corps(t, squelette(t, pose));
}

const svg = (t, c, pose) => `<svg viewBox="${c.vue}" aria-hidden="true">${scene(t, c, pose)}</svg>`;

// Dessin seul (position d'effort), pour les cartes d'accueil.
export const vignette = cle => { const t = TUTOS[cle]; return svg(t, cadre(t), t.poses.at(-1)); };

// Vue de dessus : où poser le téléphone autour de toi.
function plan(t) {
  const places = [['face', 'De face', 100, 112], ['3/4', 'Trois quarts', 164, 88], ['profil', 'De profil', 178, 34]];
  return `<svg class="plan" viewBox="0 0 270 134" role="img" aria-label="Téléphone : ${t.camera.join(', ')}, à ${t.distance}">
    ${places.map(([k, nom, x, y]) => {
      const oui = t.camera.includes(k), a = Math.atan2(y - 34, x - 100) * 180 / Math.PI - 90;
      return `<g opacity="${oui ? 1 : .3}">${oui ? `<path d="M100 34L${x} ${y}" stroke="#ff6038" stroke-width="2" stroke-dasharray="4 5"/>` : ''}
        <rect x="-13" y="-5" width="26" height="10" rx="4" transform="translate(${x} ${y}) rotate(${a})" fill="${oui ? '#ff6038' : '#8890b5'}"/>
        <text x="${k === 'face' ? x : x + 14}" y="${k === 'face' ? y + 19 : y + (k === '3/4' ? 12 : 4)}" text-anchor="${k === 'face' ? 'middle' : 'start'}">${nom}</text></g>`;
    }).join('')}
    <ellipse cx="100" cy="34" rx="24" ry="9" fill="#3550ff"/><circle cx="100" cy="34" r="10" fill="#eaa985"/><path d="M95 43l5 9 5-9z" fill="#3550ff"/>
    <text x="64" y="38" text-anchor="end">Toi</text><text x="92" y="82" text-anchor="end">${t.distance}</text></svg>`;
}

export function htmlTuto(cle) {
  const t = TUTOS[cle], c = cadre(t);
  const liste = (titre, l, balise = 'ul') => `<h3>${titre}</h3><${balise}>${l.map(e => `<li>${e}</li>`).join('')}</${balise}>`;
  return `<div class="demo">${svg(t, c, t.poses[0])}<p aria-live="off">${t.phases[0]}</p>
    ${t.poses.length > 1 ? `<div class="lecteur"><button type="button" data-lecture>Pause</button><input type="range" min="0" max="999" value="0" aria-label="Avancer dans le mouvement"><button type="button" data-lent aria-pressed="false">Ralenti</button></div>` : ''}
    <small><i></i>Muscles qui travaillent</small></div>
    ${t.poses.length > 1 ? `<div class="poses">${t.poses.map((p, i) => `<figure>${svg(t, c, p)}<figcaption>${i ? 'Effort' : 'Départ'}</figcaption></figure>`).join('')}</div>` : ''}
    ${liste('Comment faire', t.etapes, 'ol')}
    ${liste('Erreurs à éviter', t.erreurs)}
    <h3>Muscles travaillés</h3><p>${t.muscles}</p>
    <h3>Adapter</h3><p><b>Plus facile :</b> ${t.facile}<br><b>Plus dur :</b> ${t.dur}</p>
    <h3>Placer la caméra</h3>${plan(t)}<p>${t.place}</p>
    <h3>Ce que l’appli compte</h3><p>${t.compte}</p>
    <p><a href="https://www.youtube.com/results?search_query=${encodeURIComponent('tuto ' + EXERCICES[cle].replace(' (s)', '') + ' technique débutant')}" target="_blank" rel="noopener">▶ Voir des vidéos sur YouTube</a></p>`;
}

// Anime la démonstration tant que la fiche reste ouverte : pause, ralenti, curseur.
export function animer(boite, cle) {
  const t = TUTOS[cle], dessin = boite.querySelector('.demo svg'), legende = boite.querySelector('.demo p');
  const bouton = boite.querySelector('[data-lecture]'), lent = boite.querySelector('[data-lent]'), curseur = boite.querySelector('.lecteur input');
  if (!dessin || !curseur) return;
  const c = cadre(t), duree = (t.duree || 3.4) * 1000, doux = k => k * k * (3 - 2 * k);
  let lecture = !matchMedia('(prefers-reduced-motion: reduce)').matches, vitesse = 1, temps = 0, avant = null;
  const montrer = () => {
    const u = (temps % duree) / duree;
    // pause, aller, pause, retour
    const k = u < .1 ? 0 : u < .45 ? doux((u - .1) / .35) : u < .6 ? 1 : doux(1 - (u - .6) / .4);
    let [a, b] = t.poses;
    if (t.alterne && Math.floor(temps / duree) % 2) [a, b] = [miroir({ ...BASE, ...a }), miroir({ ...BASE, ...b })];
    dessin.innerHTML = scene(t, c, entre(a, b, k));
    legende.textContent = t.phases[u < .55 ? 0 : 1];
    curseur.value = Math.floor(u * 1000);
  };
  const etat = () => bouton.textContent = lecture ? 'Pause' : 'Lecture';
  bouton.onclick = () => { lecture = !lecture; etat(); };
  lent.onclick = () => { vitesse = vitesse === 1 ? .4 : 1; lent.setAttribute('aria-pressed', vitesse !== 1); };
  curseur.oninput = () => {
    lecture = false; etat();
    temps = Math.floor(temps / duree) * duree + curseur.value / 1000 * duree;
    montrer();
  };
  etat();
  const image = maintenant => {
    if (!dessin.isConnected || !dessin.closest('dialog').open) return;
    if (lecture) { temps += Math.min(100, maintenant - (avant ?? maintenant)) * vitesse; montrer(); }
    avant = maintenant;
    requestAnimationFrame(image);
  };
  requestAnimationFrame(image);
}
