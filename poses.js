// Corps 3D en mètres : positions des articulations pour chaque mouvement, puis volumes du personnage.
// y vers le haut, z vers l'avant du sportif, x vers son côté. p = 0 au départ, 1 à l'effort.

export const add = (...v) => v.reduce((a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]);
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const sub = (a, b) => add(a, mul(b, -1));
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const long = a => Math.hypot(...a);
export const norm = a => mul(a, 1 / (long(a) || 1));
export const mix = (a, b, k) => add(mul(a, 1 - k), mul(b, k));
const lerp = (a, b, k) => a + (b - a) * k;
const doux = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
const rad = d => d * Math.PI / 180;
const X = [1, 0, 0], COTES = [1, -1];

export const L = { cuisse: .43, tibia: .42, bras: .30, avant: .26 };

// Articulation intermédiaire (genou, coude) entre deux points, pliée du côté « vers ».
export function coude(racine, cible, l1, l2, vers) {
  const ligne = sub(cible, racine);
  const d = Math.min(Math.max(long(ligne), Math.abs(l1 - l2) + 1e-3), l1 + l2 - 1e-4);
  const u = norm(ligne);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return add(racine, mul(u, a), mul(norm(sub(vers, mul(u, dot(vers, u)))), h));
}

// Colonne : bassin, taille, poitrine, cou, tête ; u1 à u3 donnent la courbure.
function tronc(hanche, u1, u2 = u1, u3 = u2) {
  const taille = add(hanche, mul(u1, .17)), poitrine = add(taille, mul(u2, .19)), cou = add(poitrine, mul(u2, .17));
  return { hanche, taille, poitrine, cou, tete: add(cou, mul(u3, .135)), u1, u2, u3, epaules: COTES.map(s => add(poitrine, mul(u2, .115), [s * .2, 0, 0])) };
}
const hanches = t => COTES.map(s => add(t.hanche, [s * .09, -.01, 0]));

// Jambe dont on connaît la cheville ; pied = direction des orteils.
const jambe = (h, cheville, vers, pied) => ({ hanche: h, genou: coude(h, cheville, L.cuisse, L.tibia, vers), cheville, pied: norm(pied) });
// Bras décrit par les directions du bras et de l'avant-bras.
const brasDir = (e, haut, bas) => { const c = add(e, mul(norm(haut), L.bras)), p = add(c, mul(norm(bas), L.avant)); return { epaule: e, coude: c, poignet: p, main: add(p, mul(norm(bas), .075)) }; };
// Bras dont on connaît le poignet.
const brasVers = (e, poignet, vers, doigts) => ({ epaule: e, coude: coude(e, poignet, L.bras, L.avant, vers), poignet, main: add(poignet, mul(norm(doigts), .075)) });

const penche = d => [0, Math.cos(rad(d)), Math.sin(rad(d))];
const repos = (t, i) => brasDir(t.epaules[i], [COTES[i] * .14, -1, 0], [COTES[i] * .06, -1, .14]);

