// node test.mjs : poses synthétiques -> comptage attendu.
import assert from 'node:assert';
import { mesurer, Compteur } from './detect.js';

const rad = d => d * Math.PI / 180;
// direction : 0° = vers le bas, 90° = vers la droite, 180° = vers le haut
const vers = (p, d, l) => ({ x: p.x + l * Math.sin(rad(d)), y: p.y + l * Math.cos(rad(d)), visibility: 1 });

function pose({ hanche = [300, 300], tronc = 180, cuisse = [0, 0], tibia = [0, 0], bras = [0, 0], avant = [0, 0] }) {
  const img = Array.from({ length: 33 }, () => ({ x: 0, y: 0, visibility: 0 }));
  [0, 1].forEach(s => {
    const ha = { x: hanche[0] + (s ? 20 : -20), y: hanche[1], visibility: 1 };
    const ep = vers(ha, tronc, 100), ge = vers(ha, cuisse[s], 90), co = vers(ep, bras[s], 60);
    img[23 + s] = ha; img[11 + s] = ep; img[25 + s] = ge; img[27 + s] = vers(ge, tibia[s], 90);
    img[13 + s] = co; img[15 + s] = vers(co, avant[s], 60);
  });
  return img;
}
const paire = v => [v, v];

function compter(mode, depart, effort, reps = 3) {
  const c = new Compteur(), total = {};
  let t = 0;
  const mixer = k => {
    const p = {};
    for (const cle of new Set([...Object.keys(depart), ...Object.keys(effort)])) {
      const a = depart[cle] ?? pose.defaut[cle], b = effort[cle] ?? pose.defaut[cle];
      p[cle] = Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k;
    }
    return pose(p);
  };
  for (let r = 0; r < reps; r++) {
    for (let i = 0; i < 40; i++) {
      const k = Math.min(1, Math.max(0, (i < 20 ? i - 5 : 35 - i) / 10));
      const f = c.ajouter(mesurer(mixer(k)), mode, t += 50);
      if (f) total[f] = (total[f] || 0) + 1;
    }
  }
  return total;
}
pose.defaut = { hanche: [300, 300], tronc: 180, cuisse: [0, 0], tibia: [0, 0], bras: [0, 0], avant: [0, 0] };

const cas = {
  squat: [{}, { hanche: [300, 370], cuisse: paire(75), tibia: paire(-35), tronc: 155 }],
  pompe: [{ tronc: 90, cuisse: paire(-90), tibia: paire(-90) },
          { tronc: 90, cuisse: paire(-90), tibia: paire(-90), hanche: [300, 340], bras: paire(-70), avant: paire(30) }],
  jack: [{ bras: [-5, 5], avant: [-5, 5] }, { bras: [-160, 160], avant: [-170, 170], cuisse: [-25, 25], tibia: [-25, 25] }],
  genou: [{}, { cuisse: [90, 0] }],
  fente: [{}, { hanche: [300, 370], cuisse: [75, -30], tibia: [-5, -80] }],
  abdo: [{ tronc: 92, cuisse: paire(-130), tibia: paire(-40) }, { tronc: 150, cuisse: paire(-130), tibia: paire(-40) }],
  curl: [{}, { avant: paire(165) }],
  epaule: [{ bras: [-60, 60], avant: [-180, 180] }, { bras: [-170, 170], avant: [-180, 180] }],
};

for (const [nom, [a, b]] of Object.entries(cas)) {
  for (const mode of [nom, 'auto']) {
    const r = compter(mode, a, b);
    const bon = JSON.stringify(r) === JSON.stringify({ [nom]: 3 });
    console.log(bon ? 'ok ' : 'KO ', nom, mode === 'auto' ? '(auto)' : '', JSON.stringify(r));
    if (!bon) process.exitCode = 1;
  }
}
const g = compter('gainage', cas.pompe[0], cas.pompe[0]);
assert(g.gainage >= 4, 'gainage');
console.log('gainage', g.gainage);

// Allongé à plat : pas un gainage.
const plat = { tronc: 90, cuisse: paire(-90), tibia: paire(-90), bras: paire(-90), avant: paire(-90) };
assert(!compter('gainage', plat, plat).gainage, 'allongé compté comme gainage');
// Trou de 30 s : aucune seconde rattrapée.
const c = new Compteur(), m = mesurer(pose(cas.pompe[0]));
c.ajouter(m, 'gainage', 0); c.ajouter(m, 'gainage', 50);
assert.equal([30000, 30050, 30100].filter(t => c.ajouter(m, 'gainage', t)).length, 0, 'rattrapage');
// Squat pieds très écartés, vu de face : squat, pas fente.
const large = p => { const i = pose(p); i[11].x -= 15; i[12].x += 15; i[27].x -= 60; i[28].x += 60; return i; };
const s = new Compteur(), vus = [];
[cas.squat[0], cas.squat[1], cas.squat[0]].forEach((p, n) => {
  for (let k = 0; k < 15; k++) vus.push(s.ajouter(mesurer(large(p), pose(p)), 'auto', n * 750 + k * 50));
});
assert.deepEqual(vus.filter(Boolean), ['squat'], 'squat large');
console.log('cas limites ok');

