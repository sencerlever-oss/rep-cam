// Tutos : fiches détaillées et démonstration par un personnage 3D (poses.js, rendu.js).
import { EXERCICES } from './detect.js';
import { dessiner, cadrage } from './rendu.js';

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
  },
  pompe: {
    muscles: 'Pectoraux, triceps, avant des épaules, abdos.', sol: true, cibles: ['torse', 'bras', 'epaules'],
    camera: ['profil', '3/4', 'face'], distance: '2 m', compte: 'Coudes pliés sous 110° (de face : épaules près des mains), puis bras tendus.',
    place: 'De profil, de trois quarts ou de face, téléphone bas (20 à 40 cm du sol) à 2 m. Tête et mains visibles.',
    phases: ['Descends en inspirant', 'Pousse en soufflant'],
    etapes: ['Mains au sol un peu plus larges que les épaules, doigts vers l’avant.', 'Recule les pieds : épaules, hanches et chevilles forment une ligne.', 'Serre les abdos et les fesses.', 'Descends la poitrine près du sol, coudes à environ 45° du buste.', 'Pousse le sol jusqu’à tendre les bras.'],
    erreurs: ['Bas du dos qui se creuse : serre les fesses.', 'Coudes écartés à l’horizontale : rapproche-les du corps.', 'Demi-mouvement : descends jusqu’à 90° aux coudes au moins.'],
    facile: 'Sur les genoux, ou les mains sur une table.', dur: 'Pieds surélevés sur une marche.',
  },
  fente: {
    muscles: 'Cuisses, fessiers, équilibre.', alterne: true, cibles: ['cuisses', 'fessiers'],
    camera: ['profil'], distance: '3 m', compte: 'Pieds écartés d’avant en arrière et un genou sous 115°, puis retour debout.',
    place: 'De profil, à 3 m, téléphone à hauteur de hanche. Les deux pieds restent visibles pendant le pas.',
    phases: ['Grand pas et descends', 'Pousse et reviens'],
    etapes: ['Debout, pieds largeur de hanches, mains sur les hanches ou le long du corps.', 'Fais un grand pas en avant.', 'Descends à la verticale : les deux genoux vers 90°, le genou arrière frôle le sol.', 'Garde le buste droit et le talon avant au sol.', 'Pousse sur le pied avant pour revenir, puis change de jambe.'],
    erreurs: ['Pas trop court : le genou avant part loin devant le pied.', 'Buste penché en avant : regarde droit devant.', 'Pieds alignés comme sur un fil : garde la largeur des hanches.'],
    facile: 'Tiens-toi à un mur, descends moins bas.', dur: 'Un poids dans chaque main.',
  },
  jack: {
    muscles: 'Cardio, mollets, épaules.', face: true, duree: 1.5, cibles: ['mollets', 'epaules'],
    camera: ['face'], distance: '3 m', compte: 'Mains au-dessus de la tête et pieds écartés, puis mains en bas et pieds serrés.',
    place: 'De face, à 3 m, avec de la place au-dessus de la tête.',
    phases: ['Saute et écarte', 'Saute et resserre'],
    etapes: ['Pieds joints, bras le long du corps.', 'Saute en écartant les pieds plus large que les épaules.', 'En même temps, monte les bras sur les côtés jusqu’au-dessus de la tête.', 'Reviens d’un saut à la position de départ.', 'Atterris sur l’avant du pied, genoux souples.'],
    erreurs: ['Atterrissage jambes raides : fléchis un peu.', 'Bras à mi-hauteur : monte les mains au-dessus de la tête.', 'Bras et jambes décalés : ralentis pour les synchroniser.'],
    facile: 'Sans sauter, un pied de côté puis l’autre.', dur: 'Accélère le rythme.',
  },
  genou: {
    muscles: 'Fléchisseurs de hanche, abdos, cardio.', alterne: true, duree: 1.8, cibles: ['cuisses', 'abdos'],
    camera: ['face', '3/4'], distance: '2 à 3 m', compte: 'Un genou monte près de la hanche, puis les deux pieds au sol.',
    place: 'De face, à 2 ou 3 m, des pieds à la tête.',
    phases: ['Monte le genou', 'Repose le pied'],
    etapes: ['Debout, pieds largeur de hanches, buste droit.', 'Monte un genou jusqu’à la hauteur de la hanche.', 'Balance le bras opposé vers l’avant.', 'Repose sur l’avant du pied et enchaîne avec l’autre jambe.'],
    erreurs: ['Buste qui part en arrière : serre les abdos.', 'Genou trop bas : vise la hanche.', 'Pieds qui claquent : atterris en douceur.'],
    facile: 'En marchant, sans sauter.', dur: 'En courant sur place.',
  },
  abdo: {
    muscles: 'Abdominaux.', sol: true, dos: true, cibles: ['abdos'],
    camera: ['profil'], distance: '2 m', compte: 'Buste relevé d’au moins 35°, puis épaules reposées.',
    place: 'De profil, téléphone à l’horizontale au sol, à 2 m.',
    phases: ['Enroule en soufflant', 'Redescends en inspirant'],
    etapes: ['Allonge-toi sur le dos, genoux pliés, pieds à plat.', 'Mains près des tempes, coudes ouverts.', 'Plaque le bas du dos au sol.', 'Enroule les épaules puis le haut du dos vers les genoux.', 'Redescends lentement sans relâcher le ventre.'],
    erreurs: ['Tirer sur la nuque : les mains ne font qu’accompagner.', 'Élan avec les bras : monte avec le ventre.', 'Pieds qui décollent : ralentis.'],
    facile: 'Bras tendus vers les genoux, petite amplitude.', dur: 'Tiens 2 secondes en haut.',
  },
  curl: {
    muscles: 'Biceps, avant-bras.', halteres: true, cibles: ['bras', 'avantbras'],
    camera: ['3/4', 'profil'], distance: '2 m', compte: 'Coude plié sous 70°, puis bras tendu (plus de 140°).',
    place: 'De trois quarts, à 2 m, des pieds à la tête (le dessin est vu de côté).',
    phases: ['Monte en soufflant', 'Descends en inspirant'],
    etapes: ['Debout, un haltère ou une bouteille dans chaque main, paumes vers l’avant.', 'Coudes collés au buste.', 'Plie les coudes et monte les mains vers les épaules.', 'Serre les biceps une seconde.', 'Descends lentement jusqu’à tendre les bras.'],
    erreurs: ['Balancer le dos : prends moins lourd.', 'Coudes qui avancent : garde-les à leur place.', 'Descente lâchée : freine le poids.'],
    facile: 'Un bras après l’autre.', dur: 'Descends en 3 secondes.',
  },
  epaule: {
    muscles: 'Épaules, triceps.', face: true, halteres: true, cibles: ['epaules', 'bras'],
    camera: ['face'], distance: '2 à 3 m', compte: 'Bras tendus au-dessus de la tête, puis mains aux épaules.',
    place: 'De face, à 2 ou 3 m, mains visibles bras tendus.',
    phases: ['Pousse en soufflant', 'Redescends en inspirant'],
    etapes: ['Debout, pieds largeur de hanches, abdos serrés.', 'Mains à hauteur des épaules, coudes sous les mains, avant-bras verticaux.', 'Pousse au-dessus de la tête jusqu’à tendre les bras.', 'Redescends lentement aux épaules.'],
    erreurs: ['Dos cambré : serre fesses et ventre.', 'Épaules vers les oreilles : garde la nuque longue.', 'Charge trop lourde : tu dois rester immobile.'],
    facile: 'Assis, avec des bouteilles légères.', dur: 'Un bras à la fois, sans pencher.',
  },
  gainage: {
    muscles: 'Abdos profonds, dos, épaules.', sol: true, cibles: ['abdos', 'epaules'],
    camera: ['profil'], distance: '2 m', compte: 'Chaque seconde tenue en appui, corps aligné.',
    place: 'De profil, téléphone à l’horizontale au sol, à 2 m.',
    phases: ['Tiens et respire calmement'],
    etapes: ['Avant-bras au sol, coudes sous les épaules.', 'Tends les jambes, en appui sur la pointe des pieds.', 'Aligne tête, épaules, hanches et chevilles.', 'Serre le ventre et les fesses, respire lentement.', 'Arrête dès que le bas du dos se creuse.'],
    erreurs: ['Fesses trop hautes : descends le bassin.', 'Bassin qui tombe : serre le ventre.', 'Bloquer la respiration : souffle régulièrement.'],
    facile: 'Sur les genoux.', dur: 'Lève un pied quelques secondes.',
  },
};

