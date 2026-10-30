import { useEffect, useRef } from 'react'
import * as THREE from 'three'

// Dentition en 3D (page Le cabinet), en rendu « numérique » comme un scan ou un modèle de CAO : 28 dents aux formes
// et dimensions réelles, couronnes et racines, pleines et sombres, contours lumineux, grille fine et balayage.
// Les deux arcades sont en occlusion ; la canine supérieure droite est en or, comme la dent du sceau. L'ensemble
// flotte au-dessus d'une ellipse en pointillés ; on le fait tourner à la souris, au doigt ou au clavier.

// Couronnes, en mm : [type, largeur mésio-distale, épaisseur vestibulo-linguale, hauteur, longueur de racine],
// de l'incisive centrale à la deuxième molaire.
const UPPER = [
  ['incisor', 8.6, 7, 10.5, 13],
  ['incisor', 6.6, 6, 9, 13],
  ['canine', 7.6, 8, 10, 17],
  ['premolar', 7, 9, 8.5, 14],
  ['premolar', 6.8, 9, 8, 14],
  ['molar', 10, 11, 7.5, 12.5],
  ['molar', 9, 10.5, 7, 12],
]
const LOWER = [
  ['incisor', 5.3, 6, 9, 12.5],
  ['incisor', 5.9, 6.2, 9.2, 13.5],
  ['canine', 6.9, 7.5, 10.5, 16],
  ['premolar', 7, 7.6, 8.5, 14],
  ['premolar', 7.2, 8, 8, 14.5],
  ['molar', 11, 10.3, 7.5, 14],
  ['molar', 10.5, 10, 7, 13],
]

const sgnpow = (v, p) => Math.sign(v) * Math.abs(v) ** p
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

// --- Anatomie --------------------------------------------------------------------------------------------------
// Chaque dent est un volume « lofté » : une suite de sections (rectangles arrondis) empilées le long de son grand axe,
// de l'apex de la racine jusqu'au bord de la couronne. La largeur mésio-distale et l'épaisseur vestibulo-linguale
// suivent les profils d'une dent réelle : racine effilée, rétrécissement au collet, couronne qui s'élargit vers les
// points de contact puis se termine en bord incisif fin, en pointe (canine) ou en table masticatoire à cuspides
// (prémolaires, molaires). Repère : collet en y = 0, couronne vers +y, face visible vers +z.

const RING = 44 // points par section
const bell = (x, c, w) => Math.exp(-(((x - c) / w) ** 2))

// Section en rectangle arrondi (super-ellipse) ; `flat` aplatit la face vestibulaire des dents de devant.
// `ridge` : arête verticale au milieu de la face visible (crête vestibulaire de la canine) ;
// `cingulum` : renflement au bas de la face linguale.
function ring(a, b, n, flat = 0, ridge = 0, cingulum = 0) {
  const pts = []
  for (let k = 0; k < RING; k++) {
    const th = (k / RING) * Math.PI * 2
    const c = Math.cos(th)
    const s = Math.sin(th)
    let z = b * sgnpow(s, 2 / n)
    const mid = 1 - Math.abs(c)
    if (z > 0) z *= (1 - flat * (1 - Math.abs(c) ** 0.6) * 0.18) * (1 + ridge * mid ** 3)
    else z *= 1 + cingulum * mid ** 2
    pts.push([a * sgnpow(c, 2 / n), z])
  }
  return pts
}

