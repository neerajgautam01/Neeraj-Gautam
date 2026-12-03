/**
 * Sky scene — a turning 24-spoke Dharma Chakra in a light morning sky.
 *
 * The chakra is navy and gold metal lit by a warm sun, with a soft sunrise halo behind it.
 * A faint "enterprise lattice" of connected nodes surrounds it, and clouds drift past.
 * As the visitor scrolls, the chakra moves aside so it peeks from the edges and never sits behind text.
 */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Group, Mesh, TorusGeometry, CylinderGeometry,
  Shape, ExtrudeGeometry, MeshStandardMaterial, MeshBasicMaterial, InstancedMesh, SphereGeometry,
  Object3D, HemisphereLight, DirectionalLight, PlaneGeometry, ShaderMaterial, Sprite, SpriteMaterial,
  CanvasTexture, SRGBColorSpace, BufferGeometry, Float32BufferAttribute, LineSegments, LineBasicMaterial,
  Points, PointsMaterial, Vector2, Vector3, MathUtils, Timer, PMREMGenerator, ACESFilmicToneMapping,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const NAVY = 0x0b3d91;
const GOLD = 0xd9a032;
const SAFFRON = 0xff8a1f;

/* Where the chakra sits for each section (data-scene on the section). */
const STATES = {
  // home hero: the chakra frames the portrait
  hero:      { x: 2.55, y: 0.05, z: 0,    s: 1.0,  tx: 0.18, ty: -0.42, lat: 1.0 },
  // everywhere else it peeks in from the right edge, moving up and down between sections
  clients:   { x: 7.5,  y: 2.3,  z: -0.6, s: 0.95, tx: 0.3,  ty: -0.55, lat: 0.6 },
  about:     { x: 7.5,  y: -2.2, z: -0.6, s: 0.95, tx: 0.2,  ty: -0.6,  lat: 0.7 },
  ship:      { x: 7.7,  y: 2.5,  z: -0.8, s: 0.9,  tx: 0.45, ty: -0.4,  lat: 0.5 },
  burger:    { x: 7.7,  y: -2.3, z: -0.8, s: 0.9,  tx: 0.2,  ty: -0.6,  lat: 0.6 },
  journey:   { x: 7.5,  y: 0.2,  z: -0.6, s: 1.0,  tx: 0.15, ty: -0.75, lat: 0.8 },
  expertise: { x: 7.5,  y: 2.4,  z: -0.6, s: 0.95, tx: 0.4,  ty: -0.5,  lat: 0.6 },
  writing:   { x: 7.5,  y: -2.3, z: -0.6, s: 0.95, tx: 0.3,  ty: -0.5,  lat: 0.6 },
  dharma:    { x: 7.5,  y: 2.4,  z: -0.6, s: 0.95, tx: 0.2,  ty: -0.45, lat: 0.5 },
  contact:   { x: 7.5,  y: -2.2, z: -0.6, s: 0.95, tx: -0.2, ty: -0.5,  lat: 0.9 },
};
const KEYS = Object.keys(STATES.hero);

/* ---------- chakra ---------- */

function spokeGeometry(r0, r1) {
  // Tapered spoke: narrow at hub and rim, widest a third of the way out.
  const mid = r0 + (r1 - r0) * 0.38;
  const s = new Shape();
  s.moveTo(-0.018, r0);
  s.lineTo(-0.075, mid);
  s.lineTo(-0.014, r1);
  s.lineTo(0.014, r1);
  s.lineTo(0.075, mid);
  s.lineTo(0.018, r0);
  s.closePath();
  return new ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.01, bevelSegments: 2 });
}