// Angle de vue de départ (0 = de face, π/2 = de profil), adapté à chaque mouvement.
const LACETS = { squat: .75, pompe: 1.25, fente: 1.4, jack: 0, genou: .8, abdo: 1.45, curl: .8, epaule: .3, gainage: 1.3 };
const vue = (cle, lacet = LACETS[cle]) => ({ lacet, hauteur: TUTOS[cle].sol ? .3 : .12, cadre: cadrage(cle, TUTOS[cle].alterne), cibles: TUTOS[cle].cibles, tapis: TUTOS[cle].sol });

const images = {};
function image(cle, p, l, h) {
  const id = `${cle}/${p}/${l}x${h}`;
  // cadré au plus près de la pose montrée
  return images[id] ??= dessiner(cle, p, 0, l, h, { ...vue(cle), cadre: cadrage(cle, false, [p]) })?.toDataURL() ?? '';
}
const balise = src => src ? `<img class="perso" alt="" src="${src}">` : '';

// Image fixe (position d'effort), pour les cartes d'accueil.
export const vignette = cle => balise(image(cle, 1, 320, 240));

// Vue de dessus : où poser le téléphone autour de toi.
function plan(t) {
  const places = [['face', 'De face', 100, 112], ['3/4', 'Trois quarts', 164, 88], ['profil', 'De profil', 178, 34]];
  return `<svg class="plan" viewBox="0 0 270 134" role="img" aria-label="Téléphone : ${t.camera.join(', ')}, à ${t.distance}">
    ${places.map(([k, nom, x, y]) => {
      const oui = t.camera.includes(k), a = Math.atan2(y - 34, x - 100) * 180 / Math.PI - 90;
      return `<g opacity="${oui ? 1 : .3}">${oui ? `<path d="M100 34L${x} ${y}" stroke="#e0282e" stroke-width="2" stroke-dasharray="4 5"/>` : ''}
        <rect x="-13" y="-5" width="26" height="10" rx="4" transform="translate(${x} ${y}) rotate(${a})" fill="${oui ? '#e0282e' : '#8d919b'}"/>
        <text x="${k === 'face' ? x : x + 14}" y="${k === 'face' ? y + 19 : y + (k === '3/4' ? 12 : 4)}" text-anchor="${k === 'face' ? 'middle' : 'start'}">${nom}</text></g>`;
    }).join('')}
    <ellipse cx="100" cy="34" rx="24" ry="9" fill="#e0282e"/><circle cx="100" cy="34" r="10" fill="#eaa985"/><path d="M95 43l5 9 5-9z" fill="#3a3f4b"/>
    <text x="64" y="38" text-anchor="end">Toi</text><text x="92" y="82" text-anchor="end">${t.distance}</text></svg>`;
}