const MOUVEMENTS = {
  // Pose de modelage : membres écartés du corps pour que le maillage ne les colle pas.
  liaison() {
    const t = tronc([0, .925, 0], [0, 1, 0]);
    return {
      ...t,
      jambes: hanches(t).map((h, i) => jambe(h, [COTES[i] * .15, .085, 0], [0, 0, 1], [0, 0, 1])),
      bras: COTES.map((s, i) => brasDir(t.epaules[i], [s * .75, -.66, 0], [s * .75, -.66, .04])),
    };
  },
  squat(p) {
    const t = tronc([0, lerp(.925, .5, p), lerp(0, -.27, p)], penche(lerp(2, 44, p)), penche(lerp(2, 38, p)), penche(lerp(0, 8, p)));
    return {
      ...t,
      jambes: hanches(t).map((h, i) => jambe(h, [COTES[i] * .165, .085, 0], [COTES[i] * .3, 0, 1], [COTES[i] * .25, 0, 1])),
      bras: COTES.map((s, i) => brasDir(t.epaules[i], mix([s * .14, -1, 0], [s * .05, -.22, 1], p), mix([s * .06, -1, .14], [-s * .3, .15, 1], p))),
    };
  },
  pompe(p) {
    const cheville = .13, pose = y => Math.asin((y - cheville) / 1.33);
    const a = pose(lerp(.58, .22, p)), u = [0, Math.sin(a), Math.cos(a)], z0 = -.68;
    const t = tronc(add([0, cheville, z0], mul(u, .85)), u, u, norm(add(u, [0, .18, 0])));
    const zm = z0 + 1.33 * Math.cos(pose(.58));
    return {
      ...t,
      jambes: hanches(t).map((h, i) => { const ch = [COTES[i] * .09, cheville, z0]; return { hanche: h, genou: mix(h, ch, .506), cheville: ch, pied: norm([0, -.85, .5]) }; }),
      bras: COTES.map((s, i) => brasVers(t.epaules[i], [s * .265, .05, zm], [s * .75, .25, -1], [0, -.25, 1])),
    };
  },
  gainage(p) {
    const cheville = .13, a = Math.asin((.36 + p * .006 - cheville) / 1.33), u = [0, Math.sin(a), Math.cos(a)], z0 = -.68;
    const t = tronc(add([0, cheville, z0], mul(u, .85)), u);
    return {
      ...t,
      jambes: hanches(t).map((h, i) => { const ch = [COTES[i] * .09, cheville, z0]; return { hanche: h, genou: mix(h, ch, .506), cheville: ch, pied: norm([0, -.85, .5]) }; }),
      bras: COTES.map((s, i) => { const e = t.epaules[i], c = [s * .19, .045, e[2] + .01], poignet = [s * .12, .045, c[2] + L.avant]; return { epaule: e, coude: c, poignet, main: add(poignet, [-s * .02, 0, .075]) }; }),
    };
  },
  fente(p, cote) {
    const pas = doux(p / .55), bas = doux((p - .3) / .7);
    const t = tronc([0, lerp(.92, .53, bas) - .03 * Math.sin(Math.PI * pas), .39 * doux(p)], penche(5 * bas), penche(3 * bas), penche(0));
    return {
      ...t,
      jambes: hanches(t).map((h, i) => i === cote
        ? jambe(h, [COTES[i] * .11, .085 + .09 * Math.sin(Math.PI * pas), .8 * pas], [0, .2, 1], [0, 0, 1])
        : jambe(h, [COTES[i] * .11, .085 + .09 * bas, 0], [0, -.5, 1], [0, -bas, 1 - bas * .6])),
      bras: COTES.map((s, i) => brasVers(t.epaules[i], add(t.hanche, [s * .165, .07, .01]), [s, 0, -.5], [-s * .3, -1, .5])),
    };
  },
  jack(p) {
    const saut = .07 * Math.sin(Math.PI * p);
    const t = tronc([0, .92 - .02 * p + saut, 0], [0, 1, 0]);
    return {
      ...t,
      jambes: hanches(t).map((h, i) => jambe(h, [COTES[i] * lerp(.085, .38, p), .085 + saut * 1.3, 0], [COTES[i] * .2, 0, 1], [COTES[i] * .2, -saut * 5, 1])),
      bras: COTES.map((s, i) => { const a = rad(lerp(10, 165, p)); return brasDir(t.epaules[i], [s * Math.sin(a), -Math.cos(a), 0], [s * Math.sin(a + .16), -Math.cos(a + .16), .06]); }),
    };
  },
  genou(p, cote) {
    const t = tronc([0, .925, 0], [0, 1, 0]);
    const a = rad(95 * p), b = rad(6 * p);
    return {
      ...t,
      jambes: hanches(t).map((h, i) => {
        if (i !== cote) return jambe(h, [COTES[i] * .1, .085, 0], [0, 0, 1], [COTES[i] * .1, 0, 1]);
        const genou = add(h, mul([0, -Math.cos(a), Math.sin(a)], L.cuisse));
        return { hanche: h, genou, cheville: add(genou, mul([0, -Math.cos(b), -Math.sin(b)], L.tibia)), pied: norm([0, -p * .7, 1]) };
      }),
      bras: COTES.map((s, i) => {
        const h = rad(i === cote ? -32 * p : 38 * p), av = rad(i === cote ? 10 * p + 6 : 105 * p + 6);
        return brasDir(t.epaules[i], [s * .14, -Math.cos(h), Math.sin(h)], [s * .05, -Math.cos(av), Math.sin(av)]);
      }),
    };
  },
  abdo(p) {
    const a = lerp(2, 58, p), couche = d => [0, Math.sin(rad(d)), -Math.cos(rad(d))];
    const t = tronc([0, .115, 0], couche(a * .25), couche(a * .85), couche(a * 1.1));
    return {
      ...t,
      jambes: hanches(t).map((h, i) => jambe(h, [COTES[i] * .11, .085, .56], [0, 1, 0], [0, 0, 1])),
      bras: COTES.map((s, i) => brasVers(t.epaules[i], add(t.tete, [s * .115, 0, 0]), [s, .15, .55], couche(a + 25))),
    };
  },
  curl(p) {
    const t = tronc([0, .925, 0], [0, 1, 0]), a = rad(lerp(10, 148, p));
    return {
      ...t,
      jambes: hanches(t).map((h, i) => jambe(h, [COTES[i] * .11, .085, 0], [0, 0, 1], [COTES[i] * .15, 0, 1])),
      bras: COTES.map((s, i) => brasDir(t.epaules[i], [s * .15, -1, .03], [s * .1, -Math.cos(a), Math.sin(a)])),
      halteres: true,
    };
  },
  epaule(p) {
    const t = tronc([0, .925, 0], [0, 1, 0]);
    return {
      ...t,
      jambes: hanches(t).map((h, i) => jambe(h, [COTES[i] * .11, .085, 0], [0, 0, 1], [COTES[i] * .15, 0, 1])),
      bras: COTES.map((s, i) => brasDir(t.epaules[i], mix([s * .85, -.55, .15], [s * .22, 1, .02], p), mix([0, 1, .12], [-s * .13, 1, 0], p))),
      halteres: true,
    };
  },
};

