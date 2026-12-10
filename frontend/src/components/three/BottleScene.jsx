import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

// Scroll keyframes. p is the story progress from 0 to 1.
// bottle: x, y, spin (rotation around its own axis), tilt (rotation in the screen plane)
// glass: x, y, scale. fill: wine in the glass. level: wine in the bottle. cam: camera distance.
const KEYFRAMES = [
  { p: 0.0, bx: 1.75, by: -0.15, spin: -0.75, tilt: 0, gx: 3.2, gy: -4.2, gs: 0.6, fill: 0, level: 0.78, cam: 8.2 },
  { p: 0.08, bx: 1.7, by: -0.1, spin: -0.55, tilt: 0.02, gx: 3.2, gy: -4.2, gs: 0.6, fill: 0, level: 0.78, cam: 8.2 },
  { p: 0.2, bx: -2.55, by: -0.1, spin: 0, tilt: 0, gx: 3.2, gy: -4.2, gs: 0.6, fill: 0, level: 0.78, cam: 8 },
  { p: 0.3, bx: -2.5, by: -0.05, spin: 0.05, tilt: 0, gx: 3.2, gy: -4.2, gs: 0.6, fill: 0, level: 0.78, cam: 8 },
  { p: 0.4, bx: -0.35, by: -0.7, spin: 0.45, tilt: -0.12, gx: 2.6, gy: -4.2, gs: 0.6, fill: 0, level: 0.78, cam: 6.8 },
  { p: 0.48, bx: -0.35, by: -0.65, spin: 0.6, tilt: -0.1, gx: 2.6, gy: -4.2, gs: 0.6, fill: 0, level: 0.78, cam: 6.9 },
  { p: 0.58, bx: -0.55, by: 0.95, spin: 0, tilt: -0.6, gx: 0.9, gy: -1.6, gs: 1, fill: 0, level: 0.78, cam: 8 },
  { p: 0.65, bx: -0.55, by: 0.97, spin: 0, tilt: -1.95, gx: 0.9, gy: -1.6, gs: 1, fill: 0, level: 0.62, cam: 8 },
  { p: 0.82, bx: -0.55, by: 0.97, spin: 0, tilt: -1.98, gx: 0.9, gy: -1.6, gs: 1, fill: 0.8, level: 0.3, cam: 8 },
  { p: 0.92, bx: 2.45, by: 0.05, spin: -0.5, tilt: 0.06, gx: 1.25, gy: -0.75, gs: 1.1, fill: 0.8, level: 0.3, cam: 8 },
  { p: 1.0, bx: 2.45, by: 0.05, spin: -0.3, tilt: 0.06, gx: 1.25, gy: -0.75, gs: 1.1, fill: 0.8, level: 0.3, cam: 8 },
];
const POUR_START = 0.645;
const POUR_END = 0.83;
const LABEL_START = 0.1;
const LABEL_END = 0.3;

const smooth = t => t * t * (3 - 2 * t);
const clamp01 = t => Math.min(1, Math.max(0, t));

function sample(p) {
  let i = 0;
  while (i < KEYFRAMES.length - 2 && p > KEYFRAMES[i + 1].p) i += 1;
  const a = KEYFRAMES[i];
  const b = KEYFRAMES[i + 1];
  const t = smooth(clamp01((p - a.p) / (b.p - a.p)));
  const out = {};
  for (const key of Object.keys(a)) out[key] = a[key] + (b[key] - a[key]) * t;
  return out;
}

// Resample a profile along a smooth curve so the turned surface has no visible facets.
// The centripetal curve follows tight corners without overshooting them.
const smoothProfile = (points, samples = 200) => new THREE.CatmullRomCurve3(
  points.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal',
).getSpacedPoints(samples).map(point => new THREE.Vector2(Math.max(0, point.x), point.y));

// Bottle profile (radius, height), 3.04 tall, centred at the origin later
// Keep the straight part of a smoothed profile exactly straight, so the label sits flush
const straighten = (profile, from, to, radius) => profile.map(point => (
  point.y > from && point.y < to ? new THREE.Vector2(radius, point.y) : point
));

