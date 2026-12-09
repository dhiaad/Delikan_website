import { useEffect, useRef } from 'react'
import * as THREE from 'three'

// Implant dentaire en 3D (page Implantologie), repris du modèle « studio » du projet implant-3d : corps en titane
// sablé à double filet, pilier doré anodisé, couronne de molaire en céramique. Les trois pièces flottent séparées,
// l'une au-dessus de l'autre, et tournent doucement ; on les fait pivoter à la souris, au doigt ou au clavier.
// `active` (0, 1, 2 : implant, pilier, couronne) met une pièce en avant quand on survole sa description.

// --- Textures procédurales (aucune image externe) ---------------------------------------------------------------
function noiseTexture(size, blur, contrast, seed) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  const img = g.createImageData(size, size)
  let s = seed
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < size * size; i++) {
    const v = 128 + (rnd() - 0.5) * 255 * contrast
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v
    img.data[i * 4 + 3] = 255
  }
  g.putImageData(img, 0, 0)
  if (blur) {
    g.filter = `blur(${blur}px)`
    g.drawImage(c, 0, 0)
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}
// Brossage circulaire : stries fines, étirées autour de l'axe.
function brushedTexture(size) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  for (let y = 0; y < size; y++) {
    const v = Math.round(128 + (Math.random() - 0.5) * 70)
    g.fillStyle = `rgb(${v},${v},${v})`
    g.fillRect(0, y, size, 1)
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

function materials() {
  const sand = noiseTexture(512, 0, 0.9, 7) // surface sablée-mordancée de l'implant
  sand.repeat.set(6, 10)
  const brushed = brushedTexture(512)
  brushed.repeat.set(1, 6)
  const enamel = noiseTexture(512, 1, 0.6, 3) // micro-relief de l'émail
  enamel.repeat.set(3, 3)
  return {
    textures: [sand, brushed, enamel],
    sand: new THREE.MeshPhysicalMaterial({ color: 0xa3a8ae, metalness: 1, roughness: 0.32, bumpMap: sand, bumpScale: 0.12, clearcoat: 0.05 }),
    polish: new THREE.MeshPhysicalMaterial({
      color: 0xb3b9bf,
      metalness: 1,
      roughness: 0.2,
      roughnessMap: brushed,
      anisotropy: 0.6,
      clearcoat: 0.3,
      clearcoatRoughness: 0.2,
    }),
    gold: new THREE.MeshPhysicalMaterial({
      color: 0xd4b071,
      metalness: 1,
      roughness: 0.24,
      envMapIntensity: 1.5,
      roughnessMap: brushed,
      anisotropy: 0.5,
      clearcoat: 0.4,
      clearcoatRoughness: 0.15,
    }),
    ceramic: new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.3,
      bumpMap: enamel,
      bumpScale: 0.05,
      clearcoat: 0.9,
      clearcoatRoughness: 0.14,
      specularIntensity: 0.6,
      sheen: 0.25,
      sheenColor: new THREE.Color(0xfff6e8),
      sheenRoughness: 0.5,
    }),
  }
}

// --- Géométries (millimètres) -------------------------------------------------------------------------------------
const SEG = 120
const BODY_LEN = 11.5
const coreR = (y) => 1.38 + (1.7 - 1.38) * THREE.MathUtils.clamp((y - 0.6) / 9.4, 0, 1)

const lathe = (points) => {
  const g = new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), SEG)
  g.computeVertexNormals()
  return g
}

