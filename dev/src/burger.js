/**
 * The Technology Burger — Neeraj's metaphor for a technology stack.
 * 13 layers from bun to bun; they separate as the section scrolls into view.
 * Each layer has an HTML label pinned beside it (labels are positioned by projecting
 * the layer's 3D position to the screen every frame).
 */
import {
  WebGLRenderer, Scene, OrthographicCamera, Group, Mesh, MeshStandardMaterial, SphereGeometry,
  CylinderGeometry, BoxGeometry, TorusGeometry, RingGeometry, CircleGeometry, InstancedMesh, Object3D,
  HemisphereLight, DirectionalLight, Vector3, MathUtils, Timer, DoubleSide, ACESFilmicToneMapping,
} from 'three';

const mat = (color, rough = 0.6, extra = {}) => new MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...extra });

function bunTop() {
  const g = new Group();
  const dome = new Mesh(new SphereGeometry(1.05, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xd98a3a, 0.55));
  dome.scale.y = 0.62;
  g.add(dome);
  const under = new Mesh(new CircleGeometry(1.05, 48), mat(0xf4dba6, 0.9));
  under.rotation.x = Math.PI / 2;
  g.add(under);
  const seeds = new InstancedMesh(new SphereGeometry(0.05, 8, 6), mat(0xfff3d6, 0.5), 46);
  const o = new Object3D();
  for (let i = 0; i < 46; i++) {
    const th = Math.random() * Math.PI * 2, ph = Math.random() * 1.1;
    o.position.set(Math.sin(ph) * Math.cos(th) * 1.05, Math.cos(ph) * 1.05 * 0.62, Math.sin(ph) * Math.sin(th) * 1.05);
    o.scale.set(1, 0.55, 1.7);
    o.lookAt(0, -2, 0);
    o.updateMatrix();
    seeds.setMatrixAt(i, o.matrix);
  }
  g.add(seeds);
  return { g, h: 0.62 };
}
function bunBottom() {
  const m = new Mesh(new CylinderGeometry(1.03, 0.97, 0.34, 64), [ mat(0xd98a3a), mat(0xf4dba6, 0.9), mat(0xc77a30) ]);
  return { g: m, h: 0.34 };
}
function lettuce() {
  const geo = new RingGeometry(0.02, 1.2, 160, 8);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), r = Math.hypot(x, y), a = Math.atan2(y, x);
    p.setZ(i, Math.sin(a * 13) * 0.075 * Math.pow(r / 1.2, 2) + Math.sin(a * 5 + 1) * 0.03 * r);
  }
  geo.computeVertexNormals();
  const m = new Mesh(geo, mat(0x6cc04a, 0.7, { side: DoubleSide }));
  m.rotation.x = -Math.PI / 2;
  return { g: m, h: 0.1 };
}
function slices(color, faceColor, r, h, n, spread) {
  const g = new Group();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.4;
    const m = new Mesh(new CylinderGeometry(r, r, h, 40), [ mat(color), mat(faceColor, 0.5), mat(faceColor, 0.5) ]);
    m.position.set(Math.cos(a) * spread, (i % 2) * h * 0.6, Math.sin(a) * spread);
    g.add(m);
  }
  return { g, h: h * 1.6 };
}
function onion() {
  const g = new Group();
  [ [ -0.3, 0, 0.5 ], [ 0.3, 0.02, 0.42 ], [ 0.05, 0.04, 0.34 ] ].forEach(([ x, y, r ], i) => {
    const m = new Mesh(new TorusGeometry(r, 0.045, 12, 60), mat(0xb48bd6, 0.35, { transparent: true, opacity: 0.92 }));
    m.rotation.x = Math.PI / 2;
    m.position.set(x, y, (i - 1) * 0.15);
    g.add(m);
  });
  return { g, h: 0.12 };
}
function cheese() {
  const m = new Mesh(new BoxGeometry(1.62, 0.055, 1.62), mat(0xf6c445, 0.45));
  m.rotation.y = Math.PI / 4;
  return { g: m, h: 0.06 };
}
function patty() {
  const geo = new CylinderGeometry(1.0, 1.04, 0.28, 72, 4);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = p.getY(i);
    const n = 1 + (Math.sin(x * 9 + z * 7) * Math.cos(z * 11 - x * 5)) * 0.025;
    p.setXYZ(i, x * n, y + Math.sin(x * 13) * Math.cos(z * 13) * 0.012, z * n);
  }
  geo.computeVertexNormals();
  return { g: new Mesh(geo, mat(0x5b2c18, 0.92)), h: 0.28 };
}
function cheddarRound() {
  return { g: new Mesh(new CylinderGeometry(0.98, 0.98, 0.14, 64), [ mat(0xf29d2e, 0.5), mat(0xf7b44a, 0.4), mat(0xf7b44a, 0.4) ]), h: 0.14 };
}

