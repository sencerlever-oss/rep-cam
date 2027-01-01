// Rendu 3D du personnage : modelé une fois (surface des volumes de poses.js), puis déformé par son squelette.
import { squelette, volumes, zones, ossature, add, mul, sub, dot, cross, long, norm } from './poses.js';

const TEINTES = [null, [.80, .55, .41], [.97, .34, .19], [.13, .16, .33], [.17, .25, .88], [.17, .10, .065], [.20, .10, .08], [.34, .36, .46], [.92, .93, .97]];
const JAUNE = [1, .76, .13];

// ---- Volumes ----
function cone(x, y, z, v) {
  const [ax, ay, az] = v.a, bx = v.b[0] - ax, by = v.b[1] - ay, bz = v.b[2] - az, px = x - ax, py = y - ay, pz = z - az;
  const l2 = bx * bx + by * by + bz * bz, rr = v.ra - v.rb, a2 = l2 - rr * rr, il2 = 1 / l2;
  const yy = px * bx + py * by + pz * bz, zz = yy - l2;
  const qx = px * l2 - bx * yy, qy = py * l2 - by * yy, qz = pz * l2 - bz * yy;
  const x2 = qx * qx + qy * qy + qz * qz, y2 = yy * yy * l2, z2 = zz * zz * l2, k = Math.sign(rr) * rr * rr * x2;
  if (Math.sign(zz) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - v.rb;
  if (Math.sign(yy) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - v.ra;
  return (Math.sqrt(Math.max(0, x2 * a2 * il2)) + yy * rr) * il2 - v.ra;
}
const fondre = (a, b, k) => { const h = Math.max(0, Math.min(1, .5 + .5 * (b - a) / k)); return b + (a - b) * h - k * h * (1 - h); };
function distance(groupes, x, y, z) {
  let d = 10;
  for (const g of groupes) {
    let s = 10;
    for (let i = 0; i < g.v.length; i++) { const c = cone(x, y, z, g.v[i]); s = i ? fondre(s, c, g.v[i].k) : c; }
    d = g.fondu && d < 9 ? fondre(d, s, g.fondu) : Math.min(d, s);
  }
  return d;
}

// ---- Maillage (« surface nets ») ----
function mailler(groupes, pas) {
  const tous = groupes.flatMap(g => g.v);
  const min = [9, 9, 9], max = [-9, -9, -9];
  for (const v of tous) for (const [p, r] of [[v.a, v.ra], [v.b, v.rb]]) for (let i = 0; i < 3; i++) { min[i] = Math.min(min[i], p[i] - r - 2 * pas); max[i] = Math.max(max[i], p[i] + r + 2 * pas); }
  const n = [0, 1, 2].map(i => Math.ceil((max[i] - min[i]) / pas) + 1);
  const champ = new Float32Array(n[0] * n[1] * n[2]).fill(1);
  const ou = (i, j, k) => i + n[0] * (j + n[1] * k);
  // On ne calcule que les blocs proches de la surface, avec les seuls volumes voisins.
  const B = 6;
  for (let bk = 0; bk < n[2]; bk += B) for (let bj = 0; bj < n[1]; bj += B) for (let bi = 0; bi < n[0]; bi += B) {
    const c = [bi, bj, bk].map((v, i) => min[i] + (v + B / 2) * pas), rayon = B * pas * .87 + .04;
    const proches = groupes.map(g => ({ fondu: g.fondu, v: g.v.filter(v => cone(...c, v) < rayon) })).filter(g => g.v.length);
    if (!proches.length) continue;
    for (let k = bk; k < Math.min(bk + B, n[2]); k++) for (let j = bj; j < Math.min(bj + B, n[1]); j++) for (let i = bi; i < Math.min(bi + B, n[0]); i++)
      champ[ou(i, j, k)] = distance(proches, min[0] + i * pas, min[1] + j * pas, min[2] + k * pas);
  }
  const sommets = [], cellules = new Int32Array(champ.length).fill(-1), indices = [];
  const coins = [0, 1, 2, 3, 4, 5, 6, 7].map(c => [c & 1, c >> 1 & 1, c >> 2 & 1]);
  const aretes = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    const val = coins.map(([a, b, c]) => champ[ou(i + a, j + b, k + c)]);
    const dedans = val.filter(v => v < 0).length;
    if (!dedans || dedans === 8) continue;
    let sx = 0, sy = 0, sz = 0, m = 0;
    for (const [a, b] of aretes) {
      if ((val[a] < 0) === (val[b] < 0)) continue;
      const t = val[a] / (val[a] - val[b]);
      sx += coins[a][0] + (coins[b][0] - coins[a][0]) * t; sy += coins[a][1] + (coins[b][1] - coins[a][1]) * t; sz += coins[a][2] + (coins[b][2] - coins[a][2]) * t; m++;
    }
    cellules[ou(i, j, k)] = sommets.length;
    sommets.push([min[0] + (i + sx / m) * pas, min[1] + (j + sy / m) * pas, min[2] + (k + sz / m) * pas]);
  }
  const axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) {
    const d0 = champ[ou(i, j, k)];
    for (let a = 0; a < 3; a++) {
      const e = axes[a], d1 = champ[ou(i + e[0], j + e[1], k + e[2])];
      if ((d0 < 0) === (d1 < 0)) continue;
      const u = axes[(a + 1) % 3], w = axes[(a + 2) % 3];
      const q = [[1, 1], [0, 1], [0, 0], [1, 0]].map(([s, t]) => cellules[ou(i - s * u[0] - t * w[0], j - s * u[1] - t * w[1], k - s * u[2] - t * w[2])]);
      if (q.includes(-1)) continue;
      if (d0 < 0) indices.push(q[0], q[2], q[1], q[0], q[3], q[2]);
      else indices.push(q[0], q[1], q[2], q[0], q[2], q[3]);
    }
  }
  return { sommets, indices };
}