export const squelette = (cle, p, cote = 0) => MOUVEMENTS[cle](p, cote);

// Matières : 1 peau, 2 maillot, 3 short, 4 chaussure, 5 cheveux, 6 yeux et lèvres, 7 métal, 8 semelle.
// Volumes par groupe : [a, b, rayon en a, rayon en b, matière, fondu].
export function volumes(q) {
  const groupes = [];
  let os = 'bassin';
  const groupe = fondu => { const g = { fondu, v: [] }; groupes.push(g); return (a, b, ra, rb, mat, k = .02) => g.v.push({ a, b: long(sub(b, a)) < 1e-3 ? add(a, [0, 1e-3, 0]) : b, ra, rb, mat, k, os }); };
  const avant = u => norm(cross(X, u));
  const boule = (ajoute, c, r, mat, k) => ajoute(c, c, r, r, mat, k);

  const T = groupe(0), f1 = avant(q.u1), f2 = avant(q.u2), px = (c, x) => add(c, [x, 0, 0]);
  T(px(q.hanche, -.062), px(q.hanche, .062), .1, .1, 3);
  for (const s of COTES) boule(T, add(q.hanche, [s * .062, 0, 0], mul(f1, -.045), mul(q.u1, -.015)), .083, 3, .03);
  T(add(q.hanche, mul(q.u1, .07)), q.taille, .11, .1, 2, .025);
  os = 'dos';
  T(q.taille, q.poitrine, .1, .122, 2, .04);
  os = 'buste';
  for (const s of COTES) {
    T(add(q.taille, [s * .038, 0, 0], mul(q.u2, .02)), add(q.poitrine, [s * .082, 0, 0], mul(q.u2, .06)), .074, .093, 2, .04);
    boule(T, add(q.poitrine, [s * .064, 0, 0], mul(f2, .048), mul(q.u2, .04)), .072, 2, .03);
    T(add(q.cou, mul(q.u2, .015)), add(q.epaules[s > 0 ? 0 : 1], mul(q.u2, .012)), .054, .046, 2, .035);
  }

  const u = q.u3, f = avant(u), c = q.tete;
  const h = (x, y, z) => add(c, [x, 0, 0], mul(u, y), mul(f, z));
  os = 'tete';
  T(add(q.cou, mul(q.u2, -.01)), h(0, -.035, 0), .054, .048, 1, .022);
  const T2 = groupe(.022);
  boule(T2, h(0, .012, -.006), .093, 1, .02);
  T2(h(0, -.035, .022), h(0, -.062, .036), .07, .042, 1, .03);
  T2(h(0, .008, .082), h(0, -.022, .096), .009, .015, 1, .012);
  for (const s of COTES) {
    boule(T2, h(s * .09, -.006, -.008), .022, 1, .008);
    boule(T2, h(s * .033, .01, .082), .011, 6, .001);
    T2(h(s * .018, .033, .086), h(s * .05, .032, .074), .007, .005, 5, .002);
  }
  T2(h(-.019, -.043, .083), h(.019, -.043, .083), .006, .006, 6, .002);
  boule(T2, h(0, .043, -.022), .098, 5, .006);
  T2(h(0, .06, .038), h(0, .02, -.062), .058, .066, 5, .012);

  for (const [i, j] of q.jambes.entries()) {
    os = 'cuisse' + i;
    const J = groupe(.028), d = norm(sub(j.genou, j.hanche)), devant = norm(cross(d, X)), milieu = mix(j.hanche, j.genou, .56);
    J(j.hanche, milieu, .096, .078, 3, .01);
    J(mix(j.hanche, j.genou, .45), j.genou, .07, .051, 1, .012);
    J(add(mix(j.hanche, j.genou, .6), mul(devant, .016)), add(mix(j.hanche, j.genou, .86), mul(devant, .012)), .054, .041, 1, .03);
    boule(J, add(j.genou, mul(devant, .012)), .042, 1, .02);
    os = 'tibia' + i;
    const dos = norm(cross(norm(sub(j.cheville, j.genou)), X)), mollet = add(mix(j.genou, j.cheville, .3), mul(dos, -.018));
    J(j.genou, mollet, .049, .062, 1, .02);
    J(mollet, mix(j.genou, j.cheville, .92), .062, .034, 1, .03);
    J(mix(j.genou, j.cheville, .86), j.cheville, .041, .043, 8, .006);
    os = 'pied' + i;
    const talon = add(j.cheville, mul(j.pied, -.035), [0, -.032, 0]), pointe = add(j.cheville, mul(j.pied, .135), [0, -.05, 0]);
    J(talon, pointe, .05, .038, 4, .02);
    J(add(talon, [0, -.022, 0]), add(pointe, [0, -.014, 0]), .036, .03, 8, .006);
  }
  for (const [i, b] of q.bras.entries()) {
    os = 'bras' + i;
    const B = groupe(.014);
    boule(B, b.epaule, .07, 2, .02);
    B(b.epaule, mix(b.epaule, b.coude, .52), .061, .051, 2, .02);
    B(mix(b.epaule, b.coude, .42), b.coude, .048, .035, 1, .012);
    boule(B, mix(b.epaule, b.coude, .62), .048, 1, .025);
    os = 'avant' + i;
    B(b.coude, mix(b.coude, b.poignet, .34), .038, .046, 1, .018);
    B(mix(b.coude, b.poignet, .34), b.poignet, .046, .025, 1, .022);
    os = 'main' + i;
    B(b.poignet, b.main, .025, .032, 1, .014);
    B(b.main, add(b.main, mul(norm(sub(b.main, b.poignet)), .032)), .028, .016, 1, .012);
  }
  return groupes;
}

