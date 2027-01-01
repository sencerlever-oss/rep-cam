import { EXERCICES, mesurer, Compteur } from './detect.js';
import { TUTOS, htmlTuto, vignette, animer } from './tutos.js';

const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
// Modèle précis par défaut ; le léger prend le relais si le téléphone ne suit pas.
const MODELE = taille => `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_${taille}/float16/latest/pose_landmarker_${taille}.task`;
let durees = []; // temps d'analyse des premières images
const $ = id => document.getElementById(id);
const video = $('video'), toile = $('toile'), ctx = toile.getContext('2d');
const compteur = new Compteur();

// ---------- Mémoire ----------
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
let histo = lire('repcam', {});
const reg = { voix: true, decompte: 5, butJour: 50, ...lire('repcam-reglages', {}) };
const prefs = lire('repcam-prefs', {}); // dernier objectif choisi par exercice
let perso = lire('repcam-perso', null);

const cle = (i = 0) => { const d = new Date(); d.setDate(d.getDate() - i); return d.toLocaleDateString('sv'); };
const nom = ex => ex === 'auto' ? 'Mode auto' : EXERCICES[ex].replace(' (s)', '');
const unite = (ex, n) => ex === 'gainage' ? `${n} s` : String(n);
// Le gainage se mesure en secondes : il n'entre pas dans les répétitions.
const reps = faits => Object.entries(faits || {}).reduce((t, [k, v]) => t + (k === 'gainage' ? 0 : Number(v) || 0), 0);
const actif = i => Object.keys(histo[cle(i)] || {}).length > 0;
const serieEnCours = () => { let n = 0; for (let i = actif(0) ? 0 : 1; actif(i); i++) n++; return n; };

// Change l'affichage avec une transition quand le téléphone la gère.
const transition = maj => {
  if (!document.startViewTransition || document.hidden) return maj();
  // Une transition interrompue par la suivante n'est pas une erreur.
  document.startViewTransition(maj).ready.catch(() => {});
};

// ---------- Navigation ----------
let ecran = 'accueil';
const RENDUS = { accueil: rendreAccueil, programmes: rendreProgrammes, progres: rendreProgres, reglages: rendreReglages };
function aller(vers) {
  transition(() => {
    ecran = vers;
    for (const e of Object.keys(RENDUS)) $(e).hidden = e !== vers;
    for (const b of $('barre').children) b.classList.toggle('actif', b.dataset.ecran === vers);
    RENDUS[vers]();
    scrollTo(0, 0);
  });
}
for (const b of $('barre').children) b.onclick = () => aller(b.dataset.ecran);
for (const b of document.querySelectorAll('[data-fermer]')) b.onclick = () => b.closest('dialog').close();

// ---------- Accueil ----------
const ZONES = { jambes: 'Jambes', haut: 'Haut du corps', tronc: 'Tronc', cardio: 'Cardio' };
const ZONE = { squat: 'jambes', fente: 'jambes', pompe: 'haut', curl: 'haut', epaule: 'haut', abdo: 'tronc', gainage: 'tronc', jack: 'cardio', genou: 'cardio' };
const DISQUES = ['#e0282e', '#2b6fe0', '#f5c400', '#1faa62'];

// Quatre disques de chaque côté : chaque paire vaut un quart de l'objectif du jour.
function charger_barre(fait, but) {
  const n = Math.min(4, Math.floor(fait / but * 4));
  const disques = [88, 76, 64, 52].map((h, i) => [-1, 1].map(c => {
    const x = c < 0 ? 98 - i * 19 : 206 + i * 19;
    return `<rect x="${x}" y="${48 - h / 2}" width="16" height="${h}" rx="5" ${i < n ? `class="disque" style="--d:${c * 30}px;animation-delay:${i * 90}ms" fill="${DISQUES[i]}"` : 'class="vide"'}/>`;
  }).join('')).join('');
  $('charge').innerHTML = `<rect x="2" y="44" width="316" height="8" rx="4" fill="#8d919b"/><rect x="118" y="40" width="9" height="16" rx="2" fill="#c7cad1"/><rect x="193" y="40" width="9" height="16" rx="2" fill="#c7cad1"/>${disques}`;
  $('charge').setAttribute('aria-label', `${fait} répétitions sur ${but}`);
}