// Normales, couleur, occlusion et os porteurs de chaque sommet.
function habiller({ sommets, indices }, groupes) {
  const tous = groupes.flatMap(g => g.v), N = sommets.length, e = .003;
  const pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), col = new Float32Array(N * 3), ao = new Float32Array(N), poids = [];
  sommets.forEach((p, i) => {
    const [x, y, z] = p;
    const n = norm([
      distance(groupes, x + e, y, z) - distance(groupes, x - e, y, z),
      distance(groupes, x, y + e, z) - distance(groupes, x, y - e, z),
      distance(groupes, x, y, z + e) - distance(groupes, x, y, z - e)]);
    const ds = tous.map(v => cone(x, y, z, v));
    let m = 0;
    for (let j = 1; j < ds.length; j++) if (ds[j] < ds[m]) m = j;
    const parOs = {};
    tous.forEach((v, j) => { const w = Math.exp(-(ds[j] - ds[m]) / .011); if (w > .04) parOs[v.os] = Math.max(parOs[v.os] ?? 0, w); });
    const total = Object.values(parOs).reduce((a, b) => a + b, 0);
    poids.push(Object.entries(parOs).map(([os, w]) => [os, w / total]));
    const q = add(p, mul(n, .035));
    ao[i] = Math.max(.35, Math.min(1, .35 + .65 * distance(groupes, ...q) / .035));
    pos.set(p, i * 3); nor.set(n, i * 3); col.set(TEINTES[tous[m].mat], i * 3);
  });
  return { N, pos, nor, col, ao, poids, indices: new Uint16Array(indices) };
}

// ---- Déformation ----
// Rotation (matrice 3×3) qui amène la direction u sur la direction v par le plus court chemin.
function arc(u, v) {
  const c = dot(u, v);
  if (c < -.999) { const a = norm(cross(u, Math.abs(u[0]) < .9 ? [1, 0, 0] : [0, 0, 1])); return [0, 1, 2].map(i => [0, 1, 2].map(j => 2 * a[i] * a[j] - (i === j ? 1 : 0))); }
  const [x, y, z] = cross(u, v), k = 1 / (1 + c);
  return [[c + k * x * x, k * x * y - z, k * x * z + y], [k * x * y + z, c + k * y * y, k * y * z - x], [k * x * z - y, k * y * z + x, c + k * z * z]];
}
const app = (m, p) => [dot(m[0], p), dot(m[1], p), dot(m[2], p)];
const produit = (a, b) => a.map(l => [0, 1, 2].map(j => l[0] * b[0][j] + l[1] * b[1][j] + l[2] * b[2][j]));
const IDENTITE = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

