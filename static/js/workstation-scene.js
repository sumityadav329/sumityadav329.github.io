import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createDynamicScreens } from './screen-textures.js';

// Scroll-driven isometric & cinematic camera path (Hero hold sweeps 0.0 -> 0.22, then glides across sections)
const SCROLL_KEYFRAMES = [
  { t: 0.0, pos: [-2.45, 2.05, 2.75], target: [-0.46, 0.94, 0.08] },
  { t: 0.14, pos: [-1.55, 1.72, 2.32], target: [-0.12, 0.98, 0.20] },
  { t: 0.28, pos: [1.65, 1.74, 2.25], target: [0.12, 0.96, 0.14] },
  { t: 0.56, pos: [2.45, 2.15, 2.15], target: [0.05, 0.90, 0.04] },
  { t: 0.80, pos: [2.85, 2.82, 2.95], target: [-0.06, 0.78, 0.06] },
  { t: 1.0, pos: [-0.65, 1.88, 3.30], target: [0.0, 0.92, 0.0] }
];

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

function createSoftShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 18, 128, 128, 122);
  g.addColorStop(0, 'rgba(92, 54, 34, 0.34)');
  g.addColorStop(0.55, 'rgba(92, 54, 34, 0.14)');
  g.addColorStop(1, 'rgba(92, 54, 34, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWarmFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#efe6da';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle architectural tile grid
  ctx.strokeStyle = 'rgba(120, 96, 76, 0.11)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 64) {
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
  tex.repeat.set(7, 7);
  return tex;
}

function createOakWoodTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#c89b6e';
  ctx.fillRect(0, 0, 512, 256);
  for (let y = 0; y < 256; y += 2) {
    const n = Math.sin(y * 0.14) * 8 + Math.cos(y * 0.045) * 6;
    ctx.fillStyle = `rgb(${198 + n}, ${152 + n * 0.8}, ${108 + n * 0.6})`;
    ctx.fillRect(0, y, 512, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function initWorkstationScene(container) {
  const isSoftwareGl = detectSoftwareWebGL();
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const scene = new THREE.Scene();
  const bgHex = 0xf2e9dd;
  scene.background = new THREE.Color(bgHex);
  scene.fog = new THREE.FogExp2(bgHex, 0.042);

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 75);
  camera.position.set(...SCROLL_KEYFRAMES[0].pos);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance'
  });
  renderer.setSize(width, height);
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  // Studio Environment Reflections
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;
  pmremGenerator.dispose();

  // Warm Sunlit Studio Lighting (Warm Sun Key + Cool Sky Hemisphere + Soft Warm Bounce)
  const hemiLight = new THREE.HemisphereLight(0xfff7ed, 0xd6b89c, 0.92);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff1d6, 1.85);
  sunLight.position.set(-4.2, 6.8, 4.4);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 16;
    sunLight.shadow.camera.left = -3.8;
    sunLight.shadow.camera.right = 3.8;
    sunLight.shadow.camera.top = 3.8;
    sunLight.shadow.camera.bottom = -3.8;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
  }
  scene.add(sunLight);

  const rimLight = new THREE.DirectionalLight(0xffe0c2, 0.55);
  rimLight.position.set(3.5, 3.2, -3.5);
  scene.add(rimLight);

  const deskLampLight = new THREE.PointLight(0xffb86c, 1.15, 3.2, 2);
  deskLampLight.position.set(-0.74, 1.16, 0.12);
  scene.add(deskLampLight);

  // Tactile Matte + Metallic Diorama Materials
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const floorTex = createWarmFloorTexture();
  floorTex.anisotropy = maxAniso;
  const oakTex = createOakWoodTexture();
  oakTex.anisotropy = maxAniso;
  const shadowTex = createSoftShadowTexture();

  const mats = {
    floor: new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.92, metalness: 0.02 }),
    rug: new THREE.MeshStandardMaterial({ color: 0xe3d4c2, roughness: 0.95, metalness: 0.0 }),
    deskTop: new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.62, metalness: 0.04 }),
    deskMat: new THREE.MeshStandardMaterial({ color: 0x2a2725, roughness: 0.92, metalness: 0.02 }),
    charcoalMetal: new THREE.MeshStandardMaterial({ color: 0x2c2927, roughness: 0.36, metalness: 0.72 }),
    brushedAlum: new THREE.MeshStandardMaterial({ color: 0xd6d3cd, roughness: 0.26, metalness: 0.85 }),
    terracotta: new THREE.MeshStandardMaterial({ color: 0xd45b32, roughness: 0.68, metalness: 0.05 }),
    sage: new THREE.MeshStandardMaterial({ color: 0x5c7c66, roughness: 0.78, metalness: 0.02 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xd49b54, roughness: 0.28, metalness: 0.86 }),
    monitorBezel: new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.44, metalness: 0.18 }),
    chairFabric: new THREE.MeshStandardMaterial({ color: 0x3a3634, roughness: 0.9, metalness: 0.02 }),
    hoodie: new THREE.MeshStandardMaterial({ color: 0x2f3b4c, roughness: 0.88, metalness: 0.02 }),
    hoodieTrim: new THREE.MeshStandardMaterial({ color: 0x45556c, roughness: 0.8, metalness: 0.02 }),
    jeans: new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.88, metalness: 0.02 }),
    skin: new THREE.MeshStandardMaterial({ color: 0xd89d76, roughness: 0.58, metalness: 0.02 }),
    hair: new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.78, metalness: 0.04 }),
    sneaker: new THREE.MeshStandardMaterial({ color: 0xf7f3ec, roughness: 0.66, metalness: 0.02 }),
    ceramic: new THREE.MeshStandardMaterial({ color: 0xfbf8f3, roughness: 0.22, metalness: 0.04 }),
    coffee: new THREE.MeshStandardMaterial({ color: 0x3b2216, roughness: 0.14, metalness: 0.04 }),
    lampBulb: new THREE.MeshStandardMaterial({
      color: 0xfff5e0,
      emissive: 0xffc67d,
      emissiveIntensity: 1.8,
      roughness: 0.2
    }),
    glassPanel: new THREE.MeshPhysicalMaterial({
      color: 0x1c1917,
      roughness: 0.1,
      metalness: 0.08,
      transparent: true,
      opacity: 0.22,
      depthWrite: false
    })
  };

  // ==================== STUDIO FLOOR & WOVEN RUG ====================
  const floor = new THREE.Mesh(new THREE.CircleGeometry(22, 64), mats.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Tactile woven studio mat under the workstation
  const studioRug = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.016, 2.35), mats.rug);
  studioRug.position.set(0.18, 0.008, 0.12);
  studioRug.receiveShadow = true;
  scene.add(studioRug);

  const rugBorder = new THREE.Mesh(new THREE.BoxGeometry(3.41, 0.012, 2.41), mats.terracotta);
  rugBorder.position.set(0.18, 0.006, 0.12);
  rugBorder.receiveShadow = true;
  scene.add(rugBorder);

  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 2.7),
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.85
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.set(0.14, 0.018, 0.14);
  scene.add(contactShadow);

  // Aesthetic Screens
  const screens = createDynamicScreens(maxAniso);
  screens.update(0, true);

  // ==================== 1. WARM OAK ARCHITECTURAL DESK ====================
  const DESK_TOP_Y = 0.76;
  const deskGroup = new THREE.Group();

  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.048, 0.96), mats.deskTop);
  deskTop.position.set(0, DESK_TOP_Y - 0.024, -0.14);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  deskGroup.add(deskTop);

  [-0.92, 0.92].forEach((x) => {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.035, 0.76), mats.charcoalMetal);
    foot.position.set(x, 0.033, -0.14);
    foot.castShadow = true;
    deskGroup.add(foot);

    const lowerLeg = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.42, 0.08), mats.charcoalMetal);
    lowerLeg.position.set(x, 0.26, -0.14);
    lowerLeg.castShadow = true;
    deskGroup.add(lowerLeg);

    const upperLeg = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.30, 0.062), mats.brushedAlum);
    upperLeg.position.set(x, 0.58, -0.14);
    upperLeg.castShadow = true;
    deskGroup.add(upperLeg);
  });

  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.045, 0.05), mats.charcoalMetal);
  crossbar.position.set(0, 0.62, -0.34);
  deskGroup.add(crossbar);

  const deskMat = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.008, 0.44), mats.deskMat);
  deskMat.position.set(0.02, DESK_TOP_Y + 0.004, 0.06);
  deskMat.receiveShadow = true;
  deskGroup.add(deskMat);

  scene.add(deskGroup);

  // ==================== 2. TRIPLE MONITORS ====================
  const monitorGroup = new THREE.Group();

  const vesaClamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.12), mats.charcoalMetal);
  vesaClamp.position.set(0, DESK_TOP_Y + 0.03, -0.54);
  monitorGroup.add(vesaClamp);

  const vesaPole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.56, 16), mats.brushedAlum);
  vesaPole.position.set(0, DESK_TOP_Y + 0.31, -0.54);
  monitorGroup.add(vesaPole);

  const vesaCross = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.028, 0.03), mats.charcoalMetal);
  vesaCross.position.set(0, 1.18, -0.50);
  monitorGroup.add(vesaCross);

  function buildMonitor(w, h, tex, pos, rotY, rotX = 0) {
    const mGroup = new THREE.Group();
    mGroup.position.set(...pos);
    mGroup.rotation.set(rotX, rotY, 0);

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h + 0.04, 0.032), mats.monitorBezel);
    chassis.castShadow = true;
    mGroup.add(chassis);

    const backPlate = new THREE.Mesh(new THREE.BoxGeometry(w * 0.45, h * 0.45, 0.025), mats.charcoalMetal);
    backPlate.position.z = -0.024;
    mGroup.add(backPlate);

    const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
    screen.position.z = 0.0175;
    mGroup.add(screen);

    monitorGroup.add(mGroup);
  }

  buildMonitor(0.96, 0.48, screens.centerTex, [0, 1.18, -0.37], 0, 0.03);
  buildMonitor(0.38, 0.58, screens.leftTex, [-0.72, 1.22, -0.22], 0.42, 0.02);
  buildMonitor(0.54, 0.36, screens.rightTex, [0.75, 1.17, -0.23], -0.40, 0.02);

  scene.add(monitorGroup);

  // ==================== 3. MECHANICAL KEYBOARD & MOUSE ====================
  const keyboardGroup = new THREE.Group();
  keyboardGroup.position.set(-0.06, DESK_TOP_Y + 0.014, 0.06);
  keyboardGroup.rotation.x = 0.06;

  const kbChassis = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.018, 0.135), mats.brushedAlum);
  kbChassis.castShadow = true;
  keyboardGroup.add(kbChassis);

  const keyGeo = new THREE.BoxGeometry(0.021, 0.012, 0.021);
  const keyMat = new THREE.MeshStandardMaterial({ color: 0xf5efe6, roughness: 0.6, metalness: 0.05 });
  const keyCols = 14;
  const keyRows = 4;
  const totalKeys = keyCols * keyRows;
  const keyInstanced = new THREE.InstancedMesh(keyGeo, keyMat, totalKeys);
  const keyBasePositions = [];
  const dummy = new THREE.Object3D();
  const accentColor = new THREE.Color(0xd45b32);
  const baseKeyColor = new THREE.Color(0xf5efe6);
  let ki = 0;
  for (let r = 0; r < keyRows; r++) {
    for (let c = 0; c < keyCols; c++) {
      const kx = -0.162 + c * 0.0248;
      const kz = -0.042 + r * 0.027;
      keyBasePositions.push({ x: kx, y: 0.014, z: kz });
      dummy.position.set(kx, 0.014, kz);
      dummy.updateMatrix();
      keyInstanced.setMatrixAt(ki, dummy.matrix);
      keyInstanced.setColorAt(ki, (r === 0 && c === 0) || (r === 2 && c === 13) ? accentColor : baseKeyColor);
      ki++;
    }
  }
  keyInstanced.instanceMatrix.needsUpdate = true;
  if (keyInstanced.instanceColor) keyInstanced.instanceColor.needsUpdate = true;
  keyInstanced.computeBoundingSphere();
  keyboardGroup.add(keyInstanced);
  scene.add(keyboardGroup);

  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.06, DESK_TOP_Y + 0.014, -0.01),
    new THREE.Vector3(-0.06, DESK_TOP_Y + 0.016, -0.14),
    new THREE.Vector3(0.04, DESK_TOP_Y + 0.016, -0.22),
    new THREE.Vector3(0.04, DESK_TOP_Y + 0.012, -0.42)
  ]);
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(cableCurve, 24, 0.005, 8, false), mats.terracotta));

  const mouseGroup = new THREE.Group();
  mouseGroup.position.set(0.28, DESK_TOP_Y + 0.018, 0.08);
  const mouseBody = new THREE.Mesh(new THREE.SphereGeometry(0.044, 16, 12), mats.ceramic);
  mouseBody.scale.set(0.75, 0.42, 1.32);
  mouseBody.castShadow = true;
  mouseGroup.add(mouseBody);
  scene.add(mouseGroup);

  // ==================== 4. MINIATURE VISION CAMERA RIG & POTTED PLANT ====================
  const visionRig = new THREE.Group();
  visionRig.position.set(0.78, DESK_TOP_Y, 0.16);

  const stageBase = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.018, 0.24), mats.charcoalMetal);
  stageBase.position.y = 0.009;
  stageBase.castShadow = true;
  visionRig.add(stageBase);

  const partSample = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.085), mats.brushedAlum);
  partSample.position.set(0, 0.029, 0.02);
  partSample.castShadow = true;
  visionRig.add(partSample);

  const rigPost = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.34, 14), mats.brushedAlum);
  rigPost.position.set(0, 0.18, -0.08);
  visionRig.add(rigPost);

  const rigArm = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.024, 0.13), mats.charcoalMetal);
  rigArm.position.set(0, 0.33, -0.025);
  visionRig.add(rigArm);

  const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.072, 0.068), mats.charcoalMetal);
  camBody.position.set(0, 0.295, 0.02);
  visionRig.add(camBody);

  const camLens = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.048, 20), mats.brushedAlum);
  camLens.position.set(0, 0.24, 0.02);
  visionRig.add(camLens);

  const ringLight = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.0055, 10, 24), mats.terracotta);
  ringLight.rotation.x = Math.PI / 2;
  ringLight.position.set(0, 0.214, 0.02);
  visionRig.add(ringLight);
  scene.add(visionRig);

  // Tactile Terracotta Floor Plant beside left desk leg
  const plantGroup = new THREE.Group();
  plantGroup.position.set(-1.32, 0.016, -0.26);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.115, 0.28, 20), mats.terracotta);
  pot.position.y = 0.14;
  pot.castShadow = true;
  plantGroup.add(pot);
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.02, 18), mats.coffee);
  soil.position.y = 0.275;
  plantGroup.add(soil);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.22 + (i % 2) * 0.08, 6, 10), mats.sage);
    leaf.position.set(Math.cos(a) * 0.06, 0.40, Math.sin(a) * 0.06);
    leaf.rotation.z = -Math.cos(a) * 0.34;
    leaf.rotation.x = Math.sin(a) * 0.34;
    leaf.castShadow = true;
    plantGroup.add(leaf);
  }
  scene.add(plantGroup);

  // ==================== 5. BRASS DESK LAMP & COFFEE MUG ====================
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-0.86, DESK_TOP_Y, 0.14);

  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.082, 0.018, 24), mats.terracotta);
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

  const shadeMat = mats.terracotta.clone();
  shadeMat.side = THREE.DoubleSide;
  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.11, 24, 1, true), shadeMat);
  lampShade.position.set(0.14, 0.40, 0);
  lampShade.rotation.z = -0.35;
  lampShade.castShadow = true;
  lampGroup.add(lampShade);

  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 14, 14), mats.lampBulb);
  lampBulb.position.set(0.13, 0.38, 0);
  lampGroup.add(lampBulb);
  scene.add(lampGroup);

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

  const steamWisps = [];
  const steamGeo = new THREE.SphereGeometry(0.012, 8, 8);
  for (let i = 0; i < 4; i++) {
    const wisp = new THREE.Mesh(
      steamGeo,
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25, depthWrite: false })
    );
    wisp.userData = { offset: i * 0.25 };
    mugGroup.add(wisp);
    steamWisps.push(wisp);
  }
  scene.add(mugGroup);

  // ==================== 6. WORKSTATION PC TOWER ====================
  const pcGroup = new THREE.Group();
  pcGroup.position.set(1.32, 0.016, -0.18);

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

  const pcBack = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.56, 0.52), mats.charcoalMetal);
  pcBack.position.set(0.115, 0.30, 0);
  pcBack.castShadow = true;
  pcGroup.add(pcBack);

  const pcTop = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.52), mats.charcoalMetal);
  pcTop.position.set(0, 0.565, 0);
  pcTop.castShadow = true;
  pcGroup.add(pcTop);

  const pcBottom = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.52), mats.charcoalMetal);
  pcBottom.position.set(0, 0.04, 0);
  pcGroup.add(pcBottom);

  const pcRear = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.52, 0.025), mats.charcoalMetal);
  pcRear.position.set(0, 0.30, -0.248);
  pcGroup.add(pcRear);

  const pcFront = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.52, 0.025), mats.charcoalMetal);
  pcFront.position.set(0, 0.30, 0.248);
  pcGroup.add(pcFront);

  [0.24, 0.35].forEach((gy) => {
    const gpu = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.042, 0.28), mats.monitorBezel);
    gpu.position.set(0.02, gy, -0.02);
    pcGroup.add(gpu);
    const gpuStrip = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.009, 0.24), mats.terracotta);
    gpuStrip.position.set(-0.052, gy, -0.02);
    pcGroup.add(gpuStrip);
  });

  const pcFans = [];
  for (let i = 0; i < 3; i++) {
    const fanHub = new THREE.Group();
    fanHub.position.set(0, 0.16 + i * 0.14, 0.23);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.005, 8, 20), mats.brushedAlum);
    fanHub.add(ring);
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.014, 0.006), mats.brushedAlum);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.09, 0.006), mats.brushedAlum);
    fanHub.add(blade1, blade2);
    pcGroup.add(fanHub);
    pcFans.push(fanHub);
  }

  const pcGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.50, 0.51), mats.glassPanel);
  pcGlass.rotation.y = -Math.PI / 2;
  pcGlass.position.set(-0.128, 0.30, 0);
  pcGlass.renderOrder = 3;
  pcGroup.add(pcGlass);

  scene.add(pcGroup);

  // ==================== 7. ERGONOMIC CHAIR & ARTICULATED 3D CODER ====================
  const coderStation = new THREE.Group();
  coderStation.position.set(0, 0.016, 0.64);

  const chairGroup = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.026, 0.28), mats.charcoalMetal);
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

  const spineBar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.56, 0.038), mats.charcoalMetal);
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

  [-0.275, 0.275].forEach((ax) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.20, 0.035), mats.charcoalMetal);
    post.position.set(ax, 0.55, 0.02);
    chairGroup.add(post);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.026, 0.26), mats.monitorBezel);
    pad.position.set(ax, 0.655, -0.02);
    chairGroup.add(pad);
  });

  coderStation.add(chairGroup);

  const coderGroup = new THREE.Group();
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

  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 0.58, 0.0);
  torsoPivot.rotation.x = -0.10;

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.165, 0.26, 10, 18), mats.hoodie);
  torso.scale.set(1.18, 1.0, 0.78);
  torso.position.set(0, 0.24, 0);
  torso.castShadow = true;
  torsoPivot.add(torso);

  const hoodCollar = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.036, 10, 20), mats.hoodieTrim);
  hoodCollar.rotation.x = Math.PI / 2 + 0.15;
  hoodCollar.position.set(0, 0.43, 0.03);
  torsoPivot.add(hoodCollar);

  [-0.042, 0.042].forEach((dx) => {
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.12, 8), mats.ceramic);
    string.position.set(dx, 0.34, -0.132);
    torsoPivot.add(string);
  });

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

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.032, 8), mats.skin);
  nose.rotation.x = -Math.PI / 2;
  nose.position.set(0, 0.142, -0.122);
  headPivot.add(nose);

  [-0.038, 0.038].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.01, 10, 10), mats.hair);
    eye.position.set(ex, 0.158, -0.11);
    headPivot.add(eye);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.006, 0.008), mats.hair);
    brow.position.set(ex, 0.178, -0.112);
    headPivot.add(brow);
  });

  const hairTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.123, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
    mats.hair
  );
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

  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.155, -0.118);
  [-0.044, 0.044].forEach((gx) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.004, 8, 20), mats.charcoalMetal);
    rim.position.x = gx;
    glassesGroup.add(rim);
  });
  glassesGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.004, 0.004), mats.charcoalMetal));
  headPivot.add(glassesGroup);

  const headband = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.014, 10, 26, Math.PI), mats.terracotta);
  headband.position.set(0, 0.155, 0.0);
  headPivot.add(headband);

  [-0.122, 0.122].forEach((hx) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.048, 0.036, 18), mats.charcoalMetal);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(hx, 0.145, 0.0);
    headPivot.add(cup);

    const cupTrim = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.004, 8, 20), mats.terracotta);
    cupTrim.rotation.y = Math.PI / 2;
    cupTrim.position.set(hx + (hx > 0 ? 0.019 : -0.019), 0.145, 0.0);
    headPivot.add(cupTrim);
  });

  torsoPivot.add(headPivot);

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
    hand.add(new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.022, 0.075), mats.skin));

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

  // ==================== 8. TACTILE ARCHITECTURAL DIORAMA BLOCKS ====================
  // Subtle geometric studio props around perimeter (Bruno Simon-inspired playful architectural balance)
  const decorGroup = new THREE.Group();
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.04, 0.24), mats.deskTop);
  shelf.position.set(-0.2, 0.56, -1.55);
  shelf.castShadow = true;
  decorGroup.add(shelf);

  const pedestalA = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.56, 0.32), mats.ceramic);
  pedestalA.position.set(-1.65, 0.28, -1.25);
  pedestalA.castShadow = true;
  pedestalA.receiveShadow = true;
  decorGroup.add(pedestalA);

  const sculptureSphere = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14, 1), mats.terracotta);
  sculptureSphere.position.set(-1.65, 0.72, -1.25);
  sculptureSphere.castShadow = true;
  decorGroup.add(sculptureSphere);

  const pedestalB = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.38, 20), mats.ceramic);
  pedestalB.position.set(1.75, 0.19, -1.15);
  pedestalB.castShadow = true;
  decorGroup.add(pedestalB);

  const sculptureTorus = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.04, 12, 24), mats.sage);
  sculptureTorus.position.set(1.75, 0.52, -1.15);
  sculptureTorus.rotation.x = Math.PI * 0.35;
  sculptureTorus.castShadow = true;
  decorGroup.add(sculptureTorus);

  scene.add(decorGroup);

  // ==================== SCROLL & PARALLAX CHOREOGRAPHY ====================
  let scrollProgress = 0;
  let pointerX = 0;
  let pointerY = 0;

  const desiredPos = new THREE.Vector3(...SCROLL_KEYFRAMES[0].pos);
  const desiredTarget = new THREE.Vector3(...SCROLL_KEYFRAMES[0].target);
  const currentTarget = new THREE.Vector3(...SCROLL_KEYFRAMES[0].target);

  function evaluateScrollPose(progress) {
    const p = THREE.MathUtils.clamp(progress, 0, 1);
    let a = SCROLL_KEYFRAMES[0];
    let b = SCROLL_KEYFRAMES[SCROLL_KEYFRAMES.length - 1];
    for (let i = 0; i < SCROLL_KEYFRAMES.length - 1; i++) {
      if (p >= SCROLL_KEYFRAMES[i].t && p <= SCROLL_KEYFRAMES[i + 1].t) {
        a = SCROLL_KEYFRAMES[i];
        b = SCROLL_KEYFRAMES[i + 1];
        break;
      }
    }
    const span = Math.max(0.0001, b.t - a.t);
    const local = THREE.MathUtils.smoothstep((p - a.t) / span, 0, 1);

    const mobileShift = window.innerWidth < 960 ? 0.48 : 0;

    desiredPos.set(
      THREE.MathUtils.lerp(a.pos[0], b.pos[0], local) + pointerX * 0.24,
      THREE.MathUtils.lerp(a.pos[1], b.pos[1], local) - pointerY * 0.12,
      THREE.MathUtils.lerp(a.pos[2], b.pos[2], local)
    );
    desiredTarget.set(
      THREE.MathUtils.lerp(a.target[0] + mobileShift, b.target[0], local),
      THREE.MathUtils.lerp(a.target[1], b.target[1], local),
      THREE.MathUtils.lerp(a.target[2], b.target[2], local)
    );
  }

  function onPointerMove(e) {
    if (prefersReducedMotion) return;
    pointerX = (e.clientX / window.innerWidth) * 2 - 1;
    pointerY = (e.clientY / window.innerHeight) * 2 - 1;
  }
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  function onResize() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', onResize);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // ==================== ANIMATION LOOP ====================
  const clock = new THREE.Clock();
  const _animDummy = new THREE.Object3D();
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

  function onContextLost(e) {
    e.preventDefault();
    cancelLoop();
  }
  function onContextRestored() {
    startLoop();
  }
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

  function tick() {
    if (disposed) return;
    const delta = Math.min(clock.getDelta(), 0.1);
    const t = prefersReducedMotion ? 0 : clock.getElapsedTime();

    evaluateScrollPose(scrollProgress);
    const lambda = 4.5;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPos.x, lambda, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPos.y, lambda, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPos.z, lambda, delta);
    currentTarget.x = THREE.MathUtils.damp(currentTarget.x, desiredTarget.x, lambda, delta);
    currentTarget.y = THREE.MathUtils.damp(currentTarget.y, desiredTarget.y, lambda, delta);
    currentTarget.z = THREE.MathUtils.damp(currentTarget.z, desiredTarget.z, lambda, delta);
    camera.lookAt(currentTarget);

    // Coder breathing, glancing & typing
    torsoPivot.rotation.x = -0.10 + Math.sin(t * 1.5) * 0.016;
    headPivot.rotation.y = Math.sin(t * 0.44) * 0.22;
    headPivot.rotation.x = 0.05 + Math.sin(t * 1.05) * 0.03;

    const lType = Math.sin(t * 10.5);
    leftArm.elbow.rotation.x = lType * 0.04;
    leftArm.hand.position.y = 0.045 + Math.abs(lType) * 0.012;
    leftArm.hand.position.x = 0.095 + Math.sin(t * 1.9) * 0.022;

    const mouseCycle = Math.sin(t * 0.5);
    if (mouseCycle > 0.45) {
      rightArm.hand.position.x = THREE.MathUtils.damp(rightArm.hand.position.x, -0.02, 7, delta);
      rightArm.hand.position.y = 0.045;
      mouseGroup.position.x = 0.28 + Math.sin(t * 3.0) * 0.016;
      mouseGroup.position.z = 0.08 + Math.cos(t * 2.4) * 0.012;
    } else {
      const rType = Math.cos(t * 11.8);
      rightArm.hand.position.x = THREE.MathUtils.damp(rightArm.hand.position.x, -0.095, 7, delta);
      rightArm.elbow.rotation.x = rType * 0.04;
      rightArm.hand.position.y = 0.045 + Math.abs(rType) * 0.012;
    }

    const activeKeyA = Math.floor(t * 9) % totalKeys;
    const activeKeyB = (activeKeyA + 17) % totalKeys;
    for (let i = 0; i < totalKeys; i++) {
      const bp = keyBasePositions[i];
      const press = i === activeKeyA || i === activeKeyB ? -0.004 : 0;
      _animDummy.position.set(bp.x, bp.y + press, bp.z);
      _animDummy.updateMatrix();
      keyInstanced.setMatrixAt(i, _animDummy.matrix);
    }
    keyInstanced.instanceMatrix.needsUpdate = true;

    // Gentle secondary motion on sculptures, fans & coffee steam
    sculptureSphere.rotation.y = t * 0.35;
    sculptureSphere.position.y = 0.72 + Math.sin(t * 1.2) * 0.025;
    sculptureTorus.rotation.z = t * 0.4;

    for (let i = 0; i < pcFans.length; i++) {
      pcFans[i].rotation.z -= 5.2 * delta;
    }

    for (let i = 0; i < steamWisps.length; i++) {
      const wisp = steamWisps[i];
      const phase = (t * 0.26 + wisp.userData.offset) % 1;
      wisp.position.set(Math.sin(t * 1.4 + i) * 0.01, 0.09 + phase * 0.13, Math.cos(t * 1.2 + i) * 0.01);
      wisp.scale.setScalar(0.5 + phase * 1.3);
      wisp.material.opacity = Math.sin(phase * Math.PI) * 0.22;
    }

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
    setScrollProgress(val) {
      scrollProgress = THREE.MathUtils.clamp(val, 0, 1);
    },
    dispose() {
      disposed = true;
      cancelLoop();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      screens.dispose();
      floorTex.dispose();
      oakTex.dispose();
      shadowTex.dispose();
      renderer.dispose();
    }
  };
}