$('filtres').replaceChildren(...[['', 'Tout'], ...Object.entries(ZONES)].map(([zone, titre]) => {
  const f = document.createElement('button');
  f.textContent = titre;
  if (zone) f.dataset.zone = zone;
  f.setAttribute('aria-pressed', !zone);
  f.onclick = () => transition(() => {
    for (const x of $('filtres').children) x.setAttribute('aria-pressed', x === f);
    for (const c of $('grille').children) c.hidden = zone && c.dataset.zone !== zone;
  });
  return f;
}));
for (const ex of Object.keys(EXERCICES)) {
  const b = document.createElement('button');
  b.className = 'exo';
  b.dataset.ex = ex;
  b.dataset.zone = ZONE[ex];
  b.innerHTML = `${vignette(ex)}<span>${nom(ex)}</span><small></small>`;
  b.onclick = () => ouvrirFiche(ex);
  $('grille').append(b);
}
$('auto').onclick = () => lancer([{ ex: 'auto', cible: 0 }], 0);

function rendreAccueil() {
  const auj = histo[cle()] || {}, t = reps(auj), serie = serieEnCours();
  $('totalJour').textContent = t;
  $('butJour').textContent = `/ ${reg.butJour} reps`;
  charger_barre(t, reg.butJour);
  $('motJour').textContent = t >= reg.butJour ? 'Objectif du jour atteint' : t ? `Encore ${reg.butJour - t} aujourd’hui` : 'Lance ta première série';
  $('serie').textContent = serie ? `${serie} jour${serie > 1 ? 's' : ''} d’affilée` : '';
  for (const b of $('grille').children) {
    const ex = b.dataset.ex;
    b.querySelector('small').textContent = auj[ex] ? `${unite(ex, auj[ex])} aujourd’hui` : ZONES[ZONE[ex]];
  }
}

// ---------- Fiche d'un exercice ----------
let fiche;
function rangee(titre, valeurs, courant, texte, choisir) {
  const d = document.createElement('div');
  d.className = 'reglage';
  d.innerHTML = `<p>${titre}</p><div class="choix"></div>`;
  d.lastChild.append(...valeurs.map(v => {
    const b = document.createElement('button');
    b.textContent = texte(v);
    b.classList.toggle('actif', v === courant);
    b.onclick = () => { for (const x of d.lastChild.children) x.classList.toggle('actif', x === b); choisir(v); };
    return b;
  }));
  return d;
}

function ouvrirFiche(ex) {
  fiche = { ex, cible: 0, series: 1, repos: 30, ...prefs[ex] };
  $('ficheNom').textContent = nom(ex);
  $('ficheTuto').innerHTML = htmlTuto(ex);
  $('ficheChoix').replaceChildren(
    rangee('Objectif par série', ex === 'gainage' ? [0, 20, 30, 45, 60] : [0, 8, 10, 15, 20], fiche.cible, v => v ? unite(ex, v) : 'Libre', v => fiche.cible = v),
    rangee('Séries', [1, 2, 3, 4, 5], fiche.series, String, v => fiche.series = v),
    rangee('Repos entre les séries', [15, 30, 60, 90], fiche.repos, v => `${v} s`, v => fiche.repos = v),
  );
  $('fiche').showModal();
  animer($('ficheTuto'), ex);
  $('fiche').scrollTop = 0;
}
$('commencer').onclick = () => {
  const { ex, cible, series, repos } = fiche;
  prefs[ex] = { cible, series, repos };
  ecrire('repcam-prefs', prefs);
  $('fiche').close();
  // Sans objectif, une seule série libre.
  lancer(Array.from({ length: cible ? series : 1 }, () => ({ ex, cible })), repos);
};