function transformations(q, liaison) {
  const o = ossature(q), t = {};
  for (const [nom, [a, b, parent]] of Object.entries(o)) {
    const [a0, b0] = liaison[nom], base = parent ? t[parent].r : IDENTITE;
    const r = produit(arc(norm(app(base, sub(b0, a0))), norm(sub(b, a))), base);
    t[nom] = { r, t: sub(a, app(r, a0)) };
  }
  return t;
}

function deformer(m, t, pos, nor) {
  for (let i = 0; i < m.N; i++) {
    const x = m.pos[i * 3], y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2], a = m.nor[i * 3], b = m.nor[i * 3 + 1], c = m.nor[i * 3 + 2];
    let px = 0, py = 0, pz = 0, nx = 0, ny = 0, nz = 0;
    for (const [os, w] of m.poids[i]) {
      const { r, t: d } = t[os];
      px += w * (r[0][0] * x + r[0][1] * y + r[0][2] * z + d[0]); py += w * (r[1][0] * x + r[1][1] * y + r[1][2] * z + d[1]); pz += w * (r[2][0] * x + r[2][1] * y + r[2][2] * z + d[2]);
      nx += w * (r[0][0] * a + r[0][1] * b + r[0][2] * c); ny += w * (r[1][0] * a + r[1][1] * b + r[1][2] * c); nz += w * (r[2][0] * a + r[2][1] * b + r[2][2] * c);
    }
    pos[i * 3] = px; pos[i * 3 + 1] = py; pos[i * 3 + 2] = pz; nor[i * 3] = nx; nor[i * 3 + 1] = ny; nor[i * 3 + 2] = nz;
  }
}

// ---- WebGL ----
let gl, toile, prog, lieux, modeles, echec = false;

const SOMMETS = `attribute vec3 p,n,c;attribute float o;uniform vec3 uO,uD,uH,uA,uDec;uniform vec2 uF;uniform float uMode;
varying vec3 vn,vc,vv,vp;varying float vo;
void main(){
  vec3 q=p+uDec;
  if(uMode>.5&&uMode<1.5){q=q-vec3(.25,1.,.2)*q.y;q.y=.002;}
  vec3 r=q-uO;float z=dot(r,uA);
  vn=n;vc=c;vo=o;vv=-r;vp=q;
  gl_Position=vec4(dot(r,uD)*uF.x,dot(r,uH)*uF.y,(z-5.5)*z*.4,z);
}`;
const PIXELS = `precision highp float;uniform float uMode;uniform vec3 uL;uniform vec4 uTapis;varying vec3 vn,vc,vv,vp;varying float vo;
void main(){
  if(uMode>1.5){ // tapis aux coins arrondis
    vec2 d=abs(vp.xz-uTapis.xy)-uTapis.zw+.05;float s=length(max(d,0.))+min(max(d.x,d.y),0.)-.05;
    if(s>0.)discard;gl_FragColor=vec4(.56,.63,1.,1.);return;}
  if(uMode>.5){gl_FragColor=vec4(.012,.02,.07,.24);return;}
  vec3 n=normalize(vn),v=normalize(vv);
  float dif=max(dot(n,uL),0.),emb=max((dot(n,uL)+.4)/1.4,0.),bord=pow(1.-max(dot(n,v),0.),3.);
  vec3 col=vc*(vec3(1.05,.97,.89)*mix(emb,dif,.5)*.86+mix(vec3(.30,.23,.23),vec3(.50,.54,.70),.5+.5*n.y)*vo*.82);
  col+=pow(max(dot(n,normalize(uL+v)),0.),22.)*.10+bord*vec3(.35,.45,.9)*.28*vo;
  gl_FragColor=vec4(col,1.);
}`;

const tampon = (cible, donnees, usage) => { const b = gl.createBuffer(); gl.bindBuffer(cible, b); gl.bufferData(cible, donnees, usage); return b; };