const BOTTLE_PROFILE = straighten(smoothProfile([
  [0, 0], [0.36, 0], [0.405, 0.04], [0.42, 0.16], [0.42, 1.75], [0.405, 1.93],
  [0.34, 2.12], [0.22, 2.3], [0.145, 2.44], [0.13, 2.86], [0.155, 2.89], [0.155, 3.0], [0.13, 3.04],
]), 0.16, 1.75, 0.42);
const BOTTLE_WINE_PROFILE = straighten(smoothProfile([
  [0, 0.06], [0.385, 0.08], [0.395, 0.18], [0.395, 1.74], [0.38, 1.92], [0.32, 2.1],
  [0.2, 2.28], [0.12, 2.42], [0.11, 2.95], [0, 2.95],
]), 0.18, 1.74, 0.395);
const BOTTLE_OFFSET = -1.52;
const MOUTH = new THREE.Vector3(0, 3.04 + BOTTLE_OFFSET, 0);

// Wine glass, 2.12 tall, modelled as a solid with real wall thickness: up the outside,
// over a rounded rim and back down the inside, so it refracts and catches light like
// blown glass instead of looking like a single sheet.
const GLASS_OUTER = smoothProfile([
  [0, 0], [0.47, 0], [0.5, 0.01], [0.495, 0.028], [0.1, 0.06], [0.04, 0.12], [0.035, 0.9],
  [0.09, 0.99], [0.28, 1.08], [0.43, 1.3], [0.5, 1.58], [0.48, 1.86], [0.42, 2.12],
], 220);
const GLASS_RIM = [[0.417, 2.124], [0.413, 2.125], [0.41, 2.121]].map(([x, y]) => new THREE.Vector2(x, y));
const GLASS_INNER = smoothProfile([
  [0.409, 2.115], [0.468, 1.86], [0.488, 1.58], [0.418, 1.3], [0.268, 1.085], [0.1, 1.02], [0, 1.0],
], 160);
const GLASS_PROFILE = [...GLASS_OUTER, ...GLASS_RIM, ...GLASS_INNER];
const GLASS_WINE_PROFILE = [
  [0, 1.0], [0.265, 1.09], [0.415, 1.31], [0.482, 1.58], [0.462, 1.86], [0.405, 2.08],
];
const GLASS_OFFSET = -1.06;
const WINE_BOTTOM = 1.0;
const WINE_TOP = 1.98;

function glassRadiusAt(y) {
  for (let i = 0; i < GLASS_WINE_PROFILE.length - 1; i += 1) {
    const [r0, y0] = GLASS_WINE_PROFILE[i];
    const [r1, y1] = GLASS_WINE_PROFILE[i + 1];
    if (y >= y0 && y <= y1) return r0 + (r1 - r0) * ((y - y0) / (y1 - y0));
  }
  return 0;
}

// Sample points of the bottle interior, used to find the liquid's height range when tilted
const INTERIOR_POINTS = [
  [0.38, 0.1], [-0.38, 0.1], [0.38, 1.9], [-0.38, 1.9], [0.11, 2.95], [-0.11, 2.95],
].map(([x, y]) => [x, y + BOTTLE_OFFSET]);

const LABEL_ROWS = [
  ['Fixed acidity', '7.4 g/L'], ['Volatile acidity', '0.66 g/L'], ['Citric acid', '0.00 g/L'],
  ['Residual sugar', '1.8 g/L'], ['Chlorides', '0.075 g/L'], ['Free SO₂', '13 mg/L'],
  ['Total SO₂', '40 mg/L'], ['Density', '0.9978'], ['pH', '3.51'], ['Sulphates', '0.56 g/L'],
  ['Alcohol', '9.4 % vol'],
];

function drawLabel(ctx, rows) {
  const w = ctx.canvas.width / 2;
  const h = ctx.canvas.height / 2;
  ctx.fillStyle = '#efe5d3';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#8f6f3c';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, w - 56, h - 56);
  ctx.lineWidth = 1;
  ctx.strokeRect(40, 40, w - 80, h - 80);

  ctx.fillStyle = '#2e0912';
  ctx.textAlign = 'center';
  ctx.font = '500 22px Inter, sans-serif';
  ctx.fillText('C U V É E   N °  1 1', w / 2, 100);
  ctx.font = 'italic 400 96px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('VinoPredict', w / 2, 192);
  ctx.font = '500 18px Inter, sans-serif';
  ctx.fillStyle = '#74172c';
  ctx.fillText('R E A D   F R O M   C H E M I S T R Y', w / 2, 236);

  ctx.textAlign = 'left';
  const left = w / 2 - 300;
  const right = w / 2 + 300;
  LABEL_ROWS.slice(0, rows).forEach(([name, value], i) => {
    const y = 300 + i * 40;
    ctx.fillStyle = '#3d3731';
    ctx.font = '400 26px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(name, left, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#2e0912';
    ctx.font = '600 22px Inter, sans-serif';
    ctx.fillText(value, right, y);
    ctx.textAlign = 'left';
    ctx.strokeStyle = 'rgba(61,55,49,0.25)';
    ctx.beginPath();
    ctx.moveTo(left, y + 12);
    ctx.lineTo(right, y + 12);
    ctx.stroke();
  });
}