// ---------- Programmes ----------
const etapes = (liste, tours = 1) => Array.from({ length: tours }, () => liste.map(([ex, cible]) => ({ ex, cible }))).flat();
const PROGRAMMES = [
  { titre: 'Réveil express', info: 'Doux, environ 5 min', repos: 20, plan: etapes([['jack', 20], ['squat', 10], ['pompe', 6], ['gainage', 20]]) },
  { titre: 'Jambes solides', info: '3 tours, squats et fentes', repos: 30, plan: etapes([['squat', 12], ['fente', 10], ['genou', 20]], 3) },
  { titre: 'Haut du corps', info: '3 tours, avec haltères ou bouteilles', repos: 45, plan: etapes([['pompe', 8], ['curl', 12], ['epaule', 10]], 3) },
  { titre: 'Cardio et abdos', info: '3 tours, ça transpire', repos: 30, plan: etapes([['jack', 30], ['genou', 30], ['abdo', 15], ['gainage', 30]], 3) },
];
const minis = plan => [...new Set(plan.map(e => e.ex))].map(vignette).join('');

function rendreProgrammes() {
  const liste = perso ? [{ titre: 'Ma séance', info: 'Composée par toi', repos: 30, plan: perso }, ...PROGRAMMES] : PROGRAMMES;
  $('listeProg').replaceChildren(...liste.map(p => {
    const b = document.createElement('button');
    b.className = 'prog';
    // couleur de la zone la plus travaillée du programme
    const poids = p.plan.reduce((t, e) => (t[ZONE[e.ex]] = (t[ZONE[e.ex]] || 0) + 1, t), {});
    b.dataset.zone = Object.keys(poids).sort((x, y) => poids[y] - poids[x])[0];
    b.innerHTML = `<span>${p.titre}</span><small>${p.info} · ${p.plan.length} séries</small><i>${minis(p.plan)}</i>`;
    b.onclick = () => lancer(p.plan, p.repos);
    return b;
  }));
  $('creer').textContent = perso ? 'Modifier ma séance' : '+ Composer ma séance';
}

let brouillon = {};
$('creer').onclick = () => {
  brouillon = Object.fromEntries((perso || []).map(e => [e.ex, e.cible]));
  $('createurListe').replaceChildren(...Object.keys(EXERCICES).map(ex => {
    const pas = ex === 'gainage' ? 10 : 5;
    const d = document.createElement('div');
    d.className = 'ligne';
    d.innerHTML = `<span>${nom(ex)}</span><span class="compteur-mini"><button aria-label="Moins">−</button><output>${brouillon[ex] || 0}</output><button aria-label="Plus">+</button></span>`;
    const [moins, plus] = d.querySelectorAll('button');
    const changer = v => { brouillon[ex] = Math.max(0, (brouillon[ex] || 0) + v); d.querySelector('output').textContent = brouillon[ex]; };
    moins.onclick = () => changer(-pas);
    plus.onclick = () => changer(pas);
    return d;
  }));
  $('createur').showModal();
};
$('enregistrer').onclick = () => {
  const plan = Object.keys(EXERCICES).filter(ex => brouillon[ex]).map(ex => ({ ex, cible: brouillon[ex] }));
  perso = plan.length ? plan : null;
  ecrire('repcam-perso', perso);
  $('createur').close();
  rendreProgrammes();
};

// ---------- Progrès ----------
let periode = 7;
for (const b of document.querySelectorAll('[data-j]')) b.onclick = () => {
  periode = Number(b.dataset.j);
  for (const x of b.parentNode.children) x.classList.toggle('actif', x === b);
  rendreProgres();
};