export function htmlTuto(cle) {
  const t = TUTOS[cle], anime = cle !== 'gainage';
  const liste = (titre, l, balise = 'ul') => `<h3>${titre}</h3><${balise}>${l.map(e => `<li>${e}</li>`).join('')}</${balise}>`;
  return `<div class="demo"><canvas class="${t.sol ? 'plat' : ''}" role="img" aria-label="Démonstration animée. Glisse pour tourner autour du personnage."></canvas><p aria-live="off">${t.phases[0]}</p>
    <div class="vues" role="group" aria-label="Angle de vue">${[['De face', 0], ['Trois quarts', .8], ['De profil', 1.5708]].map(([n, v]) => `<button type="button" data-vue="${v}">${n}</button>`).join('')}</div>
    ${anime ? `<div class="lecteur"><button type="button" data-lecture>Pause</button><input type="range" min="0" max="999" value="0" aria-label="Avancer dans le mouvement"><button type="button" data-lent aria-pressed="false">Ralenti</button></div>` : ''}
    <small><i></i>Muscles qui travaillent</small></div>
    ${anime ? `<div class="poses">${[0, 1].map(p => `<figure>${balise(image(cle, p, 320, 280))}<figcaption>${p ? 'Effort' : 'Départ'}</figcaption></figure>`).join('')}</div>` : ''}
    ${liste('Comment faire', t.etapes, 'ol')}
    ${liste('Erreurs à éviter', t.erreurs)}
    <h3>Muscles travaillés</h3><p>${t.muscles}</p>
    <h3>Adapter</h3><p><b>Plus facile :</b> ${t.facile}<br><b>Plus dur :</b> ${t.dur}</p>
    <h3>Placer la caméra</h3>${plan(t)}<p>${t.place}</p>
    <h3>Ce que l’appli compte</h3><p>${t.compte}</p>
    <p><a href="https://www.youtube.com/results?search_query=${encodeURIComponent('tuto ' + EXERCICES[cle].replace(' (s)', '') + ' technique débutant')}" target="_blank" rel="noopener">▶ Voir des vidéos sur YouTube</a></p>`;
}

