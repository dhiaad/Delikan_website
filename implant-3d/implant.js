// Implant dentaire en 3D, rendu « film publicitaire » : titane brossé et sablé, couronne céramique,
// éclairage de studio, profondeur de champ, halo, grain et vignettage.
// ?shot=hero | macro | assembled : plans fixes pour les captures ; sans paramètre, scène libre à la souris.
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'

const params = new URLSearchParams(location.search)
const SHOT = params.get('shot')
const VIDEO = params.has('video')
const FILM = params.has('film')

// ---------------------------------------------------------------------------------------------
// Rendu
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setPixelRatio(SHOT || VIDEO || FILM ? 2 : Math.min(2, window.devicePixelRatio || 1))
renderer.setSize(innerWidth, innerHeight)
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 0.95
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
document.body.appendChild(renderer.domElement)

const scene = new THREE.Scene()
scene.background = new THREE.Color(0x050607)
const pmrem = new THREE.PMREMGenerator(renderer)
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
scene.environmentIntensity = 0.55

const camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.1, 400)

// ---------------------------------------------------------------------------------------------
// Textures procédurales (aucune image externe)
function noiseTexture(size, scale, contrast, seed = 1) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  const img = g.createImageData(size, size)
  let s = seed
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < size * size; i++) {
    const v = 128 + (rnd() - 0.5) * 255 * contrast
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v
    img.data[i * 4 + 3] = 255
  }
  g.putImageData(img, 0, 0)
  if (scale > 1) {
    g.filter = `blur(${scale}px)`
    g.drawImage(c, 0, 0)
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}
// Brossage circulaire (stries fines horizontales, étirées autour de l'axe).
function brushedTexture(size) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  g.fillStyle = '#808080'
  g.fillRect(0, 0, size, size)
  for (let y = 0; y < size; y++) {
    const v = 128 + (Math.random() - 0.5) * 70
    g.fillStyle = `rgb(${v},${v},${v})`
    g.fillRect(0, y, size, 1)
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

const sandRough = noiseTexture(512, 0, 0.9, 7) // surface sablée-mordancée de l'implant (micro-rugosité)
sandRough.repeat.set(6, 10)
const brushed = brushedTexture(512)
brushed.repeat.set(1, 6)

// ---------------------------------------------------------------------------------------------
// Matériaux
const titaniumSand = new THREE.MeshPhysicalMaterial({
  color: 0x8c9198,
  metalness: 1,
  roughness: 0.5,
  envMapIntensity: 0.8,
  bumpMap: sandRough,
  bumpScale: 0.12,
  clearcoat: 0.05,
})
const titaniumPolish = new THREE.MeshPhysicalMaterial({
  color: 0xb3b9bf,
  metalness: 1,
  roughness: 0.2,
  envMapIntensity: 0.6,
  roughnessMap: brushed,
  anisotropy: 0.6,
  clearcoat: 0.3,
  clearcoatRoughness: 0.2,
})
const titaniumGold = new THREE.MeshPhysicalMaterial({
  // Pilier anodisé doré, comme sur de nombreux systèmes du marché.
  color: 0xc9a467,
  metalness: 1,
  roughness: 0.26,
  envMapIntensity: 0.7,
  roughnessMap: brushed,
  anisotropy: 0.5,
  clearcoat: 0.4,
  clearcoatRoughness: 0.15,
})
const enamel = noiseTexture(512, 1, 0.6, 3) // micro-relief de l'émail (stries, perikymaties)
enamel.repeat.set(3, 3)
const ceramic = new THREE.MeshPhysicalMaterial({
  vertexColors: true,
  roughness: 0.3,
  metalness: 0,
  bumpMap: enamel,
  bumpScale: 0.05,
  clearcoat: 0.9,
  clearcoatRoughness: 0.14,
  transmission: 0.06,
  thickness: 4,
  ior: 1.62,
  specularIntensity: 0.6,
  sheen: 0.25,
  sheenColor: new THREE.Color(0xfff6e8),
  sheenRoughness: 0.5,
  attenuationColor: new THREE.Color(0xe7cfa6),
  attenuationDistance: 5,
})

// ---------------------------------------------------------------------------------------------
// Géométries (unités : millimètres)
const SEG = 160

// Filet hélicoïdal construit point par point : un profil trapézoïdal (base contre le noyau, sommet vers
// l'extérieur) tourne autour de l'axe en montant d'un pas par tour, en suivant le cône du corps.
function thread({ y0, y1, pitch, radius, height, base, fade = 0, steps = 72 }) {
  const turns = (y1 - y0) / pitch
  const N = Math.ceil(turns * steps)
  // Profil (décalage radial, décalage axial), fermé : flanc bas, sommet, flanc haut, retour au noyau.
  const prof = [
    [0, -base / 2],
    [height, -base * 0.1],
    [height, base * 0.1],
    [0, base / 2],
  ]
  const P = prof.length
  const verts = []
  const uvs = []
  for (let i = 0; i <= N; i++) {
    const t = i / N
    const a = t * turns * Math.PI * 2
    const yc = y0 + (y1 - y0) * t
    const k = fade > 0 ? THREE.MathUtils.clamp((yc - y0) / fade, 0, 1) : 1
    const r = radius(yc)
    for (const [dr, dy] of prof) {
      const rr = r + dr * (0.2 + 0.8 * k)
      verts.push(Math.cos(a) * rr, yc + dy, Math.sin(a) * rr)
      uvs.push(t * turns, (yc + dy) / 12)
    }
  }
  const idx = []
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < P - 1; j++) {
      const a = i * P + j
      const b = (i + 1) * P + j
      idx.push(a, a + 1, b, b, a + 1, b + 1) // faces tournées vers l'extérieur
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

function lathe(points, segs = SEG) {
  const g = new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), segs)
  g.computeVertexNormals()
  return g
}