// Profils de couronne (v : 0 au collet → 1 au bord libre) : [largeur relative, épaisseur relative].
const CROWN = {
  incisor: (v) => [
    (0.72 + 0.28 * smooth(0, 0.6, v)) * (1 - 0.05 * smooth(0.9, 1, v)),
    (0.92 + 0.1 * bell(v, 0.18, 0.18)) * (1 - 0.74 * smooth(0.22, 1, v) ** 1.1),
  ],
  // Canine : la couronne s'élargit jusqu'aux points de contact, garde sa largeur, puis deux arêtes presque droites
  // (crêtes mésiale et distale) convergent vers la pointe : un contour en pentagone, pas en goutte.
  canine: (v) => [
    v < 0.5 ? 0.72 + 0.28 * smooth(0, 0.5, v) : v < 0.6 ? 1 : 1 - 0.88 * ((v - 0.6) / 0.4) ** 1.08,
    // De profil, la face visible bombée et la face linguale se rejoignent en une pointe fine.
    (0.95 + 0.06 * bell(v, 0.22, 0.2)) * (v < 0.3 ? 1 : 1 - 0.86 * ((v - 0.3) / 0.7) ** 1.25),
  ],
  premolar: (v) => [
    (0.74 + 0.26 * smooth(0, 0.55, v)) * (1 - 0.14 * smooth(0.78, 1, v)),
    (0.95 + 0.07 * bell(v, 0.3, 0.25)) * (1 - 0.2 * smooth(0.55, 1, v)),
  ],
  molar: (v) => [
    (0.8 + 0.2 * smooth(0, 0.5, v)) * (1 - 0.1 * smooth(0.8, 1, v)),
    (0.95 + 0.06 * bell(v, 0.3, 0.25)) * (1 - 0.16 * smooth(0.55, 1, v)),
  ],
}

// Relief de la face masticatoire (en mm, au-dessus du bord de la table), x et z normalisés à [-1, 1].
function occlusal(type, x, z, h) {
  if (type === 'premolar') {
    // Cuspide vestibulaire haute, cuspide linguale plus basse, sillon central.
    return h * (0.12 * bell(z, 0.45, 0.45) * bell(x, 0, 0.7) + 0.07 * bell(z, -0.5, 0.42) * bell(x, 0, 0.6) - 0.05 * bell(z, 0, 0.18))
  }
  // Molaire : quatre cuspides, sillons en croix, fosse centrale.
  let r = 0
  for (const [cx, cz, a] of [
    [-0.48, 0.45, 0.11],
    [0.5, 0.45, 0.1],
    [-0.48, -0.48, 0.12],
    [0.5, -0.48, 0.09],
  ])
    r += a * bell(x, cx, 0.42) * bell(z, cz, 0.42)
  return h * (r - 0.05 * bell(z, 0, 0.14) - 0.04 * bell(x, 0, 0.12) - 0.04 * bell(x, 0, 0.5) * bell(z, 0, 0.5))
}