// Soft round contact shadow under the glass foot, so the glass sits on something
function createShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0, 'rgba(0,0,0,0.85)');
  gradient.addColorStop(0.35, 'rgba(0,0,0,0.55)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// A dark photo studio: tall soft boxes and a warm back light. Its reflections give the
// glass sharp, clean highlights instead of a grey haze.
function createStudio() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#060405');
  const panel = (width, height, color, strength, position, rotation) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(strength), side: THREE.DoubleSide }),
    );
    mesh.position.set(...position);
    mesh.rotation.set(...rotation);
    scene.add(mesh);
  };
  panel(1.4, 9, '#fff3e2', 4, [-5, 1, 2.5], [0, Math.PI / 2.6, 0]);
  panel(0.5, 9, '#ffffff', 3, [5, 0.5, 1.5], [0, -Math.PI / 2.4, 0]);
  panel(0.25, 9, '#ffffff', 2.5, [2.5, 0.5, 5], [0, -Math.PI / 8, 0]);
  panel(7, 2.5, '#fff6ec', 0.35, [0, 6, 0], [Math.PI / 2, 0, 0]);
  panel(5, 5, '#e8ddd0', 0.22, [1, 1, -7], [0, 0, 0]);
  panel(4, 4, '#b8304b', 0.5, [-4, -2, -6], [0, Math.PI / 6, 0]);
  return scene;
}

function Environment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const studio = createStudio();
    const env = pmrem.fromScene(studio, 0, 0.1, 50).texture;
    scene.environment = env;
    studio.traverse(object => {
      object.geometry?.dispose();
      object.material?.dispose();
    });
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