// Corps de l'implant : 4,1 mm de diamètre, 11,5 mm de long, conique, apex arrondi.
const BODY_LEN = 11.5
const coreR = (y) => 1.38 + (1.7 - 1.38) * THREE.MathUtils.clamp((y - 0.6) / 9.4, 0, 1)
function implantBody() {
  const group = new THREE.Group()
  const core = lathe([
    [0, 0],
    [0.55, 0.06],
    [0.95, 0.28],
    [1.22, 0.65],
    [coreR(1.2), 1.2],
    [coreR(10.0), 10.0],
    [1.95, 10.25],
  ])
  group.add(new THREE.Mesh(core, titaniumSand))
  // Col poli, plateforme et puits de connexion interne.
  const collar = lathe([
    [1.95, 10.25],
    [2.05, 10.45],
    [2.05, 11.3],
    [1.98, BODY_LEN],
    [1.12, BODY_LEN],
    [1.02, 11.35],
    [0.9, 9.6],
    [0, 9.6],
  ])
  group.add(new THREE.Mesh(collar, titaniumPolish))
  // Filet principal à double entrée (pas 0,8 mm) : deux hélices décalées d'un demi-pas.
  for (const off of [0, 0.4]) {
    const g = thread({ y0: 0.7 + off, y1: 9.9, pitch: 0.8, radius: (y) => coreR(y) - 0.02, height: 0.42, base: 0.62, fade: 1.6 })
    group.add(new THREE.Mesh(g, titaniumSand))
  }
  // Micro-spires sous le col.
  const micro = thread({ y0: 9.9, y1: 10.3, pitch: 0.2, radius: () => 1.92, height: 0.08, base: 0.16 })
  group.add(new THREE.Mesh(micro, titaniumPolish))
  return group
}

