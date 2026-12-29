// Détection et comptage à partir des 33 points MediaPipe Pose.
// img : points image en pixels {x,y,visibility} ; world : points 3D en mètres.

export const EXERCICES = {
  squat: 'Squats',
  pompe: 'Pompes',
  fente: 'Fentes',
  jack: 'Jumping jacks',
  genou: 'Montées de genoux',
  abdo: 'Abdos',
  curl: 'Curls biceps',
  epaule: 'Développé épaules',
  gainage: 'Gainage (s)',
};

const EP = [11, 12], COUDE = [13, 14], POIGNET = [15, 16], HANCHE = [23, 24], GENOU = [25, 26], CHEVILLE = [27, 28];
const VU = 0.4;

function angle(a, b, c) {
  const u = [a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0)];
  const v = [c.x - b.x, c.y - b.y, (c.z || 0) - (b.z || 0)];
  const dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const n = Math.hypot(...u) * Math.hypot(...v);
  return n ? Math.acos(Math.max(-1, Math.min(1, dot / n))) * 180 / Math.PI : 180;
}

const milieu = (p, [i, j]) => ({ x: (p[i].x + p[j].x) / 2, y: (p[i].y + p[j].y) / 2 });
const moyenne = l => l.length ? l.reduce((s, v) => s + v, 0) / l.length : null;

export function mesurer(img, world = img) {
  const vu = i => (img[i].visibility ?? 1) > VU;
  // Côtés (0 = gauche, 1 = droit) dont les trois points sont visibles.
  const angles = (A, B, C) => [0, 1].map(s =>
    vu(A[s]) && vu(B[s]) && vu(C[s]) ? angle(world[A[s]], world[B[s]], world[C[s]]) : null);

  // Seules les épaules sont indispensables : de face en pompes, les hanches sont cachées.
  if (!(vu(11) || vu(12))) return null;
  const ep = milieu(img, EP), ha = milieu(img, HANCHE);
  const tronc = Math.hypot(ep.x - ha.x, ep.y - ha.y) || 1;
  const genoux = angles(HANCHE, GENOU, CHEVILLE);
  const coudes = angles(EP, COUDE, POIGNET);
  const hanches = angles(EP, HANCHE, GENOU);
  const chevillesVues = vu(27) && vu(28);
  // Hauteurs relatives en « longueurs de tronc », positif = vers le bas.
  const rel = (I, J) => moyenne([0, 1].filter(s => vu(I[s]) && vu(J[s])).map(s => (img[I[s]].y - img[J[s]].y) / tronc));

  const largeurPx = vu(11) && vu(12) ? Math.max(1, Math.abs(img[11].x - img[12].x)) : null;

  return {
    hanchesVues: vu(23) || vu(24),
    // Hauteur des épaules au-dessus des mains, en largeurs d'épaules (utile de face).
    hMains: largeurPx && moyenne([0, 1].filter(s => vu(POIGNET[s])).map(s => (img[POIGNET[s]].y - img[EP[s]].y) / largeurPx)),
    incl: Math.atan2(Math.abs(ep.x - ha.x), ha.y - ep.y) * 180 / Math.PI, // 0 = debout, 90 = allongé
    genoux, genou: moyenne(genoux.filter(v => v !== null)),
    coude: moyenne(coudes.filter(v => v !== null)),
    hanche: moyenne(hanches.filter(v => v !== null)),
    poignetEp: rel(POIGNET, EP),
    coudeEp: rel(COUDE, EP),
    chevilleHa: rel(CHEVILLE, HANCHE),
    // Hauteur de la cuisse comparée au tibia : ~1 debout, proche de 0 en bas d'un squat, même vu de face.
    pliJambes: [0, 1].map(s => vu(HANCHE[s]) && vu(GENOU[s]) && vu(CHEVILLE[s]) && img[CHEVILLE[s]].y > img[GENOU[s]].y
      ? (img[GENOU[s]].y - img[HANCHE[s]].y) / (img[CHEVILLE[s]].y - img[GENOU[s]].y) : null),
    cuisses: [0, 1].map(s => vu(GENOU[s]) && vu(HANCHE[s]) ? (img[GENOU[s]].y - img[HANCHE[s]].y) / tronc : null),
    ecartPieds: chevillesVues ? Math.abs(img[27].x - img[28].x) / tronc : null,
    largeurEp: vu(11) && vu(12) ? Math.abs(img[11].x - img[12].x) / tronc : null, // grand = vu de face
  };
}