function charger(m) {
  m.bPos = tampon(gl.ARRAY_BUFFER, m.pos, gl.DYNAMIC_DRAW);
  m.bNor = tampon(gl.ARRAY_BUFFER, m.nor, gl.DYNAMIC_DRAW);
  m.bCol = tampon(gl.ARRAY_BUFFER, m.col, gl.DYNAMIC_DRAW);
  m.bAo = tampon(gl.ARRAY_BUFFER, m.ao, gl.STATIC_DRAW);
  m.bInd = tampon(gl.ELEMENT_ARRAY_BUFFER, m.indices, gl.STATIC_DRAW);
  m.posee = m.pos.slice(); m.tournee = m.nor.slice();
  return m;
}

function haltere() {
  const v = (a, b, r) => ({ a: [a, 0, 0], b: [b, 0, 0], ra: r, rb: r, mat: 7, k: .004, os: 'h' });
  const g = [{ fondu: 0, v: [v(-.095, .095, .014), v(-.108, -.084, .048), v(.084, .108, .048)] }];
  return habiller(mailler(g, .008), g);
}

function preparer() {
  if (modeles || echec) return !echec;
  try {
    toile = document.createElement('canvas');
    gl = toile.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: true });
    if (!gl) throw Error('WebGL indisponible');
    const compiler = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      return s;
    };
    prog = gl.createProgram();
    gl.attachShader(prog, compiler(gl.VERTEX_SHADER, SOMMETS));
    gl.attachShader(prog, compiler(gl.FRAGMENT_SHADER, PIXELS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    lieux = Object.fromEntries(['uO', 'uD', 'uH', 'uA', 'uF', 'uDec', 'uMode', 'uL', 'uTapis'].map(n => [n, gl.getUniformLocation(prog, n)]));
    for (const a of ['p', 'n', 'c', 'o']) lieux[a] = gl.getAttribLocation(prog, a);
    gl.enable(gl.DEPTH_TEST);

    const q = squelette('liaison', 0), groupes = volumes(q), tete = groupes[1];
    const corps = groupes.filter(g => g !== tete);
    modeles = {
      liaison: ossature(q), q,
      corps: charger(habiller(mailler(corps, .012), corps)),
      tete: charger(habiller(mailler([tete], .0048), [tete])),
      haltere: charger(haltere()),
    };
    // la tête suit d'un bloc
    modeles.tete.poids = modeles.tete.pos.length ? Array.from({ length: modeles.tete.N }, () => [['tete', 1]]) : [];
  } catch (e) {
    console.warn('Personnage 3D :', e.message);
    echec = true;
    modeles = null;
  }
  return !echec;
}

// Surligne les muscles travaillés (calculé sur la pose de modelage).
let surligne = '';
function surligner(cibles) {
  if (surligne === String(cibles)) return;
  surligne = String(cibles);
  const m = modeles.corps, z = zones(modeles.q, cibles).map(([a, b, r]) => ({ a, b: long(sub(b, a)) < 1e-3 ? add(a, [0, .001, 0]) : b, ra: r, rb: r }));
  const col = m.col.slice();
  for (let i = 0; i < m.N; i++) {
    let d = 1;
    for (const v of z) d = Math.min(d, cone(m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2], v));
    const k = .85 * Math.max(0, Math.min(1, (.016 - d) / .03));
    for (let c = 0; c < 3; c++) col[i * 3 + c] += (JAUNE[c] - col[i * 3 + c]) * k;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, m.bCol);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, col);
}

// Cadre fixe pour tout le mouvement, afin que l'image ne bouge pas pendant l'animation.
export function cadrage(cle, alterne, ps = [0, .5, 1]) {
  const min = [9, 0, 9], max = [-9, -9, -9];
  for (const cote of alterne ? [0, 1] : [0]) for (const p of ps) {
    for (const g of volumes(squelette(cle, p, cote))) for (const v of g.v) for (const [a, r] of [[v.a, v.ra], [v.b, v.rb]])
      for (let i = 0; i < 3; i++) { if (i !== 1) min[i] = Math.min(min[i], a[i] - r); max[i] = Math.max(max[i], a[i] + r); }
  }
  return { min, max };
}