// Pilier : connexion conique + hexagone sous la plateforme, épaulement, cône de rétention.
function abutment() {
  const group = new THREE.Group()
  const body = lathe([
    [0, -2.6],
    [0.85, -2.6],
    [1.0, -0.9],
    [1.12, 0],
    [2.0, 0.25],
    [2.22, 1.3],
    [2.12, 1.6],
    [1.62, 1.85],
    [1.48, 5.6],
    [1.32, 6.0],
    [0.82, 6.0],
    [0.78, 5.4],
    [0, 5.4],
  ])
  group.add(new THREE.Mesh(body, titaniumGold))
  const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.9, 6), titaniumGold)
  hex.position.y = -0.55
  group.add(hex)
  // Méplat anti-rotation sur le cône.
  const flat = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.4, 1.6), titaniumGold)
  flat.position.set(1.52, 3.7, 0)
  group.add(flat)
  return group
}

// Vis de pilier : tête à empreinte hexagonale, tige, filetage fin.
function screw() {
  const group = new THREE.Group()
  const head = lathe([
    [0, 0.55],
    [0.42, 0.55],
    [0.42, 1.1],
    [0.88, 1.1],
    [0.95, 0.95],
    [0.95, 0.2],
    [0.6, 0],
    [0.52, -0.2],
    [0.52, -6.2],
    [0.3, -6.5],
    [0, -6.5],
  ])
  group.add(new THREE.Mesh(head, titaniumPolish))
  const t = thread({ y0: -6.2, y1: -3.2, pitch: 0.35, radius: () => 0.5, height: 0.14, base: 0.26 })
  group.add(new THREE.Mesh(t, titaniumPolish))
  return group
}