export const LAYERS = [
  { name: 'Containerization', items: 'Docker · Kubernetes · Red Hat OpenShift', make: bunTop },
  { name: 'Architecture Styles', items: 'Monolithic · Microservices · Layered · SOA · Space-based · Shared-nothing · Event-driven · Serverless · Clean', make: lettuce },
  { name: 'CI Tools', items: 'Jenkins · Hudson · JFrog · GitLab · Chef · Terraform · SVN · GitHub · Bitbucket · Sonar · FindBugs · Checkstyle · PMD', make: () => slices(0x2f7d32, 0x9ad36a, 0.27, 0.06, 3, 0.48) },
  { name: 'Monitoring & Logging', items: 'AppDynamics · Nagios · Dynatrace · Spark · Logstash · Kibana', make: onion },
  { name: 'Web / Portal Frameworks', items: 'Java · Spring Boot · AngularJS · ReactJS · Liferay · WebSphere · WebCenter · Alfresco · AEM', make: cheese },
  { name: 'Integration · Workflow · Messaging', items: 'Apache Camel · JBoss Fuse · Oracle SOA Suite · WSO2 · OpenText · jBPM · Drools · Kaleo · JMS · ActiveMQ · IBM MQ · Tibco', make: patty },
  { name: 'Engines', items: 'Velocity · FreeMarker · Lucene · Solr · Elasticsearch · Jasper · BIRT', make: cheddarRound },
  { name: 'APIs', items: 'REST · SOAP · GraphQL', make: () => slices(0xc8321f, 0xf0563c, 0.4, 0.07, 3, 0.5) },
  { name: 'BI / Big Data', items: 'SAS · Power BI · Oracle BI', make: () => slices(0x3f8a2a, 0xcfe8a6, 0.27, 0.05, 4, 0.55) },
  { name: 'Caching & Testing', items: 'CDN · Redis · Memory cache · JUnit · Mockito · Protractor · Grunt · Gauge · JMeter · Grafana · LoadRunner · Jira · HPQC · Jazz · Zoho', make: onion },
  { name: 'Programming Languages', items: 'Java · Python · PHP · JavaScript / TypeScript', make: cheese },
  { name: 'Database', items: 'Oracle · MySQL · MSSQL · PostgreSQL · MongoDB · CouchDB · BigQuery · Cassandra', make: patty },
  { name: 'Infrastructure', items: 'AWS · Azure · Oracle Cloud · Liferay Cloud · RHEL · AIX · Debian · CentOS · Windows', make: bunBottom },
];