function rendreProgres() {
  const jours = Object.keys(histo).filter(k => Object.keys(histo[k]).length).sort().reverse();
  const total = jours.reduce((t, k) => t + reps(histo[k]), 0);
  // Plus longue série de jours consécutifs.
  let meilleure = 0, n = 0, prec = null;
  for (const k of [...jours].reverse()) {
    const t = Date.parse(k);
    n = prec !== null && t - prec === 86400000 ? n + 1 : 1;
    prec = t;
    meilleure = Math.max(meilleure, n);
  }
  $('chiffres').innerHTML = `<div><b>${total}</b>reps au total</div><div><b>${jours.length}</b>jours actifs</div><div><b>${meilleure}</b>meilleure suite</div>`;

  const valeurs = Array.from({ length: periode }, (_, i) => periode - 1 - i).map(i => ({ i, v: reps(histo[cle(i)]) }));
  const max = Math.max(1, ...valeurs.map(x => x.v));
  $('graphe').innerHTML = valeurs.map(({ i, v }) =>
    `<div class="${i ? '' : 'auj'}">${periode === 7 && v ? v : ''}<i style="height:${v / max * 78}%"></i>${periode === 7 ? new Date(cle(i) + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'short' }) : ''}</div>`).join('');

  const records = Object.keys(EXERCICES).map(ex => [ex, Math.max(0, ...jours.map(k => Number(histo[k][ex]) || 0))]).filter(r => r[1]);
  $('records').innerHTML = records.map(([ex, v]) => `<div class="ligne"><span>${nom(ex)}</span><b>${unite(ex, v)}</b></div>`).join('') || '<p class="doux">Tes records apparaîtront après ta première séance.</p>';

  $('trophees').innerHTML = [['1', 'Première séance', jours.length >= 1], ['100', 'reps au total', total >= 100], ['500', 'reps au total', total >= 500],
    ['1000', 'reps au total', total >= 1000], ['3 j', 'd’affilée', meilleure >= 3], ['7 j', 'd’affilée', meilleure >= 7]]
    .map(([g, t, ok]) => `<div class="${ok ? 'ok' : ''}"><b>${g}</b>${t}</div>`).join('');

  $('journal').innerHTML = jours.slice(0, 30).map(k => `<div class="ligne"><span><strong>${new Date(k + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</strong><br><span class="doux">${
    Object.entries(histo[k]).filter(([ex]) => EXERCICES[ex]).map(([ex, v]) => `${nom(ex)} ${unite(ex, Number(v) || 0)}`).join(', ')
  }</span></span><b>${reps(histo[k])}</b></div>`).join('') || '<p class="doux">Rien pour l’instant.</p>';
}

// ---------- Réglages ----------
function rendreReglages() {
  const regler = k => v => { reg[k] = v; ecrire('repcam-reglages', reg); };
  $('options').replaceChildren(
    rangee('Objectif du jour (répétitions)', [30, 50, 100, 200], reg.butJour, String, regler('butJour')),
    rangee('Temps pour se placer', [3, 5, 10], reg.decompte, v => `${v} s`, regler('decompte')),
    rangee('Comptage à voix haute', [true, false], reg.voix, v => v ? 'Oui' : 'Non', regler('voix')),
  );
}
$('effacer').onclick = () => {
  if (!confirm('Effacer tout ton historique ? C’est définitif.')) return;
  histo = {};
  ecrire('repcam', histo);
  alert('Historique effacé.');
};

// ---------- Présentation ----------
const PAGES = [
  ['squat', 'Bouge, je compte.', 'La caméra repère ton corps et compte chaque répétition à voix haute.'],
  ['pompe', 'Pose ton téléphone.', 'Recule à 2 ou 3 mètres. De profil pour les pompes, abdos et fentes.'],
  ['jack', 'Suis tes progrès.', 'Programmes guidés, records et trophées. La vidéo ne quitte jamais ton téléphone.'],
];
function bienvenue(i = 0) {
  const [ex, titre, texte] = PAGES[i];
  transition(() => {
    $('bienvenue').hidden = false;
    $('bienvenue').innerHTML = `${vignette(ex)}<h1>${titre}</h1><p>${texte}</p>
      <div class="points">${PAGES.map((_, j) => `<i class="${j === i ? 'actif' : ''}"></i>`).join('')}</div>
      <button class="action">${i < PAGES.length - 1 ? 'Continuer' : 'C’est parti'}</button>`;
    $('bienvenue').querySelector('button').onclick = () => {
      if (i < PAGES.length - 1) return bienvenue(i + 1);
      ecrire('repcam-vu', true);
      transition(() => $('bienvenue').hidden = true);
    };
  });
}
$('intro').onclick = () => bienvenue();

// ---------- Voix, caméra, modèle ----------
function dire(texte) {
  if (!reg.voix || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texte);
  u.lang = 'fr-FR';
  speechSynthesis.speak(u);
}

let modele, dessiner, flux, face = 'user', s = null; // s : séance en cours