// Anime la démonstration tant que la fiche reste ouverte : pause, ralenti, curseur, rotation au doigt.
export function animer(boite, cle) {
  const t = TUTOS[cle], toile = boite.querySelector('.demo canvas'), legende = boite.querySelector('.demo p');
  const bouton = boite.querySelector('[data-lecture]'), lent = boite.querySelector('[data-lent]'), curseur = boite.querySelector('.lecteur input');
  const vues = [...boite.querySelectorAll('[data-vue]')];
  if (!toile) return;
  const ctx = toile.getContext('2d'), v = vue(cle), duree = (t.duree || 3.4) * 1000, doux = k => k * k * (3 - 2 * k);
  let lecture = !matchMedia('(prefers-reduced-motion: reduce)').matches, vitesse = 1, temps = 0, avant = null;
  let finesse = Math.min(devicePixelRatio || 1, 1.6), cout = 0, aRedessiner = true, dernier = 0;

  const montrer = maintenant => {
    const u = (temps % duree) / duree, cote = t.alterne ? Math.floor(temps / duree) % 2 : 0;
    // pause, aller, pause, retour
    const k = u < .1 ? 0 : u < .45 ? doux((u - .1) / .35) : u < .6 ? 1 : doux(1 - (u - .6) / .4);
    const l = Math.round(toile.clientWidth * finesse), h = Math.round(toile.clientHeight * finesse);
    if (!l || !h) return;
    const image3d = dessiner(cle, cle === 'gainage' ? doux(Math.abs(1 - u * 2)) : k, cote, l, h, v);
    if (!image3d) { toile.replaceWith(Object.assign(document.createElement('p'), { textContent: 'Démonstration 3D indisponible sur ce navigateur.' })); return; }
    if (toile.width !== l || toile.height !== h) { toile.width = l; toile.height = h; }
    ctx.clearRect(0, 0, l, h);
    ctx.drawImage(image3d, 0, 0);
    legende.textContent = t.phases[cle === 'gainage' || u < .55 ? 0 : 1];
    if (curseur) curseur.value = Math.floor(u * 1000);
    aRedessiner = false;
  };
  const etat = () => bouton && (bouton.textContent = lecture ? 'Pause' : 'Lecture');
  if (bouton) {
    bouton.onclick = () => { lecture = !lecture; etat(); };
    lent.onclick = () => { vitesse = vitesse === 1 ? .4 : 1; lent.setAttribute('aria-pressed', vitesse !== 1); };
    curseur.oninput = () => { lecture = false; etat(); temps = Math.floor(temps / duree) * duree + curseur.value / 1000 * duree; aRedessiner = true; };
  }
  const tourner = lacet => {
    v.lacet = lacet; aRedessiner = true;
    for (const b of vues) b.setAttribute('aria-pressed', Math.abs(b.dataset.vue - lacet) < .06);
  };
  for (const b of vues) b.onclick = () => tourner(+b.dataset.vue);
  let prise = null;
  toile.onpointerdown = e => { prise = [e.clientX, v.lacet]; toile.setPointerCapture(e.pointerId); };
  toile.onpointermove = e => prise && tourner(prise[1] - (e.clientX - prise[0]) * .012);
  toile.onpointerup = toile.onpointercancel = () => prise = null;
  tourner(v.lacet);
  etat();

  const image = maintenant => {
    if (!legende.isConnected || !legende.closest('dialog').open) return;
    const ecart = Math.min(100, maintenant - (avant ?? maintenant));
    avant = maintenant;
    if (lecture) temps += ecart * vitesse;
    // 30 images par seconde suffisent ; on baisse la finesse si le téléphone peine.
    if ((lecture || aRedessiner) && maintenant - dernier > 30) {
      if (dernier && lecture && maintenant - dernier < 500) cout = cout * .9 + (maintenant - dernier) * .1;
      if (cout > 55 && finesse > .7) { finesse *= .8; cout = 0; }
      dernier = maintenant;
      montrer(maintenant);
    }
    requestAnimationFrame(image);
  };
  requestAnimationFrame(image);
}
