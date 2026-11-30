import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createDynamicScreens } from './screen-textures.js';

const CAMERA_PRESETS = {
  studio: { pos: [-2.35, 2.05, 2.85], target: [0.05, 0.94, 0.05] },
  coder: { pos: [-1.38, 1.45, 1.62], target: [0.0, 1.02, 0.36] },
  monitors: { pos: [0.12, 1.38, 1.15], target: [0.0, 1.16, -0.34] },
  vision: { pos: [1.58, 1.32, 1.04], target: [0.78, 0.92, 0.16] },
  overview: { pos: [2.75, 2.52, 2.95], target: [0.12, 0.86, 0.05] }
};

function detectSoftwareWebGL() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createRadialShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 14, 128, 128, 122);
  g.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
  g.addColorStop(0.55, 'rgba(0, 0, 0, 0.25)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStudioFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0c111d';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle architectural tile grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.055)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  return tex;
}

function createWoodGrainTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#252124';
  ctx.fillRect(0, 0, 512, 256);
  for (let y = 0; y < 256; y += 2) {
    const shade = 34 + Math.sin(y * 0.14) * 5 + Math.cos(y * 0.04) * 4;
    ctx.fillStyle = `rgb(${shade + 6}, ${shade + 2}, ${shade + 1})`;
    ctx.fillRect(0, y, 512, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function initWorkstationScene(container, callbacks = {}) {
  const isSoftwareGl = detectSoftwareWebGL();

  const scene = new THREE.Scene();
  const bgHex = 0x090d16;
  scene.background = new THREE.Color(bgHex);
  scene.fog = new THREE.FogExp2(bgHex, 0.048);

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
  camera.position.set(...CAMERA_PRESETS.studio.pos);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance'
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  // Studio PMREM Environment Map on every device
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  pmremGenerator.dispose();

  // Controls
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...CAMERA_PRESETS.studio.target);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.minPolarAngle = 0.22;
  controls.minDistance = 1.3;
  controls.maxDistance = 7.5;
  controls.enablePan = false;
  controls.autoRotate = false;
  controls.autoRotateSpeed = 0.45;
  controls.update();

  // Lighting Rig (Warm key + Cool fill + Rim + Desk Lamp + Screen bounce)
  const hemiLight = new THREE.HemisphereLight(0x9ec5fe, 0x161b26, 0.65);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffe6cc, 1.35);
  keyLight.position.set(-3.4, 5.2, 3.6);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -3.2;
    keyLight.shadow.camera.right = 3.2;
    keyLight.shadow.camera.top = 3.2;
    keyLight.shadow.camera.bottom = -3.2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x6366f1, 0.9);
  rimLight.position.set(2.8, 3.2, -3.5);
  scene.add(rimLight);

  const screenBounceLight = new THREE.PointLight(0x38bdf8, 1.4, 4.5, 2);
  screenBounceLight.position.set(0, 1.18, 0.05);
  scene.add(screenBounceLight);

  const deskLampLight = new THREE.PointLight(0xffcb8c, 2.2, 4.2, 2);
  deskLampLight.position.set(-0.74, 1.16, 0.12);
  scene.add(deskLampLight);

  // Materials Library (varied roughness & metalness >= 0.25 between adjacent parts)
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const floorTex = createStudioFloorTexture();
  floorTex.anisotropy = maxAniso;
  const woodTex = createWoodGrainTexture();
  woodTex.anisotropy = maxAniso;
  const shadowTex = createRadialShadowTexture();

  const mats = {
    floor: new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.85,
      metalness: 0.08
    }),
    deskTop: new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.72,
      metalness: 0.06
    }),
    deskMat: new THREE.MeshStandardMaterial({
      color: 0x151926,
      roughness: 0.92,
      metalness: 0.02
    }),
    anodizedDark: new THREE.MeshStandardMaterial({
      color: 0x1c212e,
      roughness: 0.34,
      metalness: 0.82
    }),
    brushedAlum: new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.24,
      metalness: 0.9
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xd4a359,
      roughness: 0.26,
      metalness: 0.88
    }),
    monitorBezel: new THREE.MeshStandardMaterial({
      color: 0x111520,
      roughness: 0.42,
      metalness: 0.22
    }),
    chairFabric: new THREE.MeshStandardMaterial({
      color: 0x1e2436,
      roughness: 0.9,
      metalness: 0.04
    }),
    hoodie: new THREE.MeshStandardMaterial({
      color: 0x263252,
      roughness: 0.88,
      metalness: 0.04
    }),
    hoodieTrim: new THREE.MeshStandardMaterial({
      color: 0x3b4d7a,
      roughness: 0.78,
      metalness: 0.05
    }),
    jeans: new THREE.MeshStandardMaterial({
      color: 0x171d2c,
      roughness: 0.86,
      metalness: 0.02
    }),
    skin: new THREE.MeshStandardMaterial({
      color: 0xd69e7a,
      roughness: 0.56,
      metalness: 0.02
    }),
    hair: new THREE.MeshStandardMaterial({
      color: 0x141318,
      roughness: 0.78,
      metalness: 0.06
    }),
    sneaker: new THREE.MeshStandardMaterial({
      color: 0xdbe2f0,
      roughness: 0.62,
      metalness: 0.05
    }),
    ceramic: new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.18,
      metalness: 0.05
    }),
    coffee: new THREE.MeshStandardMaterial({
      color: 0x2a1810,
      roughness: 0.12,
      metalness: 0.05
    }),
    accentCyan: new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.5,
      roughness: 0.2,
      metalness: 0.1
    }),
    accentIndigo: new THREE.MeshStandardMaterial({
      color: 0x6366f1,
      emissive: 0x6366f1,
      emissiveIntensity: 1.3,
      roughness: 0.2,
      metalness: 0.1
    }),
    lampBulb: new THREE.MeshStandardMaterial({
      color: 0xfff1d6,
      emissive: 0xffc67d,
      emissiveIntensity: 2.2,
      roughness: 0.2
    }),
    glassPanel: new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8,
      roughness: 0.08,
      metalness: 0.1,
      transparent: true,
      opacity: 0.24,
      depthWrite: false
    })
  };

  // Studio Floor & Contact Grounding
  const floor = new THREE.Mesh(new THREE.CircleGeometry(18, 64), mats.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(2.15, 2.185, 72),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1
    })
  );
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.y = 0.004;
  scene.add(floorRing);

  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 2.9),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.set(0.12, 0.008, 0.15);
  scene.add(contactShadow);

  // Dynamic Screens
  const screens = createDynamicScreens(maxAniso);
  screens.update(0, true);

  // Interactive Hitboxes (Layer 1)
  const hitboxes = [];
  function registerHitbox(size, pos, rotY, meta) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(size[0], size[1], size[2]),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.rotation.y = rotY;
    mesh.layers.set(1);
    mesh.userData = meta;
    scene.add(mesh);
    hitboxes.push(mesh);
    return mesh;
  }

  // ==================== 1. PRECISION DESK ====================
  const DESK_TOP_Y = 0.76;
  const deskGroup = new THREE.Group();

  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.045, 0.96), mats.deskTop);
  deskTop.position.set(0, DESK_TOP_Y - 0.0225, -0.14);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  deskGroup.add(deskTop);

  // Beveled front accent trim
  const deskTrim = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.012, 0.014), mats.anodizedDark);
  deskTrim.position.set(0, DESK_TOP_Y - 0.04, 0.34);
  deskGroup.add(deskTrim);

  // Rear LED light bar
  const deskLed = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.01, 0.01), mats.accentIndigo);
  deskLed.position.set(0, DESK_TOP_Y - 0.022, -0.625);
  deskGroup.add(deskLed);

  // Dual T-frame legs flush on y = 0
  [-0.92, 0.92].forEach((x) => {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.035, 0.76), mats.anodizedDark);
    foot.position.set(x, 0.0175, -0.14);
    foot.castShadow = true;
    deskGroup.add(foot);

    const lowerLeg = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.42, 0.08), mats.anodizedDark);
    lowerLeg.position.set(x, 0.245, -0.14);
    lowerLeg.castShadow = true;
    deskGroup.add(lowerLeg);

    const upperLeg = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.32, 0.064), mats.brushedAlum);
    upperLeg.position.set(x, 0.57, -0.14);
    upperLeg.castShadow = true;
    deskGroup.add(upperLeg);
  });

  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.045, 0.05), mats.anodizedDark);
  crossbar.position.set(0, 0.62, -0.34);
  deskGroup.add(crossbar);

  // Desk mat (offset cleanly on Y to avoid Z-fighting)
  const deskMat = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.008, 0.44), mats.deskMat);
  deskMat.position.set(0.02, DESK_TOP_Y + 0.004, 0.06);
  deskMat.receiveShadow = true;
  deskGroup.add(deskMat);

  scene.add(deskGroup);

  // ==================== 2. TRIPLE MONITORS ====================
  const monitorGroup = new THREE.Group();

  // Shared VESA mount pole clamped to back of desk
  const vesaClamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.12), mats.anodizedDark);
  vesaClamp.position.set(0, DESK_TOP_Y + 0.03, -0.54);
  monitorGroup.add(vesaClamp);

  const vesaPole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.56, 16), mats.brushedAlum);
  vesaPole.position.set(0, DESK_TOP_Y + 0.31, -0.54);
  monitorGroup.add(vesaPole);

  const vesaCross = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.028, 0.03), mats.anodizedDark);
  vesaCross.position.set(0, 1.18, -0.50);
  monitorGroup.add(vesaCross);

  function buildMonitor(w, h, tex, pos, rotY, rotX = 0) {
    const mGroup = new THREE.Group();
    mGroup.position.set(...pos);
    mGroup.rotation.set(rotX, rotY, 0);

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h + 0.04, 0.032), mats.monitorBezel);
    chassis.castShadow = true;
    mGroup.add(chassis);

    const backPlate = new THREE.Mesh(new THREE.BoxGeometry(w * 0.45, h * 0.45, 0.025), mats.anodizedDark);
    backPlate.position.z = -0.024;
    mGroup.add(backPlate);

    const screenMat = new THREE.MeshBasicMaterial({ map: tex });
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), screenMat);
    screen.position.z = 0.0175;
    mGroup.add(screen);

    const chinAccent = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.005, 0.004), mats.accentCyan);
    chinAccent.position.set(0, -(h * 0.5 + 0.01), 0.017);
    mGroup.add(chinAccent);

    monitorGroup.add(mGroup);
    return mGroup;
  }

  buildMonitor(0.96, 0.48, screens.centerTex, [0, 1.18, -0.37], 0, 0.03);
  buildMonitor(0.38, 0.58, screens.leftTex, [-0.72, 1.22, -0.22], 0.42, 0.02);
  buildMonitor(0.54, 0.36, screens.rightTex, [0.75, 1.17, -0.23], -0.40, 0.02);

  scene.add(monitorGroup);

  registerHitbox([1.02, 0.54, 0.14], [0, 1.18, -0.37], 0, {
    id: 'center-monitor',
    label: 'Center Display — Open Projects',
    action: 'projects'
  });
  registerHitbox([0.44, 0.64, 0.14], [-0.72, 1.22, -0.22], 0.42, {
    id: 'left-monitor',
    label: 'Code Screen — Open Skills',
    action: 'skills'
  });
  registerHitbox([0.60, 0.42, 0.14], [0.75, 1.17, -0.23], -0.40, {
    id: 'right-monitor',
    label: 'Telemetry Screen — Open Experience',
    action: 'experience'
  });

  // ==================== 3. MECHANICAL KEYBOARD & MOUSE ====================
  const keyboardGroup = new THREE.Group();
  keyboardGroup.position.set(-0.06, DESK_TOP_Y + 0.014, 0.06);
  keyboardGroup.rotation.x = 0.06;

  const kbChassis = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.018, 0.135), mats.anodizedDark);
  kbChassis.castShadow = true;
  keyboardGroup.add(kbChassis);

  const kbUnderglow = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.004, 0.12), mats.accentIndigo);
  kbUnderglow.position.y = 0.0095;
  keyboardGroup.add(kbUnderglow);

  // InstancedMesh 60 keycaps
  const keyGeo = new THREE.BoxGeometry(0.021, 0.012, 0.021);
  const keyMat = new THREE.MeshStandardMaterial({ color: 0x262f45, roughness: 0.55, metalness: 0.1 });
  const keyCols = 14;
  const keyRows = 4;
  const totalKeys = keyCols * keyRows;
  const keyInstanced = new THREE.InstancedMesh(keyGeo, keyMat, totalKeys);
  const keyBasePositions = [];
  const dummy = new THREE.Object3D();
  let ki = 0;
  for (let r = 0; r < keyRows; r++) {
    for (let c = 0; c < keyCols; c++) {
      const kx = -0.162 + c * 0.0248;
      const kz = -0.042 + r * 0.027;
      keyBasePositions.push({ x: kx, y: 0.014, z: kz });
      dummy.position.set(kx, 0.014, kz);
      dummy.updateMatrix();
      keyInstanced.setMatrixAt(ki, dummy.matrix);
      ki++;
    }
  }
  keyInstanced.instanceMatrix.needsUpdate = true;
  keyInstanced.computeBoundingSphere();
  keyboardGroup.add(keyInstanced);
  scene.add(keyboardGroup);

  // Coiled keyboard cable (TubeGeometry)
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.06, DESK_TOP_Y + 0.014, -0.01),
    new THREE.Vector3(-0.06, DESK_TOP_Y + 0.016, -0.14),
    new THREE.Vector3(0.04, DESK_TOP_Y + 0.016, -0.22),
    new THREE.Vector3(0.04, DESK_TOP_Y + 0.012, -0.42)
  ]);
  const cableMesh = new THREE.Mesh(
    new THREE.TubeGeometry(cableCurve, 24, 0.005, 8, false),
    mats.anodizedDark
  );
  scene.add(cableMesh);

  // Wireless Mouse
  const mouseGroup = new THREE.Group();
  mouseGroup.position.set(0.28, DESK_TOP_Y + 0.018, 0.08);
  const mouseBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.044, 16, 12),
    mats.anodizedDark
  );
  mouseBody.scale.set(0.75, 0.42, 1.32);
  mouseBody.castShadow = true;
  mouseGroup.add(mouseBody);
  const scrollWheel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.005, 0.005, 0.012, 10),
    mats.brushedAlum
  );
  scrollWheel.rotation.z = Math.PI / 2;
  scrollWheel.position.set(0, 0.014, -0.022);
  mouseGroup.add(scrollWheel);
  scene.add(mouseGroup);

  // ==================== 4. GENICAM INDUSTRIAL VISION RIG ====================
  const visionRig = new THREE.Group();
  visionRig.position.set(0.78, DESK_TOP_Y, 0.16);

  const stageBase = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.018, 0.24), mats.anodizedDark);
  stageBase.position.y = 0.009;
  stageBase.castShadow = true;
  stageBase.receiveShadow = true;
  visionRig.add(stageBase);

  // Machined metallic inspection target part
  const partSample = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.022, 0.09), mats.brushedAlum);
  partSample.position.set(0, 0.029, 0.02);
  partSample.castShadow = true;
  visionRig.add(partSample);

  const partBore = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.024, 16), mats.anodizedDark);
  partBore.position.set(0.02, 0.03, 0.02);
  visionRig.add(partBore);

  // Gantry column & cantilever arm
  const rigPost = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.34, 14), mats.brushedAlum);
  rigPost.position.set(0, 0.18, -0.08);
  rigPost.castShadow = true;
  visionRig.add(rigPost);

  const rigArm = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.024, 0.13), mats.anodizedDark);
  rigArm.position.set(0, 0.33, -0.025);
  visionRig.add(rigArm);

  // GenICam camera housing & optical lens barrel
  const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.072, 0.068), mats.anodizedDark);
  camBody.position.set(0, 0.295, 0.02);
  camBody.castShadow = true;
  visionRig.add(camBody);

  const camLens = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.048, 20), mats.brushedAlum);
  camLens.position.set(0, 0.24, 0.02);
  visionRig.add(camLens);

  const ringLight = new THREE.Mesh(
    new THREE.TorusGeometry(0.038, 0.006, 10, 24),
    mats.accentCyan
  );
  ringLight.rotation.x = Math.PI / 2;
  ringLight.position.set(0, 0.214, 0.02);
  visionRig.add(ringLight);

  // Animated laser scan sheet
  const scanBeam = new THREE.Mesh(
    new THREE.PlaneGeometry(0.14, 0.18),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  scanBeam.position.set(0, 0.125, 0.02);
  visionRig.add(scanBeam);

  scene.add(visionRig);

  registerHitbox([0.32, 0.38, 0.28], [0.78, DESK_TOP_Y + 0.19, 0.16], 0, {
    id: 'vision-rig',
    label: 'GenICam Vision Rig — Toggle Defect Scan',
    action: 'scan'
  });

  // ==================== 5. ARCHITECTURAL DESK LAMP & COFFEE MUG ====================
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-0.86, DESK_TOP_Y, 0.14);

  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.082, 0.018, 24), mats.anodizedDark);
  lampBase.position.y = 0.009;
  lampBase.castShadow = true;
  lampGroup.add(lampBase);

  const lampArm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.30, 12), mats.brass);
  lampArm1.position.set(-0.04, 0.15, -0.02);
  lampArm1.rotation.z = 0.26;
  lampGroup.add(lampArm1);

  const lampArm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.26, 12), mats.brass);
  lampArm2.position.set(0.04, 0.35, -0.01);
  lampArm2.rotation.z = -0.78;
  lampGroup.add(lampArm2);

  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.085, 0.11, 24, 1, true),
    mats.anodizedDark
  );
  lampShade.position.set(0.14, 0.40, 0);
  lampShade.rotation.z = -0.35;
  lampShade.material = mats.anodizedDark.clone();
  lampShade.material.side = THREE.DoubleSide;
  lampGroup.add(lampShade);

  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 14, 14), mats.lampBulb);
  lampBulb.position.set(0.13, 0.38, 0);
  lampGroup.add(lampBulb);
  scene.add(lampGroup);

  registerHitbox([0.28, 0.46, 0.22], [-0.80, DESK_TOP_Y + 0.23, 0.14], 0, {
    id: 'desk-lamp',
    label: 'Studio Lamp — Toggle Lighting',
    action: 'lamp'
  });

  // Lathe-turned Ceramic Coffee Mug
  const mugGroup = new THREE.Group();
  mugGroup.position.set(-0.54, DESK_TOP_Y, 0.17);
  const mugPoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.032, 0.0),
    new THREE.Vector2(0.036, 0.085),
    new THREE.Vector2(0.031, 0.088),
    new THREE.Vector2(0.028, 0.012),
    new THREE.Vector2(0.0, 0.012)
  ];
  const mugMesh = new THREE.Mesh(new THREE.LatheGeometry(mugPoints, 20), mats.ceramic);
  mugMesh.castShadow = true;
  mugGroup.add(mugMesh);

  const mugHandle = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.0055, 8, 16, Math.PI), mats.ceramic);
  mugHandle.rotation.z = -Math.PI / 2;
  mugHandle.position.set(0.034, 0.046, 0);
  mugGroup.add(mugHandle);

  const coffeeTop = new THREE.Mesh(new THREE.CircleGeometry(0.03, 16), mats.coffee);
  coffeeTop.rotation.x = -Math.PI / 2;
  coffeeTop.position.y = 0.074;
  mugGroup.add(coffeeTop);

  // Steam wisps
  const steamWisps = [];
  const steamGeo = new THREE.SphereGeometry(0.012, 8, 8);
  for (let i = 0; i < 4; i++) {
    const wisp = new THREE.Mesh(
      steamGeo,
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.18, depthWrite: false })
    );
    wisp.userData = { offset: i * 0.25 };
    mugGroup.add(wisp);
    steamWisps.push(wisp);
  }
  scene.add(mugGroup);

  // ==================== 6. AI WORKSTATION PC TOWER ====================
  const pcGroup = new THREE.Group();
  pcGroup.position.set(1.32, 0, -0.18);

  // 4 rubber feet resting flush on y = 0
  [
    [-0.1, -0.2],
    [0.1, -0.2],
    [-0.1, 0.2],
    [0.1, 0.2]
  ].forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.02, 12), mats.monitorBezel);
    foot.position.set(fx, 0.01, fz);
    pcGroup.add(foot);
  });

  // Main chassis frame (open on -X side for glass view)
  const pcBack = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.56, 0.52), mats.anodizedDark);
  pcBack.position.set(0.115, 0.30, 0);
  pcBack.castShadow = true;
  pcGroup.add(pcBack);

  const pcTop = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.52), mats.anodizedDark);
  pcTop.position.set(0, 0.565, 0);
  pcTop.castShadow = true;
  pcGroup.add(pcTop);

  const pcBottom = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.52), mats.anodizedDark);
  pcBottom.position.set(0, 0.04, 0);
  pcGroup.add(pcBottom);

  const pcRear = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.52, 0.025), mats.anodizedDark);
  pcRear.position.set(0, 0.30, -0.248);
  pcGroup.add(pcRear);

  const pcFront = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.52, 0.025), mats.anodizedDark);
  pcFront.position.set(0, 0.30, 0.248);
  pcGroup.add(pcFront);

  // Dual GPU cards inside tower
  [0.24, 0.35].forEach((gy) => {
    const gpu = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.042, 0.28), mats.monitorBezel);
    gpu.position.set(0.02, gy, -0.02);
    pcGroup.add(gpu);
    const gpuStrip = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.01, 0.24), mats.accentCyan);
    gpuStrip.position.set(-0.052, gy, -0.02);
    pcGroup.add(gpuStrip);
  });

  // 3 Spinning Front Intake Fans
  const pcFans = [];
  for (let i = 0; i < 3; i++) {
    const fanHub = new THREE.Group();
    fanHub.position.set(0, 0.16 + i * 0.14, 0.23);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.006, 8, 20), mats.accentIndigo);
    fanHub.add(ring);
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.014, 0.006), mats.brushedAlum);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.09, 0.006), mats.brushedAlum);
    fanHub.add(blade1, blade2);
    pcGroup.add(fanHub);
    pcFans.push(fanHub);
  }

  // Tempered glass left panel
  const pcGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.50, 0.51), mats.glassPanel);
  pcGlass.rotation.y = -Math.PI / 2;
  pcGlass.position.set(-0.128, 0.30, 0);
  pcGlass.renderOrder = 3;
  pcGroup.add(pcGlass);

  scene.add(pcGroup);

  registerHitbox([0.32, 0.62, 0.56], [1.32, 0.31, -0.18], 0, {
    id: 'pc-tower',
    label: 'GPU Workstation — Toggle Turbo Mode',
    action: 'turbo'
  });

  // ==================== 7. ERGONOMIC CHAIR & ARTICULATED 3D CODER ====================
  const coderStation = new THREE.Group();
  coderStation.position.set(0, 0, 0.64);

  // Chair Base (5-star casters grounded at y = 0)
  const chairGroup = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.026, 0.28), mats.anodizedDark);
    leg.position.set(Math.sin(a) * 0.14, 0.055, Math.cos(a) * 0.14);
    leg.rotation.y = a;
    chairGroup.add(leg);

    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.024, 12), mats.monitorBezel);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(Math.sin(a) * 0.26, 0.024, Math.cos(a) * 0.26);
    chairGroup.add(wheel);
  }

  const gasLift = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.36, 16), mats.brushedAlum);
  gasLift.position.y = 0.24;
  chairGroup.add(gasLift);

  const seatCushion = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.075, 0.48), mats.chairFabric);
  seatCushion.position.set(0, 0.45, 0);
  seatCushion.castShadow = true;
  chairGroup.add(seatCushion);

  const spineBar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.56, 0.038), mats.anodizedDark);
  spineBar.position.set(0, 0.72, 0.23);
  spineBar.rotation.x = 0.08;
  chairGroup.add(spineBar);

  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.05), mats.chairFabric);
  backrest.position.set(0, 0.77, 0.205);
  backrest.rotation.x = 0.08;
  backrest.castShadow = true;
  chairGroup.add(backrest);

  const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.13, 0.055), mats.chairFabric);
  headrest.position.set(0, 1.12, 0.235);
  headrest.rotation.x = -0.06;
  chairGroup.add(headrest);

  // Armrests
  [-0.275, 0.275].forEach((ax) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.20, 0.035), mats.anodizedDark);
    post.position.set(ax, 0.55, 0.02);
    chairGroup.add(post);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.026, 0.26), mats.monitorBezel);
    pad.position.set(ax, 0.655, -0.02);
    chairGroup.add(pad);
  });

  coderStation.add(chairGroup);

  // Articulated 3D Coder Character (seated, facing -Z toward monitors)
  const coderGroup = new THREE.Group();

  // Pelvis & Seated Legs
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.24), mats.jeans);
  pelvis.position.set(0, 0.53, -0.02);
  coderGroup.add(pelvis);

  [-0.105, 0.105].forEach((lx) => {
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.26, 8, 12), mats.jeans);
    thigh.rotation.x = Math.PI / 2;
    thigh.position.set(lx, 0.54, -0.22);
    thigh.castShadow = true;
    coderGroup.add(thigh);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.32, 8, 12), mats.jeans);
    shin.position.set(lx, 0.28, -0.36);
    shin.rotation.x = -0.08;
    shin.castShadow = true;
    coderGroup.add(shin);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.068, 0.20), mats.sneaker);
    shoe.position.set(lx, 0.04, -0.42);
    shoe.castShadow = true;
    coderGroup.add(shoe);
  });

  // Upper Body Pivot (for subtle breathing & lean)
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.58, 0.0);
  torsoPivot.rotation.x = -0.10;

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.165, 0.26, 10, 18), mats.hoodie);
  torso.scale.set(1.18, 1.0, 0.78);
  torso.position.set(0, 0.24, 0);
  torso.castShadow = true;
  torsoPivot.add(torso);

  // Folded hoodie collar behind neck
  const hoodCollar = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.036, 10, 20), mats.hoodieTrim);
  hoodCollar.rotation.x = Math.PI / 2 + 0.15;
  hoodCollar.position.set(0, 0.43, 0.03);
  torsoPivot.add(hoodCollar);

  // Neck & Articulated Head Group
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.46, -0.01);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.08, 14), mats.skin);
  neck.position.y = 0.03;
  headPivot.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.118, 22, 20), mats.skin);
  head.scale.set(0.92, 1.06, 0.96);
  head.position.set(0, 0.145, -0.01);
  head.castShadow = true;
  headPivot.add(head);

  // Styled Hair Silhouette
  const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.123, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58), mats.hair);
  hairTop.scale.set(0.95, 1.06, 1.0);
  hairTop.position.set(0, 0.155, 0.002);
  headPivot.add(hairTop);

  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.12, 0.08), mats.hair);
  hairBack.position.set(0, 0.14, 0.072);
  headPivot.add(hairBack);

  const hairFringe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.036, 0.05), mats.hair);
  hairFringe.position.set(0.01, 0.23, -0.095);
  hairFringe.rotation.z = -0.08;
  headPivot.add(hairFringe);

  // Eyeglasses (facing -Z)
  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.155, -0.118);
  [-0.044, 0.044].forEach((gx) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.004, 8, 20), mats.anodizedDark);
    rim.position.x = gx;
    glassesGroup.add(rim);
  });
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.005, 0.005), mats.anodizedDark);
  glassesGroup.add(bridge);
  headPivot.add(glassesGroup);

  // Over-Ear Studio Headphones
  const headband = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.014, 10, 26, Math.PI), mats.anodizedDark);
  headband.position.set(0, 0.155, 0.0);
  headPivot.add(headband);

  [-0.122, 0.122].forEach((hx) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.048, 0.036, 18), mats.anodizedDark);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(hx, 0.145, 0.0);
    headPivot.add(cup);

    const cupGlow = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.004, 8, 20), mats.accentCyan);
    cupGlow.rotation.y = Math.PI / 2;
    cupGlow.position.set(hx + (hx > 0 ? 0.019 : -0.019), 0.145, 0.0);
    headPivot.add(cupGlow);
  });

  torsoPivot.add(headPivot);

  // Articulated Left & Right Arms reaching toward keyboard & mouse
  function buildArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.215, 0.37, -0.02);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.20, 8, 12), mats.hoodie);
    upperArm.position.set(0, -0.12, -0.05);
    upperArm.rotation.x = 0.42;
    upperArm.rotation.z = -side * 0.14;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const elbow = new THREE.Group();
    elbow.position.set(side * 0.025, -0.22, -0.14);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.21, 8, 12), mats.hoodieTrim);
    forearm.rotation.x = Math.PI / 2 - 0.18;
    forearm.rotation.z = side * 0.22;
    forearm.position.set(-side * 0.045, 0.02, -0.14);
    forearm.castShadow = true;
    elbow.add(forearm);

    const hand = new THREE.Group();
    hand.position.set(-side * 0.095, 0.045, -0.29);

    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.022, 0.075), mats.skin);
    hand.add(palm);

    // Subtle fingers
    for (let f = -1; f <= 1; f++) {
      const finger = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.042), mats.skin);
      finger.position.set(f * 0.02, -0.004, -0.048);
      finger.rotation.x = 0.32;
      hand.add(finger);
    }

    elbow.add(hand);
    shoulder.add(elbow);
    torsoPivot.add(shoulder);
    return { shoulder, elbow, hand };
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  coderGroup.add(torsoPivot);
  coderStation.add(coderGroup);
  scene.add(coderStation);

  registerHitbox([0.62, 1.25, 0.72], [0, 0.68, 0.64], 0, {
    id: 'coder',
    label: 'Sumit Yadav — Focus Portrait View',
    action: 'coder'
  });

  // ==================== 8. AMBIENT NEURAL NETWORK CONSTELLATION ====================
  const nodeCount = 44;
  const nodeGeo = new THREE.OctahedronGeometry(0.042, 0);
  const nodeMat = new THREE.MeshStandardMaterial({
    color: 0x818cf8,
    emissive: 0x4f46e5,
    emissiveIntensity: 0.7,
    roughness: 0.3,
    metalness: 0.5
  });
  const neuralNodes = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
  const nodeMeta = [];
  for (let i = 0; i < nodeCount; i++) {
    const angle = -Math.PI * 0.85 + (i / (nodeCount - 1)) * Math.PI * 1.7;
    const radius = 3.2 + (i % 3) * 0.85;
    const x = Math.sin(angle) * radius;
    const z = -Math.cos(angle) * radius - 0.6;
    const y = 0.65 + ((i * 37) % 100) / 42;
    nodeMeta.push({ x, y, z, phase: i * 0.43 });
    dummy.position.set(x, y, z);
    dummy.scale.setScalar(0.85 + (i % 3) * 0.18);
    dummy.updateMatrix();
    neuralNodes.setMatrixAt(i, dummy.matrix);
  }
  neuralNodes.instanceMatrix.needsUpdate = true;
  neuralNodes.frustumCulled = false;
  neuralNodes.computeBoundingSphere();
  scene.add(neuralNodes);

  // Subtle connecting lines between nearby constellation nodes
  const linePositions = [];
  for (let i = 0; i < nodeCount; i++) {
    for (let j = i + 1; j < nodeCount; j++) {
      const a = nodeMeta[i];
      const b = nodeMeta[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
      if (d < 1.55) {
        linePositions.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  const neuralLines = new THREE.LineSegments(
    lineGeo,
    new THREE.LineBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.16 })
  );
  scene.add(neuralLines);

  // ==================== INTERACTION & ANIMATION STATE ====================
  let lampOn = true;
  let scanOn = true;
  let turboOn = false;
  let autoRotate = false;
  let activePreset = 'studio';

  // Camera transition state (smoothly damped, canceled immediately on user OrbitControls 'start')
  let isTransitioning = false;
  const targetCamPos = new THREE.Vector3(...CAMERA_PRESETS.studio.pos);
  const targetLookAt = new THREE.Vector3(...CAMERA_PRESETS.studio.target);

  controls.addEventListener('start', () => {
    isTransitioning = false;
    if (autoRotate) {
      autoRotate = false;
      controls.autoRotate = false;
      callbacks.onStateChange?.({ autoRotate: false });
    }
  });

  function setCameraPreset(name) {
    const preset = CAMERA_PRESETS[name];
    if (!preset) return;
    activePreset = name;
    targetCamPos.set(...preset.pos);
    targetLookAt.set(...preset.target);
    isTransitioning = true;
    callbacks.onStateChange?.({ preset: name });
  }

  function toggleLamp() {
    lampOn = !lampOn;
    deskLampLight.intensity = lampOn ? 2.2 : 0;
    mats.lampBulb.emissiveIntensity = lampOn ? 2.2 : 0.05;
    callbacks.onStateChange?.({ lampOn });
  }

  function toggleScan() {
    scanOn = !scanOn;
    scanBeam.visible = scanOn;
    screens.setScanActive(scanOn);
    if (scanOn) {
      screens.setMode('vision');
      callbacks.onStateChange?.({ screenMode: 'vision' });
    }
    callbacks.onStateChange?.({ scanOn });
  }

  function toggleTurbo() {
    turboOn = !turboOn;
    mats.accentIndigo.emissiveIntensity = turboOn ? 2.4 : 1.3;
    callbacks.onStateChange?.({ turboOn });
  }

  function toggleAutoRotate() {
    autoRotate = !autoRotate;
    controls.autoRotate = autoRotate && !isSoftwareGl;
    isTransitioning = false;
    callbacks.onStateChange?.({ autoRotate });
  }

  function setScreenMode(mode) {
    screens.setMode(mode);
    callbacks.onStateChange?.({ screenMode: mode });
  }

  // Throttled Raycasting on Layer 1
  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(1);
  const pointer = new THREE.Vector2();
  let lastMoveTime = 0;
  let hoveredHit = null;
  let pointerDownPos = { x: 0, y: 0 };

  function updatePointer(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  function onPointerMove(event) {
    const now = performance.now();
    if (now - lastMoveTime < 45) return;
    lastMoveTime = now;
    updatePointer(event);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(hitboxes, false);
    const nextHit = hits.length > 0 ? hits[0].object.userData : null;
    if (nextHit?.id !== hoveredHit?.id) {
      hoveredHit = nextHit;
      renderer.domElement.style.cursor = hoveredHit ? 'pointer' : 'grab';
      callbacks.onHover?.(hoveredHit);
    }
  }

  function onPointerDown(event) {
    pointerDownPos = { x: event.clientX, y: event.clientY };
  }

  function onPointerUp(event) {
    const dist = Math.hypot(event.clientX - pointerDownPos.x, event.clientY - pointerDownPos.y);
    if (dist > 6) return; // User was orbiting, not clicking
    updatePointer(event);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(hitboxes, false);
    if (hits.length === 0) return;
    const meta = hits[0].object.userData;
    if (meta.action === 'lamp') {
      toggleLamp();
    } else if (meta.action === 'scan') {
      toggleScan();
      setCameraPreset('vision');
    } else if (meta.action === 'turbo') {
      toggleTurbo();
    } else if (meta.action === 'coder') {
      setCameraPreset('coder');
    } else if (meta.action === 'projects' || meta.action === 'skills' || meta.action === 'experience') {
      setCameraPreset('monitors');
      callbacks.onSelectSection?.(meta.action);
    }
  }

  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);

  // WebGL context loss safety
  function onContextLost(e) {
    e.preventDefault();
    cancelLoop();
  }
  function onContextRestored() {
    startLoop();
  }
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

  // Resize handler
  function onResize() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', onResize);

  // Pre-warm shaders on hardware GPUs
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // ==================== ANIMATION LOOP (WITH SOFTWARE WEBGL PACING) ====================
  const clock = new THREE.Clock();
  const _keyDummy = new THREE.Object3D();
  let frameId = 0;
  let disposed = false;

  function afterDraw(cb) {
    const gl = renderer.getContext();
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function cancelLoop() {
    cancelAnimationFrame(frameId);
    clearTimeout(frameId);
  }

  function tick() {
    if (disposed) return;

    const delta = Math.min(clock.getDelta(), 0.1);
    const t = clock.getElapsedTime();
    const speedMult = turboOn ? 1.85 : 1.0;

    // 1. Smooth camera preset transitions
    if (isTransitioning) {
      const lambda = 5.5;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamPos.x, lambda, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamPos.y, lambda, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamPos.z, lambda, delta);
      controls.target.x = THREE.MathUtils.damp(controls.target.x, targetLookAt.x, lambda, delta);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, targetLookAt.y, lambda, delta);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, targetLookAt.z, lambda, delta);

      if (
        camera.position.distanceTo(targetCamPos) < 0.015 &&
        controls.target.distanceTo(targetLookAt) < 0.015
      ) {
        isTransitioning = false;
      }
    }
    controls.update();

    // 2. Coder breathing, head glance across monitors, and active typing kinematics
    torsoPivot.rotation.x = -0.10 + Math.sin(t * 1.6) * 0.018;
    const glanceWave = Math.sin(t * 0.42);
    headPivot.rotation.y = glanceWave * 0.24;
    headPivot.rotation.x = 0.05 + Math.sin(t * 1.1) * 0.035;

    // Left hand typing rhythm
    const lType = Math.sin(t * 11 * speedMult);
    leftArm.elbow.rotation.x = lType * 0.045;
    leftArm.hand.position.y = 0.045 + Math.abs(lType) * 0.014;
    leftArm.hand.position.x = 0.095 + Math.sin(t * 2.1 * speedMult) * 0.025;

    // Right hand alternates between typing and moving the mouse
    const mouseCycle = Math.sin(t * 0.55);
    if (mouseCycle > 0.45) {
      rightArm.hand.position.x = THREE.MathUtils.damp(rightArm.hand.position.x, -0.02, 7, delta);
      rightArm.hand.position.y = 0.045;
      mouseGroup.position.x = 0.28 + Math.sin(t * 3.2) * 0.018;
      mouseGroup.position.z = 0.08 + Math.cos(t * 2.6) * 0.014;
    } else {
      const rType = Math.cos(t * 12.5 * speedMult);
      rightArm.hand.position.x = THREE.MathUtils.damp(rightArm.hand.position.x, -0.095, 7, delta);
      rightArm.elbow.rotation.x = rType * 0.045;
      rightArm.hand.position.y = 0.045 + Math.abs(rType) * 0.014;
    }

    // Animate mechanical keycaps depressing in sync with typing
    const activeKeyA = Math.floor(t * 10 * speedMult) % totalKeys;
    const activeKeyB = (activeKeyA + 19) % totalKeys;
    for (let i = 0; i < totalKeys; i++) {
      const bp = keyBasePositions[i];
      const press = i === activeKeyA || i === activeKeyB ? -0.0045 : 0;
      _keyDummy.position.set(bp.x, bp.y + press, bp.z);
      _keyDummy.updateMatrix();
      keyInstanced.setMatrixAt(i, _keyDummy.matrix);
    }
    keyInstanced.instanceMatrix.needsUpdate = true;

    // 3. PC Tower GPU Fans spin
    const fanSpeed = (turboOn ? 14 : 6) * delta;
    for (let i = 0; i < pcFans.length; i++) {
      pcFans[i].rotation.z -= fanSpeed;
    }

    // 4. GenICam Vision Rig laser sweep
    if (scanOn) {
      scanBeam.position.z = 0.02 + Math.sin(t * 2.6) * 0.045;
      scanBeam.material.opacity = 0.16 + Math.abs(Math.cos(t * 2.6)) * 0.16;
    }

    // 5. Coffee steam rising gently
    for (let i = 0; i < steamWisps.length; i++) {
      const wisp = steamWisps[i];
      const phase = (t * 0.28 + wisp.userData.offset) % 1;
      wisp.position.set(
        Math.sin(t * 1.5 + i) * 0.012,
        0.09 + phase * 0.14,
        Math.cos(t * 1.3 + i) * 0.01
      );
      wisp.scale.setScalar(0.5 + phase * 1.4);
      wisp.material.opacity = Math.sin(phase * Math.PI) * 0.16;
    }

    // 6. Subtle floating motion on background neural nodes
    for (let i = 0; i < nodeCount; i++) {
      const nm = nodeMeta[i];
      _keyDummy.position.set(nm.x, nm.y + Math.sin(t * 0.7 + nm.phase) * 0.08, nm.z);
      _keyDummy.rotation.set(t * 0.25 + nm.phase, t * 0.35, 0);
      _keyDummy.scale.setScalar(0.85 + (i % 3) * 0.16);
      _keyDummy.updateMatrix();
      neuralNodes.setMatrixAt(i, _keyDummy.matrix);
    }
    neuralNodes.instanceMatrix.needsUpdate = true;

    // 7. Update live 2D Canvas screen textures (throttled internally to ~12Hz)
    screens.update(t);

    renderer.render(scene, camera);

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }
  }

  function startLoop() {
    cancelLoop();
    clock.start();
    tick();
  }

  startLoop();

  return {
    setCameraPreset,
    toggleLamp,
    toggleScan,
    toggleTurbo,
    toggleAutoRotate,
    setScreenMode,
    getState() {
      return {
        preset: activePreset,
        lampOn,
        scanOn,
        turboOn,
        autoRotate,
        screenMode: screens.getMode()
      };
    },
    dispose() {
      disposed = true;
      cancelLoop();
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      screens.dispose();
      floorTex.dispose();
      woodTex.dispose();
      shadowTex.dispose();
      renderer.dispose();
    }
  };
}