// Au sol : buste couché (profil) ou épaules bien plus larges que le buste apparent (face).
const auSol = m => m.incl > 55 || ((m.largeurEp ?? 0) > 1 && m.hMains > 0.2);
const debout = m => !auSol(m) && m.incl < 50 && (m.chevilleHa === null || m.chevilleHa > 0.8);
const jambesTendues = m => debout(m) && (m.genou === null || m.genou > 150);
const ok = (...v) => v.every(x => x !== null);
const deFace = m => (m.largeurEp ?? 0) > 0.5;

// Chaque règle renvoie 'depart', 'effort' ou null (entre les deux / non applicable).
const REGLES = {
  squat(m) {
    if (!debout({ ...m, chevilleHa: null }) || !ok(m.genou) || ((m.ecartPieds ?? 0) > 1 && !deFace(m))) return null;
    const g = m.genoux.filter(v => v !== null);
    // De face, l'angle du genou est peu fiable : on regarde aussi les hanches descendre.
    const plis = deFace(m) && ok(...m.pliJambes) ? m.pliJambes : null;
    if (g.every(a => a < 120) || plis?.every(v => v < 0.5)) return 'effort';
    return g.every(a => a > 150) && (!plis || plis.every(v => v > 0.75)) ? 'depart' : null;
  },
  fente(m) {
    if (m.incl > 45 || !ok(m.genou, m.ecartPieds) || deFace(m)) return null;
    if (m.ecartPieds > 1 && Math.min(...m.genoux.filter(v => v !== null)) < 115) return 'effort';
    return m.genou > 150 ? 'depart' : null;
  },
  // manuel : « Pompes » choisi dans la liste, on n'exige plus de reconnaître la posture.
  pompe(m, manuel) {
    if ((!manuel && !auSol(m)) || !ok(m.coude, m.hMains) || m.hMains < 0.1) return null;
    const face = deFace(m);
    if (face ? m.hMains < 0.65 || (m.coude < 110 && m.hMains < 1) : m.coude < 110) return 'effort';
    return m.coude > (face ? 135 : 145) && (!face || m.hMains > 0.9) ? 'depart' : null;
  },
  abdo(m) {
    if (!ok(m.chevilleHa, m.genou) || Math.abs(m.chevilleHa) > 0.9 || m.genou > 150) return null;
    if (m.incl < 55) return 'effort';
    return m.incl > 70 ? 'depart' : null;
  },
  jack(m) {
    if (auSol(m) || m.incl > 35 || !ok(m.poignetEp, m.ecartPieds)) return null;
    if (m.poignetEp < -0.4 && m.ecartPieds > 0.9) return 'effort';
    return m.poignetEp > 0.5 && m.ecartPieds < 0.7 ? 'depart' : null;
  },
  genou(m) {
    if (auSol(m) || m.incl > 35 || !ok(...m.cuisses) || (m.ecartPieds ?? 0) > 1) return null;
    const [a, b] = m.cuisses;
    if (Math.min(a, b) < 0.45 && Math.max(a, b) > 0.7) return 'effort';
    return a > 0.7 && b > 0.7 ? 'depart' : null;
  },
  curl(m) {
    if (!jambesTendues(m) || !ok(m.coude, m.coudeEp) || m.coudeEp < 0.4) return null;
    if (m.coude < 70) return 'effort';
    return m.coude > 140 ? 'depart' : null;
  },
  epaule(m) {
    if (!jambesTendues(m) || !ok(m.coude, m.poignetEp, m.coudeEp) || (m.ecartPieds ?? 0) > 1) return null;
    if (m.poignetEp < -0.5 && m.coude > 145) return 'effort';
    return m.coude < 110 && m.coudeEp < 0.45 && m.poignetEp < 0.2 ? 'depart' : null;
  },
};