function tracer(m, decalage = [0, 0, 0]) {
  const attr = (nom, b, taille) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(lieux[nom]); gl.vertexAttribPointer(lieux[nom], taille, gl.FLOAT, false, 0, 0); };
  attr('p', m.bPos, 3); attr('n', m.bNor, 3); attr('c', m.bCol, 3); attr('o', m.bAo, 1);
  gl.uniform3fv(lieux.uDec, decalage);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.bInd);
  gl.drawElements(gl.TRIANGLES, m.indices.length, gl.UNSIGNED_SHORT, 0);
}
function animerMaillage(m, t) {
  deformer(m, t, m.posee, m.tournee);
  gl.bindBuffer(gl.ARRAY_BUFFER, m.bPos); gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.posee);
  gl.bindBuffer(gl.ARRAY_BUFFER, m.bNor); gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.tournee);
}

// Dessine une pose. vue = { lacet, hauteur, cadre, cibles, tapis }. Renvoie le canvas, ou null sans WebGL.
export function dessiner(cle, p, cote, largeur, hauteur, vue) {
  if (!preparer()) return null;
  if (toile.width !== largeur || toile.height !== hauteur) { toile.width = largeur; toile.height = hauteur; }
  gl.viewport(0, 0, largeur, hauteur);
  surligner(vue.cibles);
  const q = squelette(cle, p, cote), t = transformations(q, modeles.liaison);
  animerMaillage(modeles.corps, t);
  animerMaillage(modeles.tete, t);

  const { min, max } = vue.cadre, centre = mul(add(min, max), .5), e = vue.hauteur, a = vue.lacet;
  const dir = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)], droite = [Math.cos(a), 0, -Math.sin(a)], haut = cross(dir, droite);
  const distanceCamera = 5.5;
  let focale = 99;
  for (let i = 0; i < 8; i++) {
    const coin = sub([i & 1 ? max[0] : min[0], i & 2 ? max[1] : min[1], i & 4 ? max[2] : min[2]], centre);
    const prof = distanceCamera - dot(coin, dir);
    focale = Math.min(focale, prof * (largeur / hauteur) / (Math.abs(dot(coin, droite)) || 1e-3), prof / (Math.abs(dot(coin, haut)) || 1e-3));
  }
  focale *= .97;
  gl.uniform3fv(lieux.uO, add(centre, mul(dir, distanceCamera)));
  gl.uniform3fv(lieux.uA, mul(dir, -1));
  gl.uniform3fv(lieux.uD, droite);
  gl.uniform3fv(lieux.uH, haut);
  gl.uniform2f(lieux.uF, focale * hauteur / largeur, focale);
  gl.uniform3fv(lieux.uL, norm(add(mul(droite, .55), [0, .8, 0], mul(dir, .55))));
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

  if (vue.tapis) {
    if (!modeles.sol) modeles.sol = charger({ N: 4, pos: new Float32Array([-2, 0, -2, 2, 0, -2, 2, 0, 2, -2, 0, 2]), nor: new Float32Array(12), col: new Float32Array(12), ao: new Float32Array(4), indices: new Uint16Array([0, 1, 2, 0, 2, 3]) });
    gl.uniform1f(lieux.uMode, 2);
    gl.uniform4f(lieux.uTapis, 0, (min[2] + max[2]) / 2, .42, (max[2] - min[2]) / 2);
    gl.depthMask(false); tracer(modeles.sol); gl.depthMask(true);
  }
  // Ombre projetée : écrite sans mélange pour rester uniforme, sans toucher à la profondeur.
  gl.uniform1f(lieux.uMode, 1);
  gl.depthMask(false);
  if (!vue.tapis) { tracer(modeles.corps); tracer(modeles.tete); }
  gl.depthMask(true);
  gl.uniform1f(lieux.uMode, 0);
  tracer(modeles.corps);
  tracer(modeles.tete);
  if (q.halteres) for (const b of q.bras) tracer(modeles.haltere, b.main);
  return toile;
}