async function charger(taille = localStorage.getItem('repcam-modele') || 'full') {
  const { PoseLandmarker, FilesetResolver, DrawingUtils } = await import(CDN + '/vision_bundle.mjs');
  const fichiers = await FilesetResolver.forVisionTasks(CDN + '/wasm');
  const creer = t => {
    const options = delegate => ({ baseOptions: { modelAssetPath: MODELE(t), delegate }, runningMode: 'VIDEO', numPoses: 1 });
    return PoseLandmarker.createFromOptions(fichiers, options('GPU'))
      .catch(() => PoseLandmarker.createFromOptions(fichiers, options('CPU')));
  };
  // Si le modèle précis ne se charge pas (réseau faible), le léger dépanne.
  modele = await creer(taille).catch(() => creer('lite'));
  const outils = new DrawingUtils(ctx);
  dessiner = points => {
    outils.drawConnectors(points, PoseLandmarker.POSE_CONNECTIONS, { color: '#f5c400', lineWidth: 4 });
    outils.drawLandmarks(points, { color: '#fff', radius: 3 });
  };
}

const couperCamera = () => { flux?.getTracks().forEach(t => t.stop()); flux = null; video.srcObject = null; };
async function ouvrirCamera() {
  if (!navigator.mediaDevices) throw new Error('la caméra exige une adresse en https');
  couperCamera();
  const nouveau = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: face, width: { ideal: 960 }, height: { ideal: 720 } } });
  if (!s) return nouveau.getTracks().forEach(t => t.stop()); // séance quittée entre-temps
  flux = nouveau;
  video.srcObject = flux;
  await video.play();
  for (const e of [video, toile]) e.classList.toggle('miroir', face === 'user');
  compteur.reset();
}
const garderEcran = () => navigator.wakeLock?.request('screen').then(v => { if (s) s.veilleur = v; else v.release(); }).catch(() => {});
document.addEventListener('visibilitychange', async () => {
  if (document.hidden || !s || !flux) return;
  garderEcran();
  try {
    if (flux.getVideoTracks()[0]?.readyState === 'ended') await ouvrirCamera();
    else await video.play();
  } catch { $('aide').textContent = 'Caméra interrompue : touche « Retourner ».'; }
});

// ---------- Séance ----------
const etape = () => s.plan[s.i];
const exo = () => etape().ex === 'auto' ? s.courant : etape().ex;
const nSerie = () => s.serie[exo()] || 0;

// Un disque par série de cinq, une petite bague par répétition en plus.
function rendreBatons(neuf) {
  const n = exo() === 'gainage' ? 0 : nSerie(), pleins = Math.floor(n / 5), reste = n % 5;
  const dernier = neuf ? ' neuf' : '';
  $('batons').innerHTML = Array.from({ length: pleins }, (_, i) => `<i class="${!reste && i === pleins - 1 ? dernier : ''}" style="--c:${DISQUES[i % 4]}"></i>`).slice(-12).join('')
    + Array.from({ length: reste }, (_, i) => `<i class="petit${i === reste - 1 ? dernier : ''}"></i>`).join('');
}

function afficherCompte(neuf) {
  const ex = exo(), { cible } = etape(), n = ex ? nSerie() : 0;
  $('n').textContent = n;
  $('nom').textContent = (ex ? nom(ex) : 'Mode auto') + (s.plan.length > 1 ? ` ${s.i + 1}/${s.plan.length}` : '');
  $('but').textContent = cible ? `sur ${unite(ex, cible)}` : ex === 'gainage' ? 'secondes' : 'répétitions';
  $('n').classList.remove('coup');
  if (neuf) { void $('n').offsetWidth; $('n').classList.add('coup'); }
  rendreBatons(neuf);
}