// Durée minimale entre deux répétitions (ms) : en dessous, c'est un rebond, pas un mouvement.
const MIN = { squat: 900, pompe: 900, fente: 1200, abdo: 900, curl: 800, epaule: 900, jack: 450, genou: 300 };

export class Compteur {
  constructor() { this.reset(); }

  reset() { this.etats = {}; this.dernier = 0; this.lisse = null; this.tGainage = null; this.tImage = null; }

  lisser(m) {
    const p = this.lisse;
    const mix = (a, b) => a === null || b == null ? a : b + 0.5 * (a - b);
    const out = {};
    for (const [k, v] of Object.entries(m)) {
      out[k] = Array.isArray(v) ? v.map((x, i) => mix(x, p?.[k][i])) : mix(v, p?.[k]);
    }
    out.hanchesVues = m.hanchesVues;
    return this.lisse = out;
  }

  // Texte d'aide affiché en direct.
  conseil(mode) {
    const m = this.lisse;
    if (!m || mode === 'auto' || mode === 'gainage') return '';
    const e = this.etats[mode];
    const bras = ['pompe', 'curl', 'epaule'].includes(mode);
    const v = bras ? m.coude : m.genou;
    const angle = v == null || ['jack', 'abdo'].includes(mode) ? '' : ` · ${bras ? 'coude' : 'genou'} ${Math.round(v)}°`;
    const texte = e?.phase === 'effort' ? 'Reviens au départ' : e?.phase === 'depart' ? 'Prêt, fais le mouvement' : 'Mets-toi en position de départ';
    return texte + angle;
  }

  // mode : 'auto' ou une clé d'EXERCICES ; t en millisecondes.
  // Renvoie la clé de l'exercice si une répétition (ou une seconde de gainage) vient d'être validée.
  ajouter(mesure, mode, t) {
    // Après un trou (appli en arrière-plan, caméra figée), on repart de zéro.
    if (this.tImage !== null && t - this.tImage > 1000) this.reset();
    this.tImage = t;
    if (!mesure) { this.lisse = null; this.tGainage = null; return null; }
    const m = this.lisser(mesure);

    if (mode === 'gainage') {
      // Les coudes sous les épaules : on est en appui, pas simplement allongé.
      const tient = m.incl > 60 && m.coudeEp > 0.25 && m.hanche > 150 && (m.genou === null || m.genou > 150);
      if (!tient) { this.tGainage = null; return null; }
      this.tGainage ??= t;
      if (t - this.tGainage < 1000) return null;
      this.tGainage += 1000;
      return 'gainage';
    }

    let compte = null;
    for (const [nom, regle] of Object.entries(REGLES)) {
      if (mode !== 'auto' && mode !== nom) continue;
      const e = this.etats[nom] ??= { phase: null, vu: null, n: 0, debut: 0 };
      const r = nom === 'pompe' || m.hanchesVues ? regle(m, mode === nom) : null;
      e.n = r && r === e.vu ? e.n + 1 : 1;
      if (r !== e.vu) e.depuis = t;
      e.vu = r;
      if (!r || e.n < 2 || t - e.depuis < 100 || r === e.phase) continue; // position tenue un instant
      // Il faut être passé par le départ avant : se mettre en place ne compte pas.
      const fini = e.arme && e.phase === 'effort' && r === 'depart';
      if (r === 'depart') e.arme = true;
      if (r === 'effort') e.debut = t;
      e.phase = r;
      // Une seule répétition à la fois, au moins 400 ms après la précédente.
      // L'effort doit avoir commencé après la dernière répétition : un même geste ne compte qu'une fois.
      if (fini && !compte && e.debut > this.dernier && t - this.dernier >= MIN[nom] && t - e.debut >= 200 && t - e.debut < 8000) compte = nom;
    }
    if (compte) this.dernier = t;
    return compte;
  }
}