// Assemble une suite de sections en maillage fermé (couture soudée), avec un chapeau au sommet et un apex en pointe.
function loft(sections, topCap, apexPoint) {
  const pos = []
  for (const s of sections) for (const [x, z] of s.pts) pos.push(x + (s.dx || 0), s.y, z + (s.dz || 0))
  const idx = []
  for (let r = 0; r < sections.length - 1; r++) {
    for (let k = 0; k < RING; k++) {
      const a = r * RING + k
      const b = r * RING + ((k + 1) % RING)
      idx.push(a, b, a + RING, b, b + RING, a + RING)
    }
  }
  if (topCap) topCap(pos, idx, (sections.length - 1) * RING)
  const apex = pos.length / 3
  pos.push(...apexPoint)
  for (let k = 0; k < RING; k++) idx.push(apex, (k + 1) % RING, k)
  // Faces tournées vers l'extérieur (sens des triangles inversé par rapport à l'ordre de construction).
  for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

// Une racine (ou une branche de racine), de l'apex jusqu'à son sommet, légèrement courbée vers l'arrière.
function rootSections(w, t, y0, len, dx = 0, curve = 0, n = 2.6) {
  const out = []
  const R = 22
  for (let r = 0; r <= R; r++) {
    const u = r / R // 0 apex → 1 haut
    const md = w * (0.1 + 0.9 * u ** 0.62)
    const ll = t * (0.14 + 0.86 * u ** 0.55)
    out.push({ y: y0 - len * (1 - u), pts: ring(md / 2, ll / 2, n), dx: dx + curve * (1 - u) ** 2 })
  }
  return out
}

// Dent complète : géométries (couronne + racine(s)) et lignes de détail (collet, sillons).
function toothModel(type, w, t, h, len, mesial = -1) {
  const front = type === 'incisor' || type === 'canine'
  const n = front ? 3 : 3.4
  const profile = CROWN[type]
  const parts = []
  const lines = []

  // Couronne : du collet (y = 0) au bord libre.
  const crown = []
  const C = 34
  for (let r = 0; r <= C; r++) {
    const v = r / C
    const [kw, kt] = profile(v)
    const y = v * h
    if (type === 'canine') {
      // Pointe légèrement décalée vers l'avant (côté mésial), crête vestibulaire marquée, cingulum côté langue.
      crown.push({
        y,
        dx: mesial * w * 0.07 * smooth(0.55, 1, v),
        // La pointe recule un peu vers la langue : face visible bombée, face linguale presque droite.
        dz: -t * 0.16 * smooth(0.35, 1, v),
        pts: ring((w * kw) / 2, (t * kt) / 2, n, 0.6, 0.16 * smooth(0.15, 0.7, v), 0.16 * bell(v, 0.25, 0.18)),
      })
    } else crown.push({ y, pts: ring((w * kw) / 2, (t * kt) / 2, n, front ? 1 : 0) })
  }
  // Col : la couronne rejoint la racine par une bande légèrement resserrée.
  const neck = { y: -0.6, pts: ring((w * 0.7) / 2, (t * 0.9) / 2, n, front ? 1 : 0) }
  const top = crown[crown.length - 1]
  const [kw1, kt1] = profile(1)
  const a1 = (w * kw1) / 2
  const b1 = (t * kt1) / 2

  const cap = (pos, idx, last) => {
    if (type === 'premolar' || type === 'molar') {
      // Table masticatoire : anneaux concentriques jusqu'au centre, avec le relief des cuspides.
      const RINGS = 10
      const first = pos.length / 3
      for (let q = 1; q <= RINGS; q++) {
        const f = 1 - q / RINGS
        for (const [x, z] of top.pts) pos.push(x * f, top.y + occlusal(type, (x * f) / a1, (z * f) / b1, h), z * f)
      }
      for (let q = 0; q < RINGS; q++) {
        const base = q === 0 ? last : first + (q - 1) * RING
        const nxt = first + q * RING
        for (let k = 0; k < RING; k++) {
          const a0 = base + k
          const b0 = base + ((k + 1) % RING)
          idx.push(a0, b0, nxt + k, b0, nxt + ((k + 1) % RING), nxt + k)
        }
      }
    } else {
      // Bord incisif ou pointe de canine : on referme sur l'axe, au niveau du bord.
      const c = pos.length / 3
      pos.push(top.dx || 0, top.y + (type === 'canine' ? 0.12 : 0), top.dz || 0)
      for (let k = 0; k < RING; k++) idx.push(last + k, last + ((k + 1) % RING), c)
    }
  }

  if (type === 'molar') {
    // Deux racines (mésiale et distale) qui partent du collet, côte à côte, puis s'écartent légèrement : elles forment
    // ensemble le tronc radiculaire, sans fond ni pointe visibles. La couronne se referme juste sous le collet.
    parts.push(loft([neck, ...crown], cap, [0, -1.4, 0]))
    for (const s of [-1, 1]) {
      parts.push(
        loft(rootSections(w * 0.46, t * 0.84, -0.3, len, s * w * 0.19, s * w * 0.08, 2.6), null, [
          s * w * 0.27,
          -0.3 - len,
          0,
        ]),
      )
    }
  } else {
    parts.push(loft([...rootSections(w * 0.7, t * 0.9, -0.6, len, 0, 0, n), neck, ...crown], cap, [0, -0.6 - len, 0]))
  }

  // Ligne du collet, festonnée : elle remonte sur les faces proximales des dents de devant.
  const cej = neck.pts.map(([x, z]) => {
    const prox = Math.abs(x) / ((w * 0.7) / 2)
    return new THREE.Vector3(x * 1.02, 0.2 + (front ? 1.6 : 0.6) * prox ** 3, z * 1.02)
  })
  cej.push(cej[0].clone())
  lines.push(cej)
  // Sillons : central pour les prémolaires et molaires, en croix pour les molaires.
  if (type === 'premolar' || type === 'molar') {
    const groove = []
    for (let k = 0; k <= 24; k++) {
      const x = -a1 * 0.8 + (1.6 * a1 * k) / 24
      groove.push(new THREE.Vector3(x, top.y + occlusal(type, x / a1, 0, h) + 0.05, 0))
    }
    lines.push(groove)
    if (type === 'molar') {
      const g2 = []
      for (let k = 0; k <= 16; k++) {
        const z = -b1 * 0.75 + (1.5 * b1 * k) / 16
        g2.push(new THREE.Vector3(0, top.y + occlusal(type, 0, z / b1, h) + 0.05, z))
      }
      lines.push(g2)
    }
  }
  return { parts, lines }
}

// Matière « numérique », comme un scan 3D ou un modèle de CAO dentaire :
//   - la dent est pleine (un fond sombre, à peine teinté, qui cache ce qu'il y a derrière) ;
//   - ses contours s'allument (bords vus de profil) ;
//   - une fine grille l'épouse : des anneaux le long de son axe et des méridiens autour ;
//   - un trait de balayage la parcourt lentement de haut en bas, comme un scanner.
function digitalMaterial(color, { rim = 1, grid = 0.32, tint = 0.07 } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: {
      color: { value: new THREE.Color(color) },
      base: { value: new THREE.Color(0x0f0e0c) },
      rim: { value: rim },
      grid: { value: grid },
      tint: { value: tint },
      sweep: { value: 1000 },
      near: { value: 0 },
      far: { value: 1 },
    },
    vertexShader: `
      varying vec3 vN; varying vec3 vV; varying vec3 vP; varying float vW; varying float vD;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        vP = position;
        vW = (modelMatrix * vec4(position, 1.0)).y;
        vD = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 color; uniform vec3 base; uniform float rim; uniform float grid; uniform float tint; uniform float sweep;
      uniform float near; uniform float far;
      varying vec3 vN; varying vec3 vV; varying vec3 vP; varying float vW; varying float vD;
      // Ligne fine et nette à chaque entier de x, quelle que soit la distance (largeur en pixels constante).
      float lineAt(float x) {
        float d = abs(fract(x - 0.5) - 0.5);
        return 1.0 - smoothstep(0.0, fwidth(x) * 1.1, d);
      }
      void main() {
        float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
        float edge = smoothstep(0.55, 0.97, f);
        float rings = lineAt(vP.y / 0.9);
        float merid = lineAt(atan(vP.z, vP.x) / 6.2831853 * 28.0);
        // La grille s'efface sur les bords (déjà soulignés) et reste discrète de face.
        float g = max(rings, merid * 0.7) * grid * (1.0 - edge * 0.7);
        float band = exp(-pow((vW - sweep) / 1.1, 2.0));
        // Profondeur : les dents du fond s'atténuent, celles de devant restent vives.
        float depth = 1.0 - 0.6 * smoothstep(near, far, vD);
        // Couronne / racine : la couronne (au-dessus du collet) est pleine et vive ; la racine, en retrait, n'est
        // qu'esquissée, plus pâle et plus froide, et s'efface vers l'apex. On lit ainsi la dent et sa racine.
        float crown = smoothstep(-0.9, 0.5, vP.y);
        float rootK = mix(0.22, 0.6, smoothstep(-15.0, -0.5, vP.y));
        float k = mix(rootK, 1.0, crown);
        vec3 col = mix(color * vec3(0.8, 0.82, 0.86), color, crown);
        float lines = edge * rim + g * mix(0.6, 1.0, crown) + band * 0.45 + band * edge * 0.6;
        // Couronne pleine ; racine transparente (seuls ses traits restent), en couleurs prémultipliées.
        vec3 fill = mix(base, col, tint * depth * 1.6) * crown;
        vec3 glow = col * depth * k * lines;
        float a = max(crown, clamp(length(glow) * 1.3, 0.0, 1.0));
        gl_FragColor = vec4(fill + glow, a);
      }`,
    transparent: true,
    premultipliedAlpha: true,
  })
}