// Pompes de face, hanches cachées.
function faceSol(k) {
  const img = Array.from({ length: 33 }, () => ({ x: 0, y: 0, visibility: 0 }));
  const L = (a, b) => a + (b - a) * k;
  [0, 1].forEach(i => {
    const g = i ? 1 : -1, pt = (x, y, v = 1) => ({ x: 300 + g * x, y, visibility: v });
    img[11 + i] = pt(40, L(200, 260)); img[13 + i] = pt(L(50, 90), L(250, 265));
    img[15 + i] = pt(55, 300); img[23 + i] = pt(20, L(185, 245), 0.2);
  });
  return img;
}
for (const mode of ['pompe', 'auto']) {
  const f = new Compteur(); let n = [], t = 0;
  for (let rep = 0; rep < 3; rep++) for (let i = 0; i < 40; i++) {
    n.push(f.ajouter(mesurer(faceSol(Math.min(1, Math.max(0, (i < 20 ? i - 5 : 35 - i) / 10)))), mode, t += 50));
  }
  assert.deepEqual(n.filter(Boolean), ['pompe', 'pompe', 'pompe'], 'pompes de face ' + mode);
}
console.log('pompes de face ok');

// Double comptage : poses tremblantes, mise en position, mode auto.
let graine = 7;
const alea = () => (graine = (graine * 48271) % 2147483647) / 2147483647 - .5;
const bruit = (img, a) => img.map(p => ({ ...p, x: p.x + alea() * a, y: p.y + alea() * a }));
function serie(mode, images, pas = 50) {
  const c = new Compteur(), n = [];
  images.forEach((img, i) => { const f = c.ajouter(mesurer(img), mode, (i + 1) * pas); if (f) n.push(f); });
  return n;
}
const inter = (a, b, k) => a.map((p, i) => ({ ...p, x: p.x + (b[i].x - p.x) * k, y: p.y + (b[i].y - p.y) * k }));
const courbe = i => Math.min(1, Math.max(0, (i < 20 ? i - 5 : 35 - i) / 10));
let echecs = 0;
const verifier = (nom, obtenu, attendu) => { const ok = obtenu === attendu; if (!ok) echecs++; console.log(ok ? 'ok ' : 'KO ', nom, obtenu, '/', attendu); };
for (const [nom, [a, b]] of Object.entries(cas)) {
  const A = pose(a), B = pose(b);
  const images = Array.from({ length: 200 }, (_, i) => bruit(inter(A, B, courbe(i % 40)), 16));
  for (const mode of [nom, 'auto']) verifier(`bruit ${nom} ${mode === 'auto' ? 'auto' : ''}`, serie(mode, images).length, 5);
}
// Hésiter à mi-hauteur, autour du seuil, ne doit compter qu'une fois.
for (const nom of ['pompe', 'squat', 'curl']) {
  const [a, b] = cas[nom], A = pose(a), B = pose(b);
  const hesite = [...Array(10).fill(0), 1, 1, 1, 1, 1, .2, .2, .2, .2, 1, 1, 1, 1, .2, .2, .2, .2, 1, 1, 1, 1, ...Array(10).fill(0)];
  verifier('rebonds rapides ' + nom, serie(nom, hesite.map(k => inter(A, B, k))).length, 1);
  // Se mettre en place (part de la position pliée) ne compte pas.
  verifier('mise en place ' + nom, serie(nom, [...Array(10).fill(B), ...Array(10).fill(A)]).length, 0);
}
if (echecs) process.exitCode = 1;

// Squats de face : les genoux avancent vers la caméra, l'angle 3D reste presque droit.
const face = k => {
  const img = Array.from({ length: 33 }, () => ({ x: 0, y: 0, visibility: 0 }));
  [0, 1].forEach(i => {
    const x = 300 + (i ? 40 : -40), pt = (px, y) => ({ x: px, y, visibility: 1 });
    img[11 + i] = pt(x, 200 + 90 * k); img[23 + i] = pt(x, 320 + 90 * k);
    img[25 + i] = pt(x, 430); img[27 + i] = pt(x, 530);
  });
  return img;
};
const monde = face(0);
for (const mode of ['squat', 'auto']) {
  const c = new Compteur(); let n = 0;
  for (let i = 0; i < 200; i++) if (c.ajouter(mesurer(bruit(face(courbe(i % 40)), 8), monde), mode, (i + 1) * 50)) n++;
  assert.equal(n, 5, 'squats de face ' + mode);
}
console.log('squats de face ok');

// Demi-répétition (angles interpolés, pas les positions) : pas comptée, et l'appli le dit.
const melange = (a, b, k) => {
  const p = {};
  for (const cle of Object.keys(pose.defaut)) {
    const x = a[cle] ?? pose.defaut[cle], y = b[cle] ?? pose.defaut[cle];
    p[cle] = Array.isArray(x) ? x.map((v, i) => v + (y[i] - v) * k) : x + (y - x) * k;
  }
  return pose(p);
};
for (const [nom, part] of [['squat', .45], ['pompe', .55], ['curl', .55]]) {
  const c = new Compteur(); let n = 0, dit = false;
  for (let i = 0; i < 80; i++) {
    if (c.ajouter(mesurer(melange(...cas[nom], courbe(i % 40) * part)), nom, (i + 1) * 50)) n++;
    dit ||= /plus/.test(c.conseil(nom));
  }
  assert(n === 0 && dit, `demi-répétition ${nom} : ${n} ${dit}`);
}
// Un point qui saute sur une seule image ne compte rien.
const saut = Array.from({ length: 60 }, (_, i) => pose(cas.curl[i % 15 === 7 ? 1 : 0]));
assert.equal(serie('curl', saut).length, 0, 'image isolée');
// Caméra lente (12 images/s) : toujours 5.
for (const nom of ['squat', 'pompe', 'curl', 'fente']) {
  const [a, b] = cas[nom], A = pose(a), B = pose(b);
  assert.equal(serie(nom, Array.from({ length: 120 }, (_, i) => inter(A, B, courbe((i % 24) * 40 / 24))), 83).length, 5, 'lent ' + nom);
}
console.log('amplitude, saut isolé et caméra lente ok');