// Couronne de première molaire, sculptée comme une vraie dent (mm, collet en y = 0) :
// - paroi : section carrée arrondie qui s'évase du collet (6,8 mm) jusqu'à la ligne de plus grand contour,
//   sillon vestibulaire, léger bombé des lobes ;
// - face occlusale : quatre cuspides (mésio/disto-vestibulaires et linguales), crêtes marginales,
//   fosse centrale, sillons principaux en croix ;
// - teinte : collet plus chaud, corps ivoire, pointes des cuspides plus claires et légèrement translucides,
//   sillons très légèrement teintés ; micro-relief d'émail.
const MD = 10.2 // mésio-distal (x)
const BL = 10.6 // vestibulo-lingual (z)
const RIM = 5.4 // hauteur de la crête marginale
const CUSPS = [
  // x, z, hauteur au-dessus de la crête, étalement
  [-2.45, 2.45, 1.75, 2.1], // mésio-vestibulaire
  [2.5, 2.35, 1.55, 2.0], // disto-vestibulaire
  [-2.35, -2.5, 1.85, 2.3], // mésio-lingual (la plus haute)
  [2.45, -2.45, 1.3, 1.9], // disto-lingual
]
function occlusalHeight(x, z) {
  let h = 0
  for (const [cx, cz, a, sp] of CUSPS) h += a * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (sp * sp))
  h -= 1.05 * Math.exp(-(x * x + z * z) / 2.2) // fosse centrale
  h -= 0.55 * Math.exp(-(x * x) / 0.18) * Math.exp(-(z * z) / 22) // sillon vestibulo-lingual
  h -= 0.5 * Math.exp(-(z * z) / 0.18) * Math.exp(-(x * x) / 26) // sillon mésio-distal
  // Crêtes marginales : le pourtour reste plus haut que l'intérieur.
  const e = Math.max(Math.abs(x) / (MD / 2), Math.abs(z) / (BL / 2))
  h += 0.55 * Math.exp(-((1 - e) ** 2) / 0.02)
  return h
}
function section(th) {
  const n = 3.4
  const c = Math.cos(th)
  const s2 = Math.sin(th)
  const R = 1 / Math.pow(Math.abs(c) ** n + Math.abs(s2) ** n, 1 / n)
  return [R * c * (MD / 2), R * s2 * (BL / 2)]
}
function crown() {
  const A = 220 // pas autour
  const V = 70 // pas sur la paroi
  const C = 60 // pas sur la face occlusale (anneaux)
  const pos = []
  const col = []
  const uv = []
  const idx = []
  const warm = new THREE.Color(0xd9c29d)
  const body = new THREE.Color(0xece2cf)
  const tip = new THREE.Color(0xf7f5f0)
  const stain = new THREE.Color(0xc9b08a)
  const tmp = new THREE.Color()
  // Profil de la paroi : collet resserré, plus grand contour au tiers moyen, léger retrait au bord.
  const prof = (v) => {
    if (v < 0.55) return 0.68 + 0.32 * Math.sin((v / 0.55) * Math.PI * 0.5) ** 0.8
    return 1 - 0.11 * ((v - 0.55) / 0.45) ** 2.2
  }
  // Paroi.
  for (let j = 0; j <= V; j++) {
    const v = j / V
    for (let i = 0; i <= A; i++) {
      const th = (i / A) * Math.PI * 2
      let [x, z] = section(th)
      let k = prof(v)
      // Sillon vestibulaire (z > 0) sur les deux tiers supérieurs, et bombé des lobes.
      const buccal = Math.exp(-((th - Math.PI / 2) ** 2) / 0.012) * Math.min(1, Math.max(0, (v - 0.3) / 0.4))
      k *= 1 - 0.035 * buccal
      k *= 1 + 0.018 * Math.cos(4 * th) * v
      x *= k
      z *= k
      const top = RIM + occlusalHeight(x, z)
      // Raccord arrondi entre la paroi et la face occlusale (crête marginale douce, pas d'arête vive).
      const blend = THREE.MathUtils.smoothstep(v, 0.62, 1)
      const y = v * RIM + blend * blend * (top - RIM)
      pos.push(x, y, z)
      uv.push(i / A, y / 8)
      tmp.copy(warm).lerp(body, Math.min(1, v / 0.45))
      col.push(tmp.r, tmp.g, tmp.b)
    }
  }
  // Face occlusale : anneaux concentriques du bord vers le centre.
  const base = (V + 1) * (A + 1)
  for (let r = 1; r <= C; r++) {
    const rho = 1 - r / C
    for (let i = 0; i <= A; i++) {
      const th = (i / A) * Math.PI * 2
      let [x, z] = section(th)
      const k = prof(1) * (1 - 0.035 * Math.exp(-((th - Math.PI / 2) ** 2) / 0.012)) * (1 + 0.018 * Math.cos(4 * th))
      x *= k * rho
      z *= k * rho
      const h = occlusalHeight(x, z)
      pos.push(x, RIM + h, z)
      uv.push(0.5 + x / 12, 0.5 + z / 12)
      // Pointes de cuspides plus claires, fonds de sillons légèrement teintés.
      const lift = THREE.MathUtils.clamp((h - 0.4) / 1.4, 0, 1)
      const groove = THREE.MathUtils.clamp((0.1 - h) / 0.8, 0, 1)
      tmp.copy(body).lerp(tip, lift).lerp(stain, groove * 0.55)
      col.push(tmp.r, tmp.g, tmp.b)
    }
  }
  const rowLen = A + 1
  const rows = V + 1 + C
  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < A; i++) {
      const a = j * rowLen + i
      const b = (j + 1) * rowLen + i
      idx.push(a, b, a + 1, b, b + 1, a + 1) // faces vers l'extérieur
    }
  }
  // Fond fermé au niveau du collet.
  const center = pos.length / 3
  pos.push(0, 0.2, 0)
  uv.push(0.5, 0)
  col.push(warm.r, warm.g, warm.b)
  for (let i = 0; i < A; i++) idx.push(center, i, i + 1)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  void base
  return new THREE.Mesh(g, ceramic)
}

// ---------------------------------------------------------------------------------------------
// Assemblage
const parts = {
  crown: crown(),
  screw: screw(),
  abutment: abutment(),
  body: implantBody(),
}
const model = new THREE.Group()
Object.values(parts).forEach((p) => {
  p.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true
      o.receiveShadow = true
    }
  })
  model.add(p)
})
scene.add(model)