// Filet hélicoïdal : un profil trapézoïdal tourne autour de l'axe en montant d'un pas par tour.
function thread({ y0, y1, pitch, radius, height, base, fade = 0, steps = 64 }) {
  const turns = (y1 - y0) / pitch
  const N = Math.ceil(turns * steps)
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
      idx.push(a, a + 1, b, b, a + 1, b + 1)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

// Corps : 4,1 mm de diamètre, 11,5 mm de long, conique, apex arrondi, col poli et micro-spires.
function implantBody(m) {
  const group = new THREE.Group()
  group.add(new THREE.Mesh(lathe([[0, 0], [0.55, 0.06], [0.95, 0.28], [1.22, 0.65], [coreR(1.2), 1.2], [coreR(10), 10], [1.95, 10.25]]), m.sand))
  group.add(
    new THREE.Mesh(
      lathe([[1.95, 10.25], [2.05, 10.45], [2.05, 11.3], [1.98, BODY_LEN], [1.12, BODY_LEN], [1.02, 11.35], [0.9, 9.6], [0, 9.6]]),
      m.polish,
    ),
  )
  for (const off of [0, 0.4]) {
    group.add(new THREE.Mesh(thread({ y0: 0.7 + off, y1: 9.9, pitch: 0.8, radius: (y) => coreR(y) - 0.02, height: 0.42, base: 0.62, fade: 1.6 }), m.sand))
  }
  group.add(new THREE.Mesh(thread({ y0: 9.9, y1: 10.3, pitch: 0.2, radius: () => 1.92, height: 0.08, base: 0.16 }), m.polish))
  return group
}

// Pilier : connexion conique et hexagone, épaulement, cône de rétention avec méplat anti-rotation.
function abutment(m) {
  const group = new THREE.Group()
  group.add(
    new THREE.Mesh(
      lathe([[0, -2.6], [0.85, -2.6], [1, -0.9], [1.12, 0], [2, 0.25], [2.22, 1.3], [2.12, 1.6], [1.62, 1.85], [1.48, 5.6], [1.32, 6], [0.82, 6], [0.78, 5.4], [0, 5.4]]),
      m.gold,
    ),
  )
  const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.9, 6), m.gold)
  hex.position.y = -0.55
  const flat = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.4, 1.6), m.gold)
  flat.position.set(1.52, 3.7, 0)
  group.add(hex, flat)
  return group
}

// Couronne de première molaire : paroi en section carrée arrondie, quatre cuspides, crêtes marginales, sillons ;
// collet plus chaud, pointes des cuspides plus claires.
const MD = 10.2
const BL = 10.6
const RIM = 5.4
const CUSPS = [
  [-2.45, 2.45, 1.75, 2.1],
  [2.5, 2.35, 1.55, 2],
  [-2.35, -2.5, 1.85, 2.3],
  [2.45, -2.45, 1.3, 1.9],
]
function occlusalHeight(x, z) {
  let h = 0
  for (const [cx, cz, a, sp] of CUSPS) h += a * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (sp * sp))
  h -= 1.05 * Math.exp(-(x * x + z * z) / 2.2)
  h -= 0.55 * Math.exp(-(x * x) / 0.18) * Math.exp(-(z * z) / 22)
  h -= 0.5 * Math.exp(-(z * z) / 0.18) * Math.exp(-(x * x) / 26)
  const e = Math.max(Math.abs(x) / (MD / 2), Math.abs(z) / (BL / 2))
  h += 0.55 * Math.exp(-((1 - e) ** 2) / 0.02)
  return h
}
function section(th) {
  const n = 3.4
  const c = Math.cos(th)
  const s = Math.sin(th)
  const R = 1 / Math.pow(Math.abs(c) ** n + Math.abs(s) ** n, 1 / n)
  return [R * c * (MD / 2), R * s * (BL / 2)]
}
function crown(m) {
  const A = 160
  const V = 50
  const C = 44
  const pos = []
  const col = []
  const uv = []
  const idx = []
  const warm = new THREE.Color(0xd9c29d)
  const body = new THREE.Color(0xece2cf)
  const tip = new THREE.Color(0xf7f5f0)
  const stain = new THREE.Color(0xc9b08a)
  const tmp = new THREE.Color()
  const prof = (v) => (v < 0.55 ? 0.68 + 0.32 * Math.sin((v / 0.55) * Math.PI * 0.5) ** 0.8 : 1 - 0.11 * ((v - 0.55) / 0.45) ** 2.2)
  const shape = (th, v) => (1 - 0.035 * Math.exp(-((th - Math.PI / 2) ** 2) / 0.012) * Math.min(1, Math.max(0, (v - 0.3) / 0.4))) * (1 + 0.018 * Math.cos(4 * th) * v)
  for (let j = 0; j <= V; j++) {
    const v = j / V
    for (let i = 0; i <= A; i++) {
      const th = (i / A) * Math.PI * 2
      let [x, z] = section(th)
      const k = prof(v) * shape(th, v)
      x *= k
      z *= k
      const blend = THREE.MathUtils.smoothstep(v, 0.62, 1)
      const y = v * RIM + blend * blend * occlusalHeight(x, z)
      pos.push(x, y, z)
      uv.push(i / A, y / 8)
      tmp.copy(warm).lerp(body, Math.min(1, v / 0.45))
      col.push(tmp.r, tmp.g, tmp.b)
    }
  }
  for (let r = 1; r <= C; r++) {
    const rho = 1 - r / C
    for (let i = 0; i <= A; i++) {
      const th = (i / A) * Math.PI * 2
      let [x, z] = section(th)
      const k = prof(1) * shape(th, 1)
      x *= k * rho
      z *= k * rho
      const h = occlusalHeight(x, z)
      pos.push(x, RIM + h, z)
      uv.push(0.5 + x / 12, 0.5 + z / 12)
      const lift = THREE.MathUtils.clamp((h - 0.4) / 1.4, 0, 1)
      const groove = THREE.MathUtils.clamp((0.1 - h) / 0.8, 0, 1)
      tmp.copy(body).lerp(tip, lift).lerp(stain, groove * 0.55)
      col.push(tmp.r, tmp.g, tmp.b)
    }
  }
  const row = A + 1
  for (let j = 0; j < V + C; j++) {
    for (let i = 0; i < A; i++) {
      const a = j * row + i
      const b = (j + 1) * row + i
      idx.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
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
  return new THREE.Mesh(g, m.ceramic)
}

// Studio photo produit : grandes bandes lumineuses qui se reflètent dans le métal poli (environnement).
function studio(renderer) {
  const s = new THREE.Scene()
  const panel = (w, h, color, power, pos) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }))
    p.position.set(...pos)
    p.lookAt(0, pos[1], 0)
    s.add(p)
  }
  panel(1.4, 16, 0xffffff, 7, [-7, 2, 3.5])
  panel(0.9, 16, 0xfff6ea, 4.5, [7.5, 2, 1])
  panel(2.2, 12, 0xffc98a, 2.2, [1.5, 1, -8])
  panel(12, 3, 0xffffff, 0.35, [0, -2, 9])
  panel(5, 9, 0xfff1dc, 0.9, [-6, 4, 7])
  const top = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).multiplyScalar(2.4), side: THREE.DoubleSide }))
  top.position.set(0, 10, 0)
  top.rotation.x = Math.PI / 2
  s.add(top)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const env = pmrem.fromScene(s, 0.02).texture
  pmrem.dispose()
  s.traverse((o) => {
    o.geometry?.dispose()
    o.material?.dispose()
  })
  return env
}