// Voile : compte à rebours avant de commencer, ou repos entre deux séries.
function patienter(secondes, repos) {
  clearInterval(s.minuteur);
  s.pret = false;
  let reste = secondes;
  const { ex, cible } = etape();
  $('voile').hidden = false;
  $('voile').innerHTML = `<p>${repos ? 'Repos' : 'Recule et place-toi'}</p><b></b>
    <p class="conseil-cam">${TUTOS[ex]?.place || 'Corps entier visible, de trois quarts.'}</p>
    ${repos ? `<p>Ensuite : <strong>${nom(ex)}${cible ? `, ${unite(ex, cible)}` : ''}</strong></p>${vignette(ex)}` : ''}
    <div class="rang">${repos ? '<button data-plus>+15 s</button>' : ''}<button data-go>${repos ? 'Passer le repos' : 'Je suis prêt'}</button></div>`;
  const chiffre = $('voile').querySelector('b');
  chiffre.textContent = reste;
  const partir = () => {
    clearInterval(s.minuteur);
    $('voile').hidden = true;
    s.pret = true;
    compteur.reset();
    dire('C’est parti');
  };
  $('voile').querySelector('[data-go]').onclick = partir;
  const plus = $('voile').querySelector('[data-plus]');
  if (plus) plus.onclick = () => chiffre.textContent = reste += 15;
  s.minuteur = setInterval(() => {
    if (s.pause) return;
    if (--reste <= 0) return partir();
    chiffre.textContent = reste;
    if (reste <= 3) dire(String(reste));
  }, 1000);
}

function passer() {
  if (s.i + 1 >= s.plan.length) return terminer();
  s.i++;
  s.serie = {};
  s.courant = null;
  afficherCompte();
  dire(`Repos. Ensuite, ${nom(etape().ex)}`);
  patienter(s.repos || 20, true);
}

async function lancer(plan, repos) {
  if (s) return; // double appui : une seule séance à la fois
  const seance = s = { plan, repos, i: 0, serie: {}, faits: {}, courant: null, duree: 0, pause: false, pret: false };
  transition(() => { $('seance').hidden = false; });
  $('voile').hidden = true;
  $('pause').textContent = 'Pause';
  $('son').textContent = reg.voix ? 'Voix' : 'Muet';
  $('suivant').hidden = plan.length < 2;
  ctx.clearRect(0, 0, toile.width, toile.height);
  afficherCompte();
  $('chrono').textContent = '0:00';
  $('aide').textContent = 'Chargement de la caméra…';
  dire('Prépare-toi'); // débloque la voix sur iPhone
  try {
    await ouvrirCamera();
    if (!modele) await charger();
    if (s !== seance) return;
    garderEcran();
    patienter(reg.decompte, false);
    boucle(seance);
  } catch (e) {
    if (s !== seance) return;
    $('aide').textContent = e.name === 'NotAllowedError' ? 'Autorise la caméra pour ce site dans les réglages, puis ✕ et recommence.' : 'Erreur : ' + e.message;
  }
}

const AMPLITUDES = ['squat', 'pompe', 'fente', 'curl', 'epaule', 'abdo', 'genou'];
function boucle(seance) {
  if (s !== seance) return;
  requestAnimationFrame(() => boucle(seance));
  if (video.readyState < 2) return;
  const t = performance.now();
  if (s.pret && !s.pause) s.duree += Math.min(1000, t - (s.tPrec ?? t));
  s.tPrec = t;
  $('chrono').textContent = `${Math.floor(s.duree / 60000)}:${String(Math.floor(s.duree / 1000) % 60).padStart(2, '0')}`;
  if (s.pause || video.currentTime === s.dernierT) return;
  s.dernierT = video.currentTime;
  const { videoWidth: w, videoHeight: h } = video;
  if (toile.width !== w || toile.height !== h) { toile.width = w; toile.height = h; }
  const res = modele.detectForVideo(video, t);
  if (durees && durees.push(performance.now() - t) === 60) {
    const typique = durees.slice(10).sort((a, b) => a - b)[25];
    durees = null;
    if (typique > 90 && !localStorage.getItem('repcam-modele')) {
      localStorage.setItem('repcam-modele', 'lite');
      charger('lite').catch(() => {});
    }
  }
  ctx.clearRect(0, 0, w, h);
  const points = res.landmarks[0];
  let m = null;
  if (points) {
    dessiner(points);
    m = mesurer(points.map(p => ({ x: p.x * w, y: p.y * h, visibility: p.visibility })), res.worldLandmarks[0]);
  }
  const mode = etape().ex;
  const avant = compteur.partiel;
  const fait = s.pret ? compteur.ajouter(m, mode, t) : null;
  const conseil = s.pret ? compteur.conseil(mode) : '';
  $('aide').textContent = !m ? 'Recule pour que ton corps soit visible' : conseil || 'Je te vois';
  // Répétition trop courte : le dire à voix haute, le téléphone est loin.
  if (compteur.partiel !== null && compteur.partiel !== avant) dire(conseil.split(' · ')[0]);
  const p = s.pret && AMPLITUDES.includes(mode) ? compteur.progression : 0;
  $('profondeur').hidden = !(s.pret && AMPLITUDES.includes(mode));
  $('profondeur').firstChild.style.transform = `scaleY(${p})`;
  $('profondeur').classList.toggle('bon', p >= 0.97);
  if (fait) valider(fait);
}