// Courbe d'arcade (en U, plus ouverte vers l'arrière), x(s) et z(s).
const arch = (W, D) => ({
  at: (u) => new THREE.Vector3(W * u, 0, D * (1 - Math.abs(u) ** 1.9)),
  tan: (u) => new THREE.Vector3(W, 0, -D * 1.9 * Math.abs(u) ** 0.9 * Math.sign(u || 1)).normalize(),
})

// Table abscisse curviligne → paramètre, pour poser les dents bord à bord le long de la courbe.
function arcTable(curve, umax) {
  const N = 600
  const us = []
  const ss = []
  let s = 0
  let prev = curve.at(0)
  for (let k = 0; k <= N; k++) {
    const u = (umax * k) / N
    const pt = curve.at(u)
    s += pt.distanceTo(prev)
    prev = pt
    us.push(u)
    ss.push(s)
  }
  return (sv) => {
    let i = ss.findIndex((v) => v >= sv)
    if (i < 1) i = 1
    const f = (sv - ss[i - 1]) / (ss[i] - ss[i - 1] || 1)
    return us[i - 1] + f * (us[i] - us[i - 1])
  }
}

// Une arcade (14 dents), construite « vers le haut » : on la retourne pour le maxillaire. Les bords libres et les
// pointes des cuspides sont posés sur le plan d'occlusion (y = 0).
function buildArch({ teeth, W, D, toothMat, goldMat, detailMat, goldDetailMat, goldIndex, tilt }) {
  const group = new THREE.Group()
  const curve = arch(W, D)
  const toU = arcTable(curve, 1.6)
  let s = 0
  const centers = teeth.map(([, w]) => {
    const c = s + w / 2
    s += w + 0.1
    return c
  })
  for (const side of [1, -1]) {
    teeth.forEach(([type, w, t, h, len], k) => {
      const u = toU(centers[k]) * side
      const pos = curve.at(u)
      const tan = curve.tan(u)
      const nrm = new THREE.Vector3(tan.z, 0, -tan.x)
      if (nrm.dot(pos.clone().sub(new THREE.Vector3(0, 0, D * 0.25))) < 0) nrm.negate()
      const up = new THREE.Vector3(0, 1, 0)
      const m = new THREE.Matrix4().makeBasis(up.clone().cross(nrm), up, nrm)
      const gold = side === goldIndex.side && k === goldIndex.k
      const tooth = new THREE.Group()
      const { parts, lines } = toothModel(type, w, t, h, len, -side)
      parts.forEach((g) => tooth.add(new THREE.Mesh(g, gold ? goldMat : toothMat)))
      lines.forEach((pts) => tooth.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), gold ? goldDetailMat : detailMat)))
      tooth.position.y = -h // bord libre sur le plan d'occlusion
      const holder = new THREE.Group()
      holder.add(tooth)
      holder.applyMatrix4(m)
      // Inclinaison vestibulaire des dents de devant, plus marquée au maxillaire.
      if (type === 'incisor') holder.rotateX(tilt)
      if (type === 'canine') holder.rotateX(tilt * 0.5)
      holder.position.copy(pos)
      group.add(holder)
    })
  }
  return group
}