// Pièces éclatées : implant en bas, pilier au-dessus, couronne en haut ; chacune flotte à son rythme.
const PARTS = [
  { y: 0, amp: 0.35, speed: 0.8, phase: 0 },
  { y: BODY_LEN + 5, amp: 0.45, speed: 0.95, phase: 1.7 },
  { y: BODY_LEN + 15.5, amp: 0.55, speed: 0.7, phase: 3.1 },
]

export default function Implant3D({ active = -1, className = '' }) {
  const host = useRef(null)
  const activeRef = useRef(active)
  activeRef.current = active

  useEffect(() => {
    const el = host.current
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.95
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.environment = studio(renderer)
    const m = materials()
    const parts = [implantBody(m), abutment(m), crown(m)]
    const model = new THREE.Group()
    parts.forEach((p, i) => {
      p.position.y = PARTS[i].y
      model.add(p)
    })
    const pivot = new THREE.Group()
    pivot.add(model)
    scene.add(pivot)
    const center = new THREE.Box3().setFromObject(model).getCenter(new THREE.Vector3())
    model.position.sub(center)

    // Éclairage : clé chaude, contre-jours froid et doré, ambiance très douce.
    const key = new THREE.DirectionalLight(0xfff1dc, 0.7)
    key.position.set(-14, 26, 18)
    const rimCool = new THREE.SpotLight(0xdbe3e8, 220, 120, 0.5, 0.6, 1.6)
    rimCool.position.set(22, 18, -20)
    const rimGold = new THREE.SpotLight(0xffc77a, 340, 120, 0.5, 0.6, 1.6)
    rimGold.position.set(-24, 8, -16)
    scene.add(key, rimCool, rimCool.target, rimGold, rimGold.target, new THREE.HemisphereLight(0x9fb4c8, 0x0a0806, 0.25))

    // Poussière en suspension, prise dans la lumière.
    const dustGeo = new THREE.BufferGeometry()
    const dp = new Float32Array(260 * 3)
    for (let i = 0; i < dp.length; i += 3) {
      dp[i] = (Math.random() - 0.5) * 40
      dp[i + 1] = (Math.random() - 0.5) * 50
      dp[i + 2] = (Math.random() - 0.5) * 30
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3))
    const dustMat = new THREE.PointsMaterial({ color: 0xd8c9a8, size: 0.12, transparent: true, opacity: 0.4, depthWrite: false })
    const dust = new THREE.Points(dustGeo, dustMat)
    scene.add(dust)

    const camera = new THREE.PerspectiveCamera(26, 1, 1, 400)
    const sphere = new THREE.Box3().setFromObject(pivot).getBoundingSphere(new THREE.Sphere())
    const frame = () => {
      const fov = THREE.MathUtils.degToRad(camera.fov) / 2
      const fit = Math.min(Math.tan(fov), Math.tan(fov) * camera.aspect)
      const dist = (sphere.radius * 0.8) / fit
      camera.position.copy(sphere.center).addScaledVector(new THREE.Vector3(0, 0.22, 1).normalize(), dist)
      camera.lookAt(sphere.center)
    }

    // Manipulation :
    //   - glisser sur le fond fait tourner tout le modèle librement, dans tous les sens (avec inertie) ;
    //   - attraper une pièce la déplace et la fait pivoter ; lâchée, elle revient à sa place comme aimantée
    //     (ressort légèrement amorti, petit rebond et éclat au moment où elle se recolle) ;
    //   - flèches du clavier ; rotation lente au repos.
    pivot.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.35)
    const ray = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    const plane = new THREE.Plane()
    const hit = new THREE.Vector3()
    const axisX = new THREE.Vector3()
    const axisY = new THREE.Vector3()
    const tmpQ = new THREE.Quaternion()
    const inv = new THREE.Quaternion()
    const spin = { x: 0, y: 0 } // vitesse de rotation du modèle (inertie)
    const off = parts.map(() => new THREE.Vector3()) // décalage de chaque pièce, en coordonnées du monde
    const offVel = parts.map(() => new THREE.Vector3())
    const tilt = parts.map(() => new THREE.Quaternion()) // rotation propre de chaque pièce
    const pulse = [0, 0, 0] // éclat au moment où la pièce se recolle
    const away = [false, false, false]
    let drag = null // { part: -1 (fond) ou 0..2, x, y, grab, from }
    let hover = -1

    const pick = (e) => {
      const r = el.getBoundingClientRect()
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(ndc, camera)
      const [first] = ray.intersectObjects(parts, true)
      if (!first) return null
      let o = first.object
      while (o && !parts.includes(o)) o = o.parent
      return { part: parts.indexOf(o), point: first.point }
    }
    const onPlane = (e) => {
      const r = el.getBoundingClientRect()
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
      ray.setFromCamera(ndc, camera)
      return ray.ray.intersectPlane(plane, hit)
    }
    // Fait tourner l'objet q autour des axes de l'écran (horizontal et vertical de la caméra).
    const turn = (q, dx, dy, parentQ) => {
      axisY.setFromMatrixColumn(camera.matrixWorld, 1)
      axisX.setFromMatrixColumn(camera.matrixWorld, 0)
      if (parentQ) {
        inv.copy(parentQ).invert()
        axisY.applyQuaternion(inv)
        axisX.applyQuaternion(inv)
      }
      q.premultiply(tmpQ.setFromAxisAngle(axisY, dx)).premultiply(tmpQ.setFromAxisAngle(axisX, dy)).normalize()
    }

    const onDown = (e) => {
      if (e.button > 0) return
      const p = pick(e)
      drag = { part: p ? p.part : -1, x: e.clientX, y: e.clientY }
      if (p) {
        plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(axisX).negate(), p.point)
        drag.grab = p.point.clone()
        drag.from = off[p.part].clone()
        offVel[p.part].set(0, 0, 0)
        el.style.cursor = 'grabbing'
      }
      spin.x = spin.y = 0
      el.setPointerCapture?.(e.pointerId)
      kick()
    }
    const onMove = (e) => {
      if (!drag) {
        if (e.pointerType !== 'mouse') return
        const p = pick(e)
        hover = p ? p.part : -1
        el.style.cursor = p ? 'grab' : ''
        return
      }
      const dx = (e.clientX - drag.x) * 0.008
      const dy = (e.clientY - drag.y) * 0.008
      drag.x = e.clientX
      drag.y = e.clientY
      if (drag.part < 0) {
        spin.x = dx
        spin.y = dy
        turn(pivot.quaternion, dx, dy)
      } else if (onPlane(e)) {
        const i = drag.part
        off[i].copy(drag.from).add(hit).sub(drag.grab).clampLength(0, 22)
        turn(tilt[i], dx * 0.6, dy * 0.6, pivot.quaternion)
        away[i] = true
      }
      kick()
    }
    const onUp = () => {
      if (!drag) return
      el.style.cursor = drag.part >= 0 ? 'grab' : ''
      drag = null
      kick()
    }
    // Au doigt, on laisse la page défiler quand on glisse sur le fond, mais pas quand on tient une pièce.
    const onTouch = (e) => {
      if (drag && drag.part >= 0) e.preventDefault()
    }
    const onKey = (e) => {
      const k = { ArrowLeft: [-0.3, 0], ArrowRight: [0.3, 0], ArrowUp: [0, -0.3], ArrowDown: [0, 0.3] }[e.key]
      if (!k) return
      e.preventDefault()
      turn(pivot.quaternion, k[0], k[1])
      kick()
    }
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('touchstart', onTouch, { passive: false })
    el.addEventListener('touchmove', onTouch, { passive: false })
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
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

    const lift = [0, 0, 0] // mise en avant de chaque pièce (0 → 1), lissée
    const sway = new THREE.Quaternion()
    const up = new THREE.Vector3(0, 1, 0)
    const local = new THREE.Vector3()
    let raf = 0
    let visible = false
    let last = performance.now()
    function kick() {
      if (visible && !raf) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      }
    }
    function tick(now) {
      raf = 0
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const t = now / 1000
      let busy = !!drag
      if (!drag) {
        // Inertie après un lancer, puis rotation lente autour de la verticale.
        if (Math.abs(spin.x) + Math.abs(spin.y) > 1e-4) {
          turn(pivot.quaternion, spin.x, spin.y)
          busy = true
        }
        const damp = Math.pow(0.92, dt * 60)
        spin.x *= damp
        spin.y *= damp
        if (!still) pivot.quaternion.premultiply(tmpQ.setFromAxisAngle(up, dt * 0.32))
      }
      inv.copy(pivot.quaternion).invert()
      parts.forEach((p, i) => {
        const P = PARTS[i]
        const held = drag && drag.part === i
        // Aimant : un ressort ramène la pièce à sa place, avec un léger dépassement.
        if (!held) {
          offVel[i].addScaledVector(off[i], -70 * dt).multiplyScalar(Math.max(0, 1 - 9 * dt))
          off[i].addScaledVector(offVel[i], dt)
          tilt[i].slerp(tmpQ.identity(), Math.min(1, dt * 5))
          if (away[i] && off[i].length() < 0.4) {
            away[i] = false
            pulse[i] = 1
          }
          if (off[i].lengthSq() > 1e-4 || offVel[i].lengthSq() > 1e-4 || tilt[i].w < 0.99999) busy = true
          else off[i].set(0, 0, 0)
        }
        pulse[i] = Math.max(0, pulse[i] - dt * 3.5)
        if (pulse[i] > 0) busy = true
        const on = activeRef.current === i || hover === i || held ? 1 : 0
        lift[i] += (on - lift[i]) * Math.min(1, dt * 6)
        local.copy(off[i]).applyQuaternion(inv)
        p.position.set(local.x, P.y + local.y + (still ? 0 : Math.sin(t * P.speed + P.phase) * P.amp), local.z)
        sway.setFromAxisAngle(up, still ? 0 : Math.sin(t * 0.4 + P.phase) * 0.12)
        p.quaternion.copy(tilt[i]).multiply(sway)
        p.scale.setScalar(1 + lift[i] * 0.08 + Math.sin(pulse[i] * Math.PI) * 0.06)
      })
      rimGold.intensity = 340 + Math.max(...pulse) * 900
      dust.rotation.y = t * 0.02
      renderer.render(scene, camera)
      if (visible && (!still || busy)) raf = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      kick()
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
      window.removeEventListener('pointercancel', onUp)
      el.removeEventListener('touchstart', onTouch)
      el.removeEventListener('touchmove', onTouch)
      el.removeEventListener('keydown', onKey)
      scene.traverse((o) => o.geometry?.dispose())
      ;[m.sand, m.polish, m.gold, m.ceramic, dustMat].forEach((x) => x.dispose())
      m.textures.forEach((x) => x.dispose())
      scene.environment.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return (
    <div
      ref={host}
      className={`implant3d ${className}`}
      role="img"
      tabIndex={0}
      aria-label="Implant dentaire en 3D, en trois pièces séparées : l’implant, le pilier et la couronne. À faire tourner dans tous les sens à la souris, au doigt ou avec les flèches du clavier ; chaque pièce peut être attrapée, puis revient à sa place."
    >
      <span className="implant3d__halo" aria-hidden />
    </div>
  )
}