function buildChakra() {
  const g = new Group();
  const navy = new MeshStandardMaterial({ color: NAVY, metalness: 0.55, roughness: 0.32 });
  const gold = new MeshStandardMaterial({ color: GOLD, metalness: 0.85, roughness: 0.25 });

  const R = 2.2;
  g.add(new Mesh(new TorusGeometry(R, 0.11, 24, 220), navy));
  const goldRim = new Mesh(new TorusGeometry(R + 0.16, 0.025, 12, 220), gold);
  g.add(goldRim);
  g.add(new Mesh(new TorusGeometry(R - 0.17, 0.022, 12, 220), gold));

  // 24 spokes merged into a single draw call
  const spokes = [];
  for (let i = 0; i < 24; i++) {
    const geo = spokeGeometry(0.36, R - 0.08);
    geo.translate(0, 0, -0.04);
    geo.rotateZ((i / 24) * Math.PI * 2);
    spokes.push(geo);
  }
  g.add(new Mesh(mergeGeometries(spokes), navy));

  // 24 small lobes on the inner rim, between spokes
  const lobes = new InstancedMesh(new SphereGeometry(0.055, 14, 10), gold, 24);
  const o = new Object3D();
  for (let i = 0; i < 24; i++) {
    const a = ((i + 0.5) / 24) * Math.PI * 2;
    o.position.set(Math.cos(a) * (R - 0.2), Math.sin(a) * (R - 0.2), 0.02);
    o.updateMatrix();
    lobes.setMatrixAt(i, o.matrix);
  }
  g.add(lobes);

  // hub
  const hub = new Mesh(new CylinderGeometry(0.34, 0.34, 0.2, 48), navy);
  hub.rotation.x = Math.PI / 2;
  g.add(hub);
  g.add(new Mesh(new TorusGeometry(0.36, 0.03, 12, 64), gold));
  const cap = new Mesh(new SphereGeometry(0.12, 24, 16), gold);
  cap.position.z = 0.1;
  g.add(cap);
  return g;
}

/* ---------- sky helpers ---------- */

function cloudTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const ctx = c.getContext('2d');
  const puffs = [ [ 140, 160, 90 ], [ 230, 120, 110 ], [ 330, 150, 95 ], [ 400, 175, 70 ], [ 90, 185, 60 ], [ 270, 180, 90 ] ];
  for (const [ x, y, r ] of puffs) {
    const gr = ctx.createRadialGradient(x, y, r * 0.15, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,0.95)');
    gr.addColorStop(0.6, 'rgba(255,255,255,0.6)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

const haloShader = {
  uniforms: { uTime: { value: 0 }, uA: { value: 1 } },
  vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: /* glsl */`
    uniform float uTime; uniform float uA; varying vec2 vUv;
    void main(){
      vec2 p = vUv - 0.5; float d = length(p) * 2.0;
      float a = smoothstep(1.0, 0.0, d); a = pow(a, 2.2);
      float ang = atan(p.y, p.x);
      float rays = 0.5 + 0.5 * sin(ang * 12.0 + uTime * 0.25);
      a *= 0.75 + 0.25 * rays * smoothstep(0.1, 0.6, d);
      vec3 col = mix(vec3(1.0, 0.62, 0.25), vec3(1.0, 0.92, 0.7), d);
      gl_FragColor = vec4(col, a * 0.62 * uA);
    }`,
  transparent: true, depthWrite: false,
};

function fibonacciSphere(n, r) {
  const pts = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = golden * i;
    const rr = r * (0.92 + Math.random() * 0.16);
    pts.push(new Vector3(Math.cos(th) * rad * rr, y * rr, Math.sin(th) * rad * rr));
  }
  return pts;
}

/* ---------- main ---------- */

export function initScene(canvas, opts = {}) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSmall = () => window.innerWidth < 860;
  const lowPower = isSmall() || (navigator.hardwareConcurrency || 8) <= 4;

  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    return null;
  }
  const PR = Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2);
  renderer.setPixelRatio(PR);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;

  const camera = new PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 0, 12);

  scene.add(new HemisphereLight(0xe8f4ff, 0xf6e3c4, 1.4));
  const sun = new DirectionalLight(0xfff1d6, 2.6);
  sun.position.set(4, 6, 8);
  scene.add(sun);

  /* root = everything that follows the scroll states */
  const root = new Group();
  scene.add(root);

  const halo = new Mesh(new PlaneGeometry(9, 9), new ShaderMaterial(haloShader));
  halo.position.z = -0.6;
  root.add(halo);

  const tilt = new Group();
  root.add(tilt);
  const chakra = buildChakra();
  tilt.add(chakra);

  /* faint enterprise lattice around the chakra */
  const lattice = new Group();
  root.add(lattice);
  const nodes = fibonacciSphere(lowPower ? 70 : 120, 4.2);
  const segs = [];
  nodes.forEach((p, i) => {
    nodes.map((q, j) => ({ j, d: p.distanceToSquared(q) }))
      .filter(o => o.j > i).sort((a, b) => a.d - b.d).slice(0, 2)
      .forEach(({ j }) => segs.push(p.x, p.y, p.z, nodes[ j ].x, nodes[ j ].y, nodes[ j ].z));
  });
  const lg = new BufferGeometry();
  lg.setAttribute('position', new Float32BufferAttribute(segs, 3));
  const latticeMat = new LineBasicMaterial({ color: 0x3f7fd1, transparent: true, opacity: 0.22, depthWrite: false });
  lattice.add(new LineSegments(lg, latticeMat));
  const pg = new BufferGeometry();
  pg.setAttribute('position', new Float32BufferAttribute(nodes.flatMap(p => [ p.x, p.y, p.z ]), 3));
  const nodeMat = new PointsMaterial({ color: 0x2f6cc4, size: 0.07, transparent: true, opacity: 0.55, depthWrite: false });
  lattice.add(new Points(pg, nodeMat));

  /* orbit ring with travelling nodes (systems in motion) */
  const orbit = new Group();
  orbit.rotation.set(1.2, 0.3, 0);
  root.add(orbit);
  orbit.add(new Mesh(new TorusGeometry(3.15, 0.008, 6, 240), new MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.55 })));
  const travellers = new InstancedMesh(new SphereGeometry(0.07, 16, 12), new MeshStandardMaterial({ color: SAFFRON, emissive: SAFFRON, emissiveIntensity: 0.4 }), 6);
  orbit.add(travellers);
  const tmp = new Object3D();

  /* drifting clouds (in front of and behind the chakra) */
  const cloudTex = cloudTexture();
  const clouds = [];
  const CLOUDS = lowPower ? 7 : 12;
  for (let i = 0; i < CLOUDS; i++) {
    const m = new SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.55 + Math.random() * 0.35, depthWrite: false });
    const sp = new Sprite(m);
    const w = 4 + Math.random() * 6;
    sp.scale.set(w, w * 0.5, 1);
    sp.position.set(MathUtils.randFloatSpread(28), MathUtils.randFloat(-6, 7), MathUtils.randFloat(-14, 3.5));
    sp.userData.speed = 0.08 + Math.random() * 0.22;
    scene.add(sp);
    clouds.push(sp);
  }

  /* golden dust motes */
  const D = lowPower ? 160 : 320;
  const dust = new Float32Array(D * 3);
  for (let i = 0; i < D; i++) {
    dust[ i * 3 ] = MathUtils.randFloatSpread(26);
    dust[ i * 3 + 1 ] = MathUtils.randFloatSpread(16);
    dust[ i * 3 + 2 ] = MathUtils.randFloat(-12, 4);
  }
  const dg = new BufferGeometry();
  dg.setAttribute('position', new Float32BufferAttribute(dust, 3));
  const dustPts = new Points(dg, new PointsMaterial({ color: 0xffb54a, size: 0.05, transparent: true, opacity: 0.7, depthWrite: false }));
  scene.add(dustPts);

  /* ---------- scroll states ---------- */
  const sections = Array.from(document.querySelectorAll('[data-scene]'));
  let anchors = [];
  const measure = () => {
    anchors = sections.map(el => ({ key: el.dataset.scene, top: el.getBoundingClientRect().top + window.scrollY }));
  };
  const current = { ...STATES.hero };
  const target = { ...STATES.hero };
  const computeTarget = () => {
    if (!anchors.length) return;
    const s = window.scrollY + window.innerHeight * 0.45;
    let i = 0;
    while (i < anchors.length - 1 && s >= anchors[ i + 1 ].top) i++;
    const a = STATES[ anchors[ i ].key ] || STATES.hero;
    const next = anchors[ i + 1 ];
    let b = a, t = 0;
    if (next) {
      b = STATES[ next.key ] || a;
      t = MathUtils.smoothstep((s - anchors[ i ].top) / Math.max(1, next.top - anchors[ i ].top), 0.6, 1.0);
    }
    const small = isSmall();
    for (const k of KEYS) {
      let v = MathUtils.lerp(a[ k ], b[ k ], t);
      if (small) {
        const heroOnly = a === STATES.hero && b === STATES.hero;
        if (k === 'x') v = heroOnly ? 0 : Math.sign(v) * 3.1;
        if (k === 's') v *= heroOnly ? 0.85 : 0.6;
        if (k === 'y') v = heroOnly ? 3.0 : Math.sign(v || 1) * Math.max(Math.abs(v) * 1.6, 3.6);
        if (k === 'ty' && heroOnly) v = 0;
      }
      target[ k ] = v;
    }
  };
  measure(); computeTarget(); Object.assign(current, target);

  const pointer = new Vector2(), pSmooth = new Vector2();
  window.addEventListener('pointermove', e => {
    pointer.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
  }, { passive: true });
  window.addEventListener('scroll', computeTarget, { passive: true });

  const onResize = () => {
    const w = window.innerWidth, h = window.innerHeight;
    camera.aspect = w / h;
    camera.fov = w < 860 ? 55 : 40;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    measure(); computeTarget();
  };
  window.addEventListener('resize', onResize);
  onResize();
  document.fonts?.ready.then(() => { measure(); computeTarget(); });
  // images and late content shift section positions
  window.addEventListener('load', () => { measure(); computeTarget(); });

  /* portrait pinned to the hub while the hero is on screen */
  const portrait = document.querySelector('.hero-portrait');
  const pv = new Vector3(), pe = new Vector3(), pf = new Vector3();
  const pinPortrait = () => {
    if (!portrait) return;
    const fade = 1 - MathUtils.smoothstep(window.scrollY / window.innerHeight, 0.2, 0.55);
    portrait.style.opacity = fade.toFixed(3);
    portrait.style.visibility = fade < 0.01 ? 'hidden' : 'visible';
    if (fade < 0.01) return;
    tilt.getWorldPosition(pv);
    pe.set(1.15, 0, 0).applyMatrix4(tilt.matrixWorld);
    pf.set(0, 1.15, 0).applyMatrix4(tilt.matrixWorld);
    pv.project(camera); pe.project(camera); pf.project(camera);
    const w = window.innerWidth, h = window.innerHeight;
    const sx = v => (v.x * 0.5 + 0.5) * w, sy = v => (-v.y * 0.5 + 0.5) * h;
    const x = sx(pv), y = sy(pv);
    const r = (Math.hypot(sx(pe) - x, sy(pe) - y) + Math.hypot(sx(pf) - x, sy(pf) - y)) / 2;
    portrait.style.setProperty('--px', `${x.toFixed(1)}px`);
    portrait.style.setProperty('--py', `${y.toFixed(1)}px`);
    portrait.style.setProperty('--pr', `${r.toFixed(1)}px`);
    portrait.classList.add('is-pinned');
  };

  /* ---------- loop ---------- */
  const timer = new Timer();
  timer.connect(document);
  const motion = reduceMotion ? 0 : 1;
  let elapsed = 0, first = true;
  let spin = 0, lastScroll = window.scrollY, scrollBoost = 0;

  const frame = () => {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.05);
    elapsed += dt * motion;

    // scrolling speeds the wheel up briefly
    const sy = window.scrollY;
    scrollBoost += Math.abs(sy - lastScroll) * 0.0009;
    lastScroll = sy;
    scrollBoost *= Math.exp(-dt * 2.5);
    spin += dt * motion * (0.22 + Math.min(scrollBoost, 2.2));

    const k = reduceMotion ? 1 : 1 - Math.exp(-dt * 3);
    for (const key of KEYS) current[ key ] += (target[ key ] - current[ key ]) * k;
    pSmooth.lerp(pointer, reduceMotion ? 0 : 1 - Math.exp(-dt * 2.5));

    root.position.set(current.x, current.y, current.z);
    root.scale.setScalar(current.s);
    tilt.rotation.set(current.tx + pSmooth.y * 0.12, current.ty + pSmooth.x * 0.2, 0);
    chakra.rotation.z = -spin;
    lattice.scale.setScalar(current.lat);
    lattice.rotation.y = elapsed * 0.04;
    lattice.rotation.x = elapsed * 0.015;
    orbit.rotation.z = elapsed * 0.12;
    halo.material.uniforms.uTime.value = elapsed;

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + elapsed * 0.35;
      tmp.position.set(Math.cos(a) * 3.15, Math.sin(a) * 3.15, 0);
      tmp.updateMatrix();
      travellers.setMatrixAt(i, tmp.matrix);
    }
    travellers.instanceMatrix.needsUpdate = true;

    for (const c of clouds) {
      c.position.x += c.userData.speed * dt * motion;
      if (c.position.x > 16) c.position.x = -16;
    }
    dustPts.rotation.y = elapsed * 0.01;
    dustPts.position.y = Math.sin(elapsed * 0.2) * 0.3;

    camera.position.x = pSmooth.x * 0.4;
    camera.position.y = -pSmooth.y * 0.3;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    pinPortrait();

    if (first) { first = false; opts.onReady?.(); }
  };
  renderer.setAnimationLoop(frame);
  document.addEventListener('visibilitychange', () => renderer.setAnimationLoop(document.hidden ? null : frame));

  return { refresh: () => { measure(); computeTarget(); } };
}