// Positions : assemblé (0) ↔ éclaté (1).
const LAYOUT = {
  assembled: { body: 0, abutment: BODY_LEN, screw: BODY_LEN + 6.6, crown: BODY_LEN + 1.75 },
  exploded: { body: 0, abutment: BODY_LEN + 5.5, screw: BODY_LEN + 19.5, crown: BODY_LEN + 23.5 },
}
function layout(t) {
  for (const k of Object.keys(parts)) {
    parts[k].position.y = THREE.MathUtils.lerp(LAYOUT.assembled[k], LAYOUT.exploded[k], t)
  }
}

// ---------------------------------------------------------------------------------------------
// Éclairage de studio : clé chaude, contre-jours froid et doré, ombre douce.
const key = new THREE.DirectionalLight(0xfff1dc, 1.9)
key.position.set(-14, 26, 18)
key.castShadow = true
key.shadow.mapSize.set(2048, 2048)
key.shadow.camera.left = key.shadow.camera.bottom = -30
key.shadow.camera.right = key.shadow.camera.top = 30
key.shadow.bias = -0.0004
scene.add(key)
const rimCool = new THREE.SpotLight(0x7fd8ff, 420, 120, 0.5, 0.6, 1.6)
rimCool.position.set(22, 18, -20)
scene.add(rimCool, rimCool.target)
const rimGold = new THREE.SpotLight(0xffc77a, 340, 120, 0.5, 0.6, 1.6)
rimGold.position.set(-24, 8, -16)
scene.add(rimGold, rimGold.target)
const fill = new THREE.HemisphereLight(0x9fb4c8, 0x0a0806, 0.25)
scene.add(fill)

// Poussière en suspension, très légère, prise dans la lumière.
const dust = new THREE.BufferGeometry()
const N = 900
const dp = new Float32Array(N * 3)
for (let i = 0; i < N; i++) {
  dp[i * 3] = (Math.random() - 0.5) * 70
  dp[i * 3 + 1] = Math.random() * 60 - 10
  dp[i * 3 + 2] = (Math.random() - 0.5) * 70
}
dust.setAttribute('position', new THREE.BufferAttribute(dp, 3))
const dustMat = new THREE.PointsMaterial({ color: 0xd8c9a8, size: 0.09, transparent: true, opacity: 0.45, depthWrite: false })
scene.add(new THREE.Points(dust, dustMat))

// Reflet au sol très discret (plan sombre qui reçoit l'ombre).
const floor = new THREE.Mesh(new THREE.CircleGeometry(40, 96), new THREE.ShadowMaterial({ opacity: 0.35 }))
floor.rotation.x = -Math.PI / 2
floor.position.y = -3
floor.receiveShadow = true
scene.add(floor)