function Story({ progress, pointer }) {
  const world = useRef();
  const bottle = useRef();
  const glass = useRef();
  const stream = useRef();
  const surface = useRef();
  const state = useRef(null);
  const labelRows = useRef(-1);
  const { camera, size, gl } = useThree();

  const bottlePlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), []);
  const glassPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), []);

  const geometries = useMemo(() => ({
    bottle: new THREE.LatheGeometry(BOTTLE_PROFILE, 192),
    bottleWine: new THREE.LatheGeometry(BOTTLE_WINE_PROFILE, 128),
    label: new THREE.CylinderGeometry(0.4235, 0.4235, 0.95, 192, 1, true, -Math.PI * 0.42, Math.PI * 0.84),
    glass: new THREE.LatheGeometry(GLASS_PROFILE, 192),
    shadow: new THREE.PlaneGeometry(1.7, 1.7),
    glassWine: new THREE.LatheGeometry(smoothProfile(GLASS_WINE_PROFILE, 160), 160),
    surface: new THREE.CircleGeometry(1, 128),
    meniscus: new THREE.TorusGeometry(1, 0.007, 8, 160),
    stream: new THREE.CylinderGeometry(0.022, 0.03, 1, 16, 1, true).translate(0, -0.5, 0),
  }), []);

  const label = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 1536;
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = gl.capabilities.getMaxAnisotropy();
    return { ctx, texture };
  }, [gl]);

  const materials = useMemo(() => ({
    bottle: new THREE.MeshPhysicalMaterial({
      color: '#4d6b45', metalness: 0, roughness: 0.04, transmission: 0.8, thickness: 0.45,
      attenuationColor: new THREE.Color('#2c4426'), attenuationDistance: 0.9, ior: 1.52,
      clearcoat: 1, clearcoatRoughness: 0.02, specularIntensity: 1, envMapIntensity: 1.25,
    }),
    bottleWine: new THREE.MeshPhysicalMaterial({
      color: '#2a040c', roughness: 0.2, clearcoat: 0.6, envMapIntensity: 0.5,
      side: THREE.DoubleSide, clippingPlanes: [bottlePlane],
    }),
    label: new THREE.MeshPhysicalMaterial({ map: label.texture, roughness: 0.55, sheen: 0.3, envMapIntensity: 0.5 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: '#ffffff', metalness: 0, roughness: 0.015, transmission: 1, thickness: 0.035, ior: 1.5,
      specularIntensity: 1, specularColor: new THREE.Color('#ffffff'), envMapIntensity: 1.35,
      side: THREE.DoubleSide,
    }),
    shadow: new THREE.MeshBasicMaterial({
      map: createShadowTexture(), transparent: true, depthWrite: false, opacity: 0.55,
    }),
    // Lit ruby, so the wine stands apart from the clear, empty part of the bowl
    glassWine: new THREE.MeshPhysicalMaterial({
      color: '#6e0f25', emissive: '#4c0819', emissiveIntensity: 0.55, roughness: 0.15,
      clearcoat: 1, envMapIntensity: 0.35, side: THREE.DoubleSide, clippingPlanes: [glassPlane],
    }),
    stream: new THREE.MeshPhysicalMaterial({ color: '#6a0d22', roughness: 0.1, clearcoat: 1, envMapIntensity: 0.8 }),
    surface: new THREE.MeshPhysicalMaterial({
      color: '#3d0714', emissive: '#2c040e', emissiveIntensity: 0.5, roughness: 0.2,
      envMapIntensity: 0.12,
    }),
    // Thin bright line where the wine meets the glass, like a real meniscus
    meniscus: new THREE.MeshBasicMaterial({ color: '#e2a3b0', transparent: true, opacity: 0.55 }),
  }), [bottlePlane, glassPlane, label.texture]);

  useEffect(() => () => {
    Object.values(geometries).forEach(g => g.dispose());
    Object.values(materials).forEach(m => m.dispose());
    label.texture.dispose();
    materials.shadow.map.dispose();
  }, [geometries, materials, label]);

  useEffect(() => {
    // Redraw once the serif font is available
    document.fonts?.ready.then(() => { labelRows.current = -1; });
  }, []);

  const mouth = useMemo(() => new THREE.Vector3(), []);
  const surfaceWorld = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, delta) => {
    const p = clamp01(progress.get());
    const target = sample(p);
    // Narrow screens: pull the bottle towards the centre and keep the glass at the same
    // distance from it, so the pour still lands in the glass. Portrait screens also get a
    // smaller scene in the upper half, leaving room for the text below.
    const aspect = size.width / size.height;
    const portrait = aspect < 0.9;
    const squeeze = portrait ? 0.35 : Math.min(1, aspect / 1.5);
    const bottleX = target.bx * squeeze;
    target.gx = bottleX + (target.gx - target.bx);
    target.bx = bottleX;

    if (!state.current) state.current = { ...target };
    const s = state.current;
    const k = 1 - Math.exp(-delta * 5);
    for (const key of Object.keys(target)) s[key] += (target[key] - s[key]) * k;
    const worldScale = portrait ? 0.52 : 1;
    world.current.scale.setScalar(worldScale);
    const pourWeight = clamp01((p - 0.52) / 0.08) * (1 - clamp01((p - 0.86) / 0.06));
    const lift = portrait ? 1.42 - 0.6 * smooth(pourWeight) : 0;
    world.current.position.y += (lift - world.current.position.y) * k;

    const t = clock.getElapsedTime();
    const idle = Math.sin(t * 0.6) * 0.04;

    bottle.current.position.set(s.bx, s.by + idle, 0);
    bottle.current.rotation.set(0, s.spin + Math.sin(t * 0.25) * 0.12, s.tilt, 'ZYX');
    glass.current.position.set(s.gx, s.gy + idle * 0.5, 0.4);
    glass.current.scale.setScalar(s.gs);

    camera.position.x += (pointer.current.x * 0.35 - camera.position.x) * k;
    camera.position.y += (pointer.current.y * 0.25 - camera.position.y) * k;
    camera.position.z = s.cam;
    camera.lookAt(0, 0, 0);

    // Wine in the bottle: a horizontal cut between the lowest and highest interior points
    world.current.updateMatrixWorld();
    let minY = Infinity;
    let maxY = -Infinity;
    const tmp = mouth;
    for (const [x, y] of INTERIOR_POINTS) {
      tmp.set(x, y, 0).applyMatrix4(bottle.current.matrixWorld);
      minY = Math.min(minY, tmp.y);
      maxY = Math.max(maxY, tmp.y);
    }
    bottlePlane.constant = minY + (maxY - minY) * s.level;

    // Wine in the glass
    const levelLocal = WINE_BOTTOM + (WINE_TOP - WINE_BOTTOM) * s.fill;
    surfaceWorld.set(0, levelLocal + GLASS_OFFSET, 0).applyMatrix4(glass.current.matrixWorld);
    glassPlane.constant = surfaceWorld.y;
    surface.current.visible = s.fill > 0.01;
    surface.current.position.set(0, levelLocal, 0);
    surface.current.scale.setScalar(Math.max(glassRadiusAt(levelLocal) * 0.995, 0.001));

    // Pour stream from the bottle mouth to the wine surface
    mouth.copy(MOUTH).applyMatrix4(bottle.current.matrixWorld);
    const pouring = p > POUR_START && p < POUR_END && s.tilt < -1.7;
    const length = mouth.y - surfaceWorld.y;
    stream.current.visible = pouring && length > 0.05;
    if (stream.current.visible) {
      stream.current.position.set(mouth.x, mouth.y, mouth.z);
      const width = worldScale * (1 + Math.sin(t * 18) * 0.08);
      stream.current.scale.set(width, length, worldScale);
    }

    // Label rows appear one by one
    const rows = Math.round(clamp01((p - LABEL_START) / (LABEL_END - LABEL_START)) * LABEL_ROWS.length);
    if (rows !== labelRows.current) {
      labelRows.current = rows;
      drawLabel(label.ctx, rows);
      label.texture.needsUpdate = true;
    }
  });

  return (
    <>
      <group ref={world}>
      <group ref={bottle}>
        <group position={[0, BOTTLE_OFFSET, 0]}>
          <mesh geometry={geometries.bottleWine} material={materials.bottleWine} renderOrder={1} />
          <mesh geometry={geometries.bottle} material={materials.bottle} renderOrder={2} />
          <mesh geometry={geometries.label} material={materials.label} position={[0, 0.95, 0]} renderOrder={3} />
          <mesh position={[0, 2.98, 0]}>
            <cylinderGeometry args={[0.165, 0.165, 0.2, 48]} />
            <meshStandardMaterial color="#4f0f1e" roughness={0.35} metalness={0.4} />
          </mesh>
        </group>
      </group>

      <group ref={glass}>
        <group position={[0, GLASS_OFFSET, 0]}>
          <mesh geometry={geometries.glassWine} material={materials.glassWine} renderOrder={1} />
          <mesh ref={surface} geometry={geometries.surface} material={materials.surface}
            rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
            <mesh geometry={geometries.meniscus} material={materials.meniscus} renderOrder={1} />
          </mesh>
          <mesh geometry={geometries.glass} material={materials.glass} renderOrder={2} />
          <mesh geometry={geometries.shadow} material={materials.shadow}
            position={[0, -0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={0} />
        </group>
      </group>
      </group>

      <mesh ref={stream} geometry={geometries.stream} material={materials.stream} visible={false} />
    </>
  );
}

const BottleScene = ({ progress }) => {
  const pointer = useRef({ x: 0, y: 0 });
  const wrapper = useRef();
  const [active, setActive] = React.useState(true);

  useEffect(() => {
    const onMove = event => {
      pointer.current.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.y = -(event.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting));
    observer.observe(wrapper.current);
    return () => {
      window.removeEventListener('pointermove', onMove);
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={wrapper} className="absolute inset-0" aria-hidden="true">
      <Canvas
        frameloop={active ? 'always' : 'never'}
        dpr={[1, 2.5]}
        camera={{ position: [0, 0, 8.2], fov: 35 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          // An opaque background in the page colour: clear glass needs something solid
          // behind it to refract, otherwise its thin parts turn white
          gl.setClearColor('#0f0b0c', 1);
          gl.localClippingEnabled = true;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
        }}
      >
        <Environment />
        <ambientLight intensity={0.15} />
        <spotLight position={[-4, 6, 5]} angle={0.5} penumbra={0.8} intensity={60} color="#f2dcc0" />
        <pointLight position={[3, 1.5, -3]} intensity={25} color="#c9a66b" />
        <pointLight position={[-3, -2, -2]} intensity={18} color="#b8304b" />
        <Story progress={progress} pointer={pointer} />
      </Canvas>
    </div>
  );
};

export default BottleScene;