export default function Denture3D({ className = '' }) {
  const host = useRef(null)

  useEffect(() => {
    const el = host.current
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const toothMat = digitalMaterial(0xe3cc9a)
    const goldMat = digitalMaterial(0xf2c66f, { rim: 1.5, grid: 0.5, tint: 0.2 })
    const detail = (c, o) => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o })
    const detailMat = detail(0xf6e3b6, 0.95)
    const goldDetailMat = detail(0xffe0a0, 0.9)

    // Mâchoire inférieure, puis maxillaire (même construction, retournée), en occlusion.
    const model = new THREE.Group()
    const lower = buildArch({ teeth: LOWER, W: 22, D: 29, toothMat, goldMat, detailMat, goldDetailMat, goldIndex: {}, tilt: 0.1 })
    const upper = buildArch({ teeth: UPPER, W: 24, D: 32, toothMat, goldMat, detailMat, goldDetailMat, goldIndex: { side: 1, k: 2 }, tilt: 0.2 })
    upper.rotation.z = Math.PI
    // Occlusion : les incisives du haut, plus inclinées, passent devant celles du bas ; un léger jour à l'arrière.
    upper.position.y = 0.35
    lower.position.set(0, 0, -1.2)
    // Mâchoire ouverte : la mandibule pivote autour d'une charnière placée en arrière des molaires (comme
    // l'articulation temporo-mandibulaire), l'avant descend et l'on voit les faces masticatoires.
    const HINGE = new THREE.Vector3(0, 9, -26)
    const OPEN = 0.24
    const jaw = new THREE.Group()
    jaw.position.copy(HINGE)
    lower.position.sub(HINGE)
    jaw.add(lower)
    jaw.rotation.x = OPEN
    model.add(upper, jaw)
    const pivot = new THREE.Group()
    pivot.add(model)
    scene.add(pivot)
    // Le modèle est recentré sur l'axe de rotation pour tourner sur lui-même.
    const c = new THREE.Box3().setFromObject(model).getCenter(new THREE.Vector3())
    model.position.sub(c)

    const camera = new THREE.PerspectiveCamera(28, 1, 1, 800)
    const sphere = new THREE.Box3().setFromObject(pivot).getBoundingSphere(new THREE.Sphere())
    const frame = () => {
      // Distance pour que la sphère englobante tienne dans le cadre, dans sa plus petite dimension.
      const fov = THREE.MathUtils.degToRad(camera.fov) / 2
      const fit = Math.min(Math.tan(fov), Math.tan(fov) * camera.aspect)
      const dist = (sphere.radius * 0.78) / fit
      const dir = new THREE.Vector3(0, 0.26, 1).normalize() // légèrement plongeante
      camera.position.copy(sphere.center).addScaledVector(dir, dist)
      camera.lookAt(sphere.center)
      for (const m of [toothMat, goldMat]) {
        m.uniforms.near.value = dist - sphere.radius * 0.5
        m.uniforms.far.value = dist + sphere.radius * 0.7
      }
    }

    // Rotation : glisser à la souris ou au doigt, avec inertie ; flèches du clavier ; léger balancement au repos.
    let rot = 0.32
    let vel = 0
    let drag = null
    let idle = 0
    const onDown = (e) => {
      drag = { x: e.clientX, last: e.clientX }
      el.setPointerCapture?.(e.pointerId)
    }
    const onMove = (e) => {
      if (!drag) return
      const dx = e.clientX - drag.last
      drag.last = e.clientX
      vel = dx * 0.008
      rot += vel
      idle = 0
    }
    const onUp = () => (drag = null)
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') (rot -= 0.25), (idle = 0)
      if (e.key === 'ArrowRight') (rot += 0.25), (idle = 0)
    }
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    el.addEventListener('keydown', onKey)

    const size = () => {
      const r = el.getBoundingClientRect()
      renderer.setSize(r.width, r.height, false)
      camera.aspect = r.width / r.height
      camera.updateProjectionMatrix()
      frame()
    }
    size()
    const ro = new ResizeObserver(size)
    ro.observe(el)

    let raf = 0
    let visible = false
    let last = performance.now()
    const tick = (now) => {
      raf = 0
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!drag) {
        rot += vel
        vel *= 0.92
        idle += dt
      }
      const sway = still ? 0 : Math.sin(now / 1000 * 0.45) * 0.22 * Math.min(1, idle / 2)
      pivot.rotation.y = rot + sway
      pivot.position.y = still ? 0 : Math.sin(now / 1000 * 0.9) * 1.2
      // La mâchoire respire à peine : elle s'entrouvre et se referme très doucement.
      jaw.rotation.x = OPEN + (still ? 0 : Math.sin(now / 1000 * 0.55) * 0.03)
      const sweep = still ? 1000 : 30 - ((now / 1000) * 9) % 64
      toothMat.uniforms.sweep.value = goldMat.uniforms.sweep.value = sweep
      renderer.render(scene, camera)
      if (visible && !still) raf = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible && !raf) raf = requestAnimationFrame(tick)
    })
    io.observe(el)
    tick(performance.now())

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      el.removeEventListener('keydown', onKey)
      scene.traverse((o) => o.geometry?.dispose())
      ;[toothMat, goldMat, detailMat, goldDetailMat].forEach((m) => m.dispose())
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return (
    <div
      ref={host}
      className={`denture ${className}`}
      role="img"
      tabIndex={0}
      aria-label="Dentition en 3D, à faire tourner à la souris, au doigt ou avec les flèches du clavier"
    >
      <span className="denture__shadow" aria-hidden />
    </div>
  )
}