// ---------------------------------------------------------------------------------------------
// Post-traitement « cinéma »
const composer = new EffectComposer(renderer)
composer.addPass(new RenderPass(scene, camera))
const bokeh = new BokehPass(scene, camera, { focus: 60, aperture: 0.0012, maxblur: 0.008 })
composer.addPass(bokeh)
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.22, 0.5, 0.9)
composer.addPass(bloom)
const FilmShader = {
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, grain: { value: 0.018 }, vignette: { value: 0.5 }, ca: { value: 0.0006 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float time, grain, vignette, ca; varying vec2 vUv;
    float rand(vec2 co){ return fract(sin(dot(co, vec2(12.9898,78.233)) + time) * 43758.5453); }
    void main(){
      vec2 d = vUv - 0.5;
      // Aberration chromatique légère vers les bords, comme un objectif réel.
      float r = texture2D(tDiffuse, vUv + d * ca).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - d * ca).b;
      vec3 c = vec3(r, g, b);
      c *= 1.0 - vignette * smoothstep(0.25, 0.85, length(d * vec2(1.1, 1.0)));
      c += (rand(vUv * 1000.0) - 0.5) * grain;
      gl_FragColor = vec4(c, 1.0);
    }`,
}
const film = new ShaderPass(FilmShader)
composer.addPass(film)
composer.addPass(new OutputPass())

// ---------------------------------------------------------------------------------------------
// Plans
const controls = new OrbitControls(camera, renderer.domElement)
controls.enableDamping = true
controls.minDistance = 20
controls.maxDistance = 140

function shot(name) {
  if (name === 'macro') {
    layout(1)
    model.rotation.y = 0.5
    camera.fov = 26
    camera.position.set(9, 7.5, 15)
    controls.target.set(0, 6, 0)
    bokeh.uniforms.aperture.value = 0.0007
    bokeh.uniforms.maxblur.value = 0.003
  } else if (name === 'assembled') {
    layout(0)
    model.rotation.y = -0.6
    camera.fov = 28
    camera.position.set(-22, 18, 44)
    controls.target.set(0, 11, 0)
    bokeh.uniforms.aperture.value = 0
  } else {
    layout(1)
    model.rotation.y = 0.35
    camera.fov = 27
    camera.position.set(36, 30, 104)
    controls.target.set(0, 20.5, 0)
    bokeh.uniforms.aperture.value = 0
  }
  camera.updateProjectionMatrix()
  controls.update()
  bokeh.uniforms.focus.value = camera.position.distanceTo(controls.target)
}
shot(SHOT || 'hero')

// ---------------------------------------------------------------------------------------------
// Mode vidéo (?video) : chaque image est calculée à la demande pour un instant t ∈ [0, 1], sans horloge,
// pour un rendu image par image parfaitement régulier. L'implant arrive assemblé, tourne,
// puis ses pièces se séparent légèrement pour révéler sa composition.
if (VIDEO) {
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2)
  const out = (x) => 1 - (1 - x) ** 3
  window.renderFrame = (t) => {
    const e = t < 0.55 ? 0 : ease((t - 0.55) / 0.45) * 0.42
    layout(e)
    model.rotation.y = -1.25 + 1.55 * out(t)
    const dist = THREE.MathUtils.lerp(128, 86, out(t))
    const ty = 10.4 + e * 9
    camera.fov = 28
    camera.position.set(Math.sin(0.32) * dist, ty + dist * 0.16, Math.cos(0.32) * dist)
    controls.target.set(0, ty, 0)
    camera.updateProjectionMatrix()
    camera.lookAt(controls.target)
    bokeh.uniforms.aperture.value = 0
    film.uniforms.time.value = 1 + t * 9
    composer.render()
  }
  window.__ready = true
}

// Mode film (?film) : suite de la vidéo de la page Implantologie. L'implant apparaît de face, cadré comme le
// dernier plan de la vidéo générée (sommet du pilier à 315 px, apex à 1640 px sur 1920, méplat face caméra),
// puis la caméra recule et s'élève pendant que la couronne descend se poser sur le pilier.
if (FILM) {
  const clamp01 = (x) => THREE.MathUtils.clamp(x, 0, 1)
  const smooth = (x) => THREE.MathUtils.smoothstep(clamp01(x), 0, 1)
  const out = (x) => 1 - (1 - clamp01(x)) ** 3
  const DUR = Number(params.get('dur') || 5.5)
  const TOP = BODY_LEN + 6.0 // sommet du pilier
  const FOV = 16
  const k = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2))
  // Cadre de départ : le corps de l'implant recouvre celui de la vidéo (plateforme à 870 px, apex à 1645 px).
  const vis0 = 1920 / ((1645 - 870) / BODY_LEN)
  const ty0 = BODY_LEN - ((960 - 870) / 1920) * vis0
  void TOP
  parts.screw.visible = false
  // Studio photo produit : fond noir et grandes bandes lumineuses qui se reflètent dans le métal poli,
  // comme dans le plan final de la vidéo.
  const studio = new THREE.Scene()
  const panel = (w, h, color, power, pos) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
    )
    m.position.set(...pos)
    m.lookAt(0, pos[1], 0)
    studio.add(m)
  }
  panel(1.4, 16, 0xffffff, 7, [-7, 2, 3.5]) // bande principale à gauche
  panel(0.9, 16, 0xfff6ea, 4.5, [7.5, 2, 1]) // bande secondaire à droite
  panel(2.2, 12, 0xffc98a, 2.2, [1.5, 1, -8]) // contre-jour doré
  panel(12, 3, 0xffffff, 0.35, [0, -2, 9]) // débouchage très léger de face
  panel(5, 9, 0xfff1dc, 0.9, [-6, 4, 7]) // boîte à lumière douce, avant gauche : donne sa couleur à l'or
  const top = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).multiplyScalar(2.4), side: THREE.DoubleSide }))
  top.position.set(0, 10, 0)
  top.rotation.x = Math.PI / 2
  studio.add(top)
  scene.environment = pmrem.fromScene(studio, 0.02).texture
  scene.environmentIntensity = 1
  key.intensity = 0.7
  rimCool.color.set(0xdbe3e8)
  rimCool.intensity = 220
  titaniumSand.color.set(0xa3a8ae)
  titaniumSand.roughness = 0.32
  titaniumSand.envMapIntensity = 1
  titaniumPolish.envMapIntensity = 1
  titaniumGold.envMapIntensity = 1.1
  titaniumGold.roughness = 0.22
  bloom.threshold = 0.95
  // Rotation : départ arrêté (le temps du raccord avec la vidéo), accélération douce, puis vitesse constante
  // d'un tour en SPIN secondes. ?loop rend ce tour complet à partir de la pose finale : il se répète sans couture
  // et prend le relais du film, l'implant continue de tourner doucement.
  const SPIN = Number(params.get('spin') || 16)
  const w = (Math.PI * 2) / SPIN
  const ramp = (x) => (x < 0.9 ? 0 : x < 3.4 ? (x - 0.9) ** 2 / (2 * 2.5) : 2.5 / 2 + (x - 3.4))
  const LOOP = params.has('loop')
  window.renderFrame = (t) => {
    const s = LOOP ? DUR : t * DUR
    const move = smooth((s - 0.9) / 4.3)
    const drop = out((s - 1.25) / 2.15)
    layout(0)
    parts.crown.position.y = THREE.MathUtils.lerp(BODY_LEN + 34, LAYOUT.assembled.crown, drop)
    parts.crown.rotation.y = 0.8 * (1 - drop)
    model.rotation.y = -Math.PI / 2 + w * ramp(s) + (LOOP ? Math.PI * 2 * t : 0)
    const vis = THREE.MathUtils.lerp(vis0, 37, move)
    const ty = THREE.MathUtils.lerp(ty0, 10.4, move)
    const phi = THREE.MathUtils.lerp(0.05, 0.27, move)
    const dist = vis / k
    camera.fov = FOV
    camera.position.set(0, ty + Math.sin(phi) * dist, Math.cos(phi) * dist)
    camera.updateProjectionMatrix()
    camera.lookAt(0, ty, 0)
    // Contact de la couronne : un éclat doré bref et doux.
    const glint = Math.exp(-(((s - 3.25) / 0.32) ** 2))
    bloom.strength = 0.18 + 0.16 * glint
    rimGold.intensity = 340 + 140 * glint
    dustMat.opacity = 0.45
    bokeh.uniforms.aperture.value = 0
    film.uniforms.time.value = 1 + (LOOP ? t * SPIN : s) * 3
    composer.render()
  }
  window.__ready = true
}

let frames = 0
function loop(t) {
  if (VIDEO || FILM) return
  film.uniforms.time.value = SHOT ? 1 : t * 0.001
  if (!SHOT) model.rotation.y += 0.0025
  controls.update()
  composer.render()
  if (++frames === 40) window.__ready = true
  requestAnimationFrame(loop)
}
requestAnimationFrame(loop)

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(innerWidth, innerHeight)
  composer.setSize(innerWidth, innerHeight)
})