function valider(fait) {
  const jour = cle();
  histo[jour] ??= {};
  histo[jour][fait] = (histo[jour][fait] || 0) + 1;
  ecrire('repcam', histo);
  s.faits[fait] = (s.faits[fait] || 0) + 1;
  const n = s.serie[fait] = (s.serie[fait] || 0) + 1;
  const change = s.courant !== fait, { cible } = etape();
  s.courant = fait;
  afficherCompte(true);
  navigator.vibrate?.(n === cible ? [100, 60, 100] : 40);
  if (cible && n >= cible) {
    s.pret = false;
    dire(s.i + 1 < s.plan.length ? 'Série terminée, bravo' : 'Objectif atteint, bravo');
    const seance = s, i = s.i;
    setTimeout(() => { if (s === seance && s.i === i) passer(); }, 1500);
  } else if (fait !== 'gainage') dire(change && etape().ex === 'auto' ? `${nom(fait)}, ${n}` : String(n));
  else if (n % 10 === 0) dire(n + ' secondes');
}

function terminer() {
  if (!s) return;
  const fini = s;
  s = null;
  clearInterval(fini.minuteur);
  fini.veilleur?.release().catch(() => {});
  couperCamera();
  window.speechSynthesis?.cancel();
  const lignes = Object.entries(fini.faits);
  transition(() => {
    $('seance').hidden = true;
    RENDUS[ecran]();
    if (lignes.length) rendreResultat(fini, lignes);
  });
}

function rendreResultat(fini, lignes) {
  const sec = Math.round(fini.duree / 1000), total = reps(fini.faits);
  $('resultat').innerHTML = `<div><h1>Séance terminée</h1>
    <p class="total">${total || unite('gainage', fini.faits.gainage)}</p>
    <p>${total ? 'répétitions' : 'de gainage'} en ${Math.floor(sec / 60)} min ${sec % 60} s</p><h3></h3>
    ${lignes.map(([ex, n]) => `<div class="ligne"><span>${nom(ex)}</span><b>${unite(ex, n)}</b></div>`).join('')}
    <button class="action">Continuer</button></div>`;
  $('resultat').hidden = false;
  $('resultat').querySelector('button').onclick = () => transition(() => $('resultat').hidden = true);
  for (let i = 0; i < 40; i++) {
    const c = document.createElement('i');
    c.className = 'confetti';
    c.style.cssText = `left:${Math.random() * 100}%;--c:${DISQUES[i % 4]};animation-delay:${Math.random() * .6}s`;
    c.onanimationend = () => c.remove();
    $('resultat').append(c);
  }
}

$('terminer').onclick = $('quitter').onclick = terminer;
$('suivant').onclick = () => { if (s) passer(); };
$('pause').onclick = () => {
  if (!s) return;
  s.pause = !s.pause;
  $('pause').textContent = s.pause ? 'Reprendre' : 'Pause';
  compteur.reset();
};
$('son').onclick = () => {
  reg.voix = !reg.voix;
  ecrire('repcam-reglages', reg);
  $('son').textContent = reg.voix ? 'Voix' : 'Muet';
};
$('camera').onclick = async () => {
  if (!flux) return;
  const avant = face;
  $('camera').disabled = true;
  face = face === 'user' ? 'environment' : 'user';
  try { await ouvrirCamera(); }
  catch {
    face = avant;
    await ouvrirCamera().catch(err => { $('aide').textContent = 'Erreur : ' + err.message; });
  }
  $('camera').disabled = false;
};

rendreAccueil();
if (!lire('repcam-vu', false)) bienvenue();
// Fonctionnement hors connexion après une première visite.
if ('serviceWorker' in navigator && location.hostname !== 'localhost') navigator.serviceWorker.register('sw.js').catch(() => {});