export function initBurger(stage, labels, opts = {}) {
  const canvas = stage.querySelector('canvas');
  if (!canvas) return null;
  let renderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (e) { return null; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0, 0);
  renderer.toneMapping = ACESFilmicToneMapping;

  const scene = new Scene();
  scene.add(new HemisphereLight(0xffffff, 0xf3dfbf, 1.6));
  const key = new DirectionalLight(0xffffff, 2.4);
  key.position.set(3, 6, 5);
  scene.add(key);
  const rim = new DirectionalLight(0xbfdcff, 1.1);
  rim.position.set(-4, 2, -3);
  scene.add(rim);

  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  camera.position.set(0, 3.2, 10);

  const burger = new Group();
  scene.add(burger);
  const layers = LAYERS.map(L => {
    const { g, h } = L.make();
    const holder = new Group();
    holder.add(g);
    burger.add(holder);
    return { holder, h };
  });

  // stacked positions (bottom-up) and exploded positions (even spacing)
  const total = layers.reduce((s, l) => s + l.h, 0);
  let acc = 0;
  const stacked = new Array(layers.length);
  for (let i = layers.length - 1; i >= 0; i--) {
    stacked[ i ] = acc + layers[ i ].h / 2 - total / 2;
    acc += layers[ i ].h;
  }
  const GAP = 0.62;
  const exploded = layers.map((_, i) => ((layers.length - 1) / 2 - i) * GAP);

  let W = 1, H = 1, half = 5;
  const resize = () => {
    W = canvas.clientWidth; H = canvas.clientHeight;
    renderer.setSize(W, H, false);
    half = (layers.length * GAP) / 2 + 0.9;
    const aspect = W / H;
    camera.top = half; camera.bottom = -half;
    camera.left = -half * aspect; camera.right = half * aspect;
    camera.updateProjectionMatrix();
    camera.lookAt(0, 0, 0);
  };
  new ResizeObserver(resize).observe(canvas);
  resize();

  let active = -1;
  labels.forEach((el, i) => {
    el.addEventListener('pointerenter', () => { active = i; });
    el.addEventListener('pointerleave', () => { if (active === i) active = -1; });
    el.addEventListener('focus', () => { active = i; });
    el.addEventListener('blur', () => { if (active === i) active = -1; });
  });

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timer = new Timer();
  timer.connect(document);
  let t = reduce ? 1 : 0, elapsed = 0, visible = false;
  const v = new Vector3();

  new IntersectionObserver(es => { visible = es[ 0 ].isIntersecting; }, { rootMargin: '200px' }).observe(stage);

  const frame = () => {
    timer.update();
    if (!visible) return;
    const dt = Math.min(timer.getDelta(), 0.05);
    elapsed += reduce ? 0 : dt;

    const r = canvas.getBoundingClientRect();
    const vh = window.innerHeight;
    const progress = MathUtils.clamp((vh * 0.85 - r.top) / (r.height * 0.55), 0, 1);
    const goal = reduce ? 1 : MathUtils.smoothstep(progress, 0.05, 0.95);
    t += (goal - t) * (1 - Math.exp(-dt * 5));

    burger.rotation.y = elapsed * 0.35;
    layers.forEach((l, i) => {
      const y = MathUtils.lerp(stacked[ i ], exploded[ i ], t);
      l.holder.position.y += (y - l.holder.position.y) * 0.25;
      const s = active === i ? 1.12 : 1;
      l.holder.scale.x += (s - l.holder.scale.x) * 0.2;
      l.holder.scale.z = l.holder.scale.x;
    });
    renderer.render(scene, camera);

    // pin labels to their layer
    labels.forEach((el, i) => {
      v.set(0, layers[ i ].holder.position.y, 0).project(camera);
      const y = (-v.y * 0.5 + 0.5) * H;
      el.style.transform = `translateY(${y.toFixed(1)}px) translateY(-50%)`;
      el.style.opacity = String(MathUtils.clamp((t - 0.62) / 0.3, 0, 1));
      el.classList.toggle('is-active', active === i);
    });
    stage.style.setProperty('--burger-r', `${(1.15 / (half * 2)) * H}px`);
  };
  renderer.setAnimationLoop(frame);
  document.addEventListener('visibilitychange', () => renderer.setAnimationLoop(document.hidden ? null : frame));
  return { renderer };
}
