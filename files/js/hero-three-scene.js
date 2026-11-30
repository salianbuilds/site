/**
 * Salian Builds · RenAIssance hero
 * --------------------------------
 * Depth-displaced 2.5D hero artwork + floating Blender GLB artifacts.
 * Designed as a progressive enhancement: if WebGL or the pinned ES modules
 * are unavailable, the CSS/hero image fallback stays exactly as it was.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const root = document.documentElement;
const hero = document.getElementById('prologue');
const canvas = document.getElementById('hero-webgl-canvas');

const state = {
  ready: false,
  fallback: false,
  assetsLoaded: 0,
  assetsTotal: 5,
  pointer: { x: 0, y: 0 },
  camera: { x: 0, y: 0, z: 5.2 },
  planeRotation: { x: 0, y: 0 },
  light: { x: 0, y: 0 },
  scrollZ: 5.2,
  paused: false,
  renderer: 'three@0.170.0',
};
window.HeroThreeScene = state;

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function hasWebGL() {
  try {
    const probe = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (probe.getContext('webgl2') || probe.getContext('webgl')));
  } catch (error) {
    return false;
  }
}

function markAsset() {
  state.assetsLoaded += 1;
}

function waitFor(test, timeout, done) {
  const start = performance.now();
  (function check() {
    if (test()) { done(true); return; }
    if (performance.now() - start > timeout) { done(false); return; }
    requestAnimationFrame(check);
  })();
}

if (!hero || !canvas || reduce || !hasWebGL()) {
  state.fallback = true;
} else {
  boot();
}

function boot() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch (error) {
    state.fallback = true;
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, state.camera.z);

  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04);
    scene.environment = env.texture;
    room.dispose?.();
    pmrem.dispose();
  } catch (error) {
    /* Environment reflections are an enhancement; lighting still works. */
  }

  /* ── displaced hero plane ─────────────────────────────────────────── */
  const geometry = new THREE.PlaneGeometry(1, 1, 256, 144);
  const textures = new THREE.TextureLoader();
  let colorMap = null;
  let depthMap = null;
  try {
    colorMap = textures.load('./assets/images/hero-hands-clean.png', () => markAsset(), undefined, () => markAsset());
    colorMap.colorSpace = THREE.SRGBColorSpace;
    depthMap = textures.load('./assets/images/hero-hands-depth.png', () => markAsset(), undefined, () => markAsset());
    if (renderer.capabilities.getMaxAnisotropy) colorMap.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  } catch (error) {
    markAsset(); markAsset();
  }

  const material = new THREE.MeshStandardMaterial({
    map: colorMap,
    displacementMap: depthMap,
    displacementScale: 0.78,
    displacementBias: -0.2,
    roughness: 0.82,
    metalness: 0.06,
    side: THREE.DoubleSide,
  });
  const plane = new THREE.Mesh(geometry, material);
  const planeGroup = new THREE.Group();
  planeGroup.add(plane);
  scene.add(planeGroup);

  /* ── lighting ─────────────────────────────────────────────────────── */
  scene.add(new THREE.AmbientLight(0xd4af37, 0.42));
  const key = new THREE.DirectionalLight(0xffe6b8, 1.35);
  key.position.set(-2.5, 2.8, 4);
  scene.add(key);
  const cursorLight = new THREE.PointLight(0xd4af37, 22, 9, 2);
  cursorLight.position.set(0, 0.4, 2.6);
  scene.add(cursorLight);
  const saffron = new THREE.PointLight(0xff9e44, 11, 7, 2);
  saffron.position.set(1.8, -1.4, 2.4);
  scene.add(saffron);

  /* ── Blender artifacts ────────────────────────────────────────────── */
  const artifacts = new THREE.Group();
  scene.add(artifacts);
  const models = {};
  const gltf = new GLTFLoader();
  const specs = [
    { name: 'yantra', file: './assets/models/yantra-astrolabe.glb', position: [0, 0.05, 1.02], scale: 1.05 },
    { name: 'lotusL', file: './assets/models/lotus-ornament.glb', position: [-1.92, -0.92, 1.16], scale: 1.05 },
    { name: 'lotusR', file: './assets/models/lotus-ornament.glb', position: [1.88, -1.06, 1.08], scale: 0.86 },
  ];
  specs.forEach((spec) => {
    gltf.load(spec.file, (loaded) => {
      const object = loaded.scene;
      object.position.set(...spec.position);
      object.scale.setScalar(spec.scale);
      object.traverse((child) => {
        if (!child.isMesh || !child.material) return;
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((m) => { if ('envMapIntensity' in m) m.envMapIntensity = 1.5; });
      });
      artifacts.add(object);
      models[spec.name] = object;
      markAsset();
    }, undefined, () => markAsset());
  });

  /* ── inertial pointer parallax ────────────────────────────────────── */
  let targetX = 0;
  let targetY = 0;
  const quick = (target, prop) => {
    if (!window.gsap || !window.gsap.quickTo) return null;
    try { return window.gsap.quickTo(target, prop, { duration: 0.9, ease: 'power3.out' }); }
    catch (error) { return null; }
  };
  const setters = {
    camX: quick(camera.position, 'x'),
    camY: quick(camera.position, 'y'),
    rotY: quick(planeGroup.rotation, 'y'),
    rotX: quick(planeGroup.rotation, 'x'),
    artY: quick(artifacts.rotation, 'y'),
    artX: quick(artifacts.rotation, 'x'),
    lightX: quick(cursorLight.position, 'x'),
    lightY: quick(cursorLight.position, 'y'),
  };
  const apply = (key, value) => { if (setters[key]) setters[key](value); };

  window.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    targetX = (event.clientX / window.innerWidth) * 2 - 1;
    targetY = -((event.clientY / window.innerHeight) * 2 - 1);
    state.pointer.x = targetX;
    state.pointer.y = targetY;
    apply('camX', targetX * 0.42);
    apply('camY', targetY * 0.28);
    apply('rotY', -targetX * 0.08);
    apply('rotX', targetY * 0.05);
    apply('artY', targetX * 0.12);
    apply('artX', -targetY * 0.08);
    apply('lightX', targetX * 2.4);
    apply('lightY', 0.4 + targetY * 1.5);
  }, { passive: true });

  /* ── sizing ───────────────────────────────────────────────────────── */
  function resize() {
    const w = Math.max(1, hero.clientWidth);
    const h = Math.max(1, hero.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const visibleHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    const planeHeight = visibleHeight * 1.12;
    plane.scale.set(planeHeight * (16 / 9), planeHeight, 1);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  /* ── scroll-linked push-through ───────────────────────────────────── */
  waitFor(() => !!(window.gsap && window.ScrollTrigger), 6000, (ok) => {
    if (!ok) return;
    const tl = window.gsap.timeline({
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: 'bottom top',
        scrub: 0.8,
        invalidateOnRefresh: true,
      },
    });
    tl.to(camera.position, { z: 7.2, ease: 'none', onUpdate: () => { state.scrollZ = camera.position.z; } }, 0)
      .to(planeGroup.position, { z: -1.05, ease: 'none' }, 0)
      .to(planeGroup.rotation, { x: 0.045, ease: 'none' }, 0)
      .to(artifacts.position, { z: -0.55, ease: 'none' }, 0);
    state.scrollTriggerReady = true;
  });

  /* ── render loop, paused when the hero leaves the viewport ────────── */
  const clock = new THREE.Clock();
  let raf = 0;
  let visible = true;
  let firstFrame = true;
  let frame = 0;
  let lastRender = -1;

  function tick() {
    /* Belt-and-braces pause: the IntersectionObserver is primary, but a
       periodic geometric check guarantees the loop stops if it misses. */
    if ((frame++ % 20) === 0) {
      const rect = hero.getBoundingClientRect();
      if (document.hidden || rect.bottom <= 0 || rect.top >= window.innerHeight) {
        stop();
        return;
      }
    }
    raf = requestAnimationFrame(tick);
    const t = clock.getElapsedTime();
    if (!firstFrame && t - lastRender < 1 / 30) return;
    lastRender = t;

    if (!setters.camX) {
      camera.position.x += (targetX * 0.42 - camera.position.x) * 0.06;
      camera.position.y += (targetY * 0.28 - camera.position.y) * 0.06;
      planeGroup.rotation.y += (-targetX * 0.08 - planeGroup.rotation.y) * 0.06;
      planeGroup.rotation.x += (targetY * 0.05 - planeGroup.rotation.x) * 0.06;
      artifacts.rotation.y += (targetX * 0.12 - artifacts.rotation.y) * 0.06;
      artifacts.rotation.x += (-targetY * 0.08 - artifacts.rotation.x) * 0.06;
      cursorLight.position.x += (targetX * 2.4 - cursorLight.position.x) * 0.06;
      cursorLight.position.y += (0.4 + targetY * 1.5 - cursorLight.position.y) * 0.06;
    }

    if (models.yantra) {
      models.yantra.position.y = 0.05 + Math.sin(t * 0.72) * 0.065;
      models.yantra.rotation.y = t * 0.11 + targetX * 0.08;
      models.yantra.rotation.x = -0.1 + targetY * 0.05;
    }
    if (models.lotusL) {
      models.lotusL.position.y = -0.92 + Math.sin(t * 0.94 + 1.1) * 0.085;
      models.lotusL.rotation.z = Math.sin(t * 0.46) * 0.07;
    }
    if (models.lotusR) {
      models.lotusR.position.y = -1.06 + Math.sin(t * 0.84 + 2.4) * 0.07;
      models.lotusR.rotation.z = Math.sin(t * 0.52 + 1) * -0.06;
    }

    state.camera.x = camera.position.x;
    state.camera.y = camera.position.y;
    state.camera.z = camera.position.z;
    state.planeRotation.x = planeGroup.rotation.x;
    state.planeRotation.y = planeGroup.rotation.y;
    state.light.x = cursorLight.position.x;
    state.light.y = cursorLight.position.y;

    renderer.render(scene, camera);
    if (firstFrame) {
      firstFrame = false;
      state.ready = true;
      root.classList.add('has-webgl');
      window.SalianEdition?.refresh?.();
    }
  }

  function start() {
    if (raf || !visible || document.hidden) return;
    state.paused = false;
    clock.getDelta();
    raf = requestAnimationFrame(tick);
  }
  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    state.paused = true;
  }

  const observer = new IntersectionObserver((entries) => {
    const latest = entries[entries.length - 1];
    visible = latest ? latest.isIntersecting : true;
    if (visible) start(); else stop();
  }, { threshold: 0 });
  observer.observe(hero);
  /* Low-frequency guard so the loop always resumes when the hero returns,
     even if an observer callback is coalesced during fast programmatic scrolls. */
  window.setInterval(() => {
    if (document.hidden || !raf) {
      const rect = hero.getBoundingClientRect();
      if (!document.hidden && rect.bottom > 0 && rect.top < window.innerHeight) start();
    }
  }, 300);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else start(); });
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    stop();
    state.fallback = true;
    root.classList.remove('has-webgl');
  });
  start();
}