// Os : [origine, extrémité, os parent]. Servent à déformer le maillage modelé une seule fois.
export function ossature(q) {
  const o = {
    bassin: [q.hanche, q.taille], dos: [q.taille, q.poitrine, 'bassin'], buste: [q.poitrine, q.cou, 'dos'], tete: [q.cou, q.tete, 'buste'],
  };
  q.jambes.forEach((j, i) => {
    o['cuisse' + i] = [j.hanche, j.genou, 'bassin'];
    o['tibia' + i] = [j.genou, j.cheville, 'cuisse' + i];
    o['pied' + i] = [j.cheville, add(j.cheville, j.pied), 'tibia' + i];
  });
  q.bras.forEach((b, i) => {
    o['bras' + i] = [b.epaule, b.coude, 'buste'];
    o['avant' + i] = [b.coude, b.poignet, 'bras' + i];
    o['main' + i] = [b.poignet, b.main, 'avant' + i];
  });
  return o;
}

// Zones des muscles travaillés : capsules [a, b, rayon] surlignées sur la peau et les vêtements.
export function zones(q, cibles = []) {
  const z = [], veut = n => cibles.includes(n);
  const avant = u => norm(cross(X, u)), f1 = avant(q.u1), f2 = avant(q.u2);
  for (const [i, j] of q.jambes.entries()) {
    const devant = norm(cross(norm(sub(j.genou, j.hanche)), X));
    if (veut('cuisses')) z.push([add(mix(j.hanche, j.genou, .24), mul(devant, .055)), add(mix(j.hanche, j.genou, .82), mul(devant, .035)), .048]);
    if (veut('fessiers')) z.push([add(q.hanche, [COTES[i] * .065, 0, 0], mul(f1, -.1)), add(q.hanche, [COTES[i] * .065, -.05, 0], mul(f1, -.1)), .06]);
    const dos = norm(cross(norm(sub(j.cheville, j.genou)), X));
    if (veut('mollets')) z.push([add(mix(j.genou, j.cheville, .18), mul(dos, -.05)), add(mix(j.genou, j.cheville, .5), mul(dos, -.04)), .045]);
  }
  for (const [i, b] of q.bras.entries()) {
    if (veut('bras')) z.push([mix(b.epaule, b.coude, .35), mix(b.epaule, b.coude, .85), .052]);
    if (veut('avantbras')) z.push([mix(b.coude, b.poignet, .08), mix(b.coude, b.poignet, .6), .046]);
    if (veut('epaules')) z.push([b.epaule, mix(b.epaule, b.coude, .12), .07]);
    if (veut('torse')) z.push([add(q.poitrine, [COTES[i] * .03, 0, 0], mul(f2, .11), mul(q.u2, .05)), add(q.poitrine, [COTES[i] * .11, 0, 0], mul(f2, .085), mul(q.u2, .06)), .062]);
  }
  if (veut('abdos')) z.push([add(q.hanche, mul(q.u1, .1), mul(f1, .11)), add(q.poitrine, mul(q.u2, -.04), mul(f2, .12)), .062]);
  return z;
}
