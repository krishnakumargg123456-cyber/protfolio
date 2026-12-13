import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { CONTAINER_DIMS, ContainerSpec, DEPOT_COLORS } from './depotConfig';

export interface BuiltContainer {
  spec: ContainerSpec;
  group: THREE.Group;
  leftDoor: THREE.Group;
  rightDoor: THREE.Group;
  labelMat: THREE.MeshBasicMaterial;
  refreshLabel: () => void;
  hitMeshes: THREE.Object3D[];
  L: number;
  H: number;
  D: number;
  T: number;
  F: number;
  homePos: THREE.Vector3;
  homeQuat: THREE.Quaternion;
  homeEuler: THREE.Euler;
}

export interface BuiltCrane {
  rail: THREE.Mesh;
  bolts: THREE.InstancedMesh;
  trolley: THREE.Group;
  cable: THREE.Mesh;
  spreader: THREE.Group;
  disposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[] };
}

function createCorrugationNormalCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 4;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const img = ctx.createImageData(64, 4);
  for (let x = 0; x < 64; x++) {
    const u = x / 64;
    const nx = Math.cos(Math.PI * 2 * u) * 0.62;
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
    const r = Math.round((nx * 0.5 + 0.5) * 255);
    const g = 128;
    const b = Math.round((nz * 0.5 + 0.5) * 255);
    for (let y = 0; y < 4; y++) {
      const idx = (y * 64 + x) * 4;
      img.data[idx] = r;
      img.data[idx + 1] = g;
      img.data[idx + 2] = b;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

function drawLabelCanvas(
  canvas: HTMLCanvasElement,
  label: string,
  ink: string
) {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, w, h);
  const lines = label.split('\n');
  const isTwo = lines.length > 1;
  let fontSize = Math.round(h * (isTwo ? 0.27 : 0.3));
  const lineHeightFactor = 0.9;
  const maxWidth = w * 0.82;
  const xStart = w * 0.075;

  const extCtx = ctx as CanvasRenderingContext2D & { fontStretch?: string };
  if ('fontStretch' in extCtx) {
    extCtx.fontStretch = 'expanded';
  }

  const setFont = (sz: number) => {
    ctx.font = `900 ${sz}px "Archivo X", sans-serif`;
  };

  setFont(fontSize);
  let widest = 0;
  for (const ln of lines) {
    widest = Math.max(widest, ctx.measureText(ln).width);
  }
  if (widest > maxWidth && widest > 0) {
    fontSize = Math.floor(fontSize * (maxWidth / widest));
    setFont(fontSize);
  }

  ctx.fillStyle = ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  const lineStep = fontSize * lineHeightFactor;
  const totalBlock = lineStep * (lines.length - 1);
  const firstY = h / 2 - totalBlock / 2;

  lines.forEach((ln, idx) => {
    ctx.fillText(ln, xStart, firstY + idx * lineStep);
  });
}

function createLabelTexture(
  label: string,
  ink: string,
  panelW: number,
  panelH: number,
  maxAnisotropy: number
): { tex: THREE.CanvasTexture; refresh: () => void } {
  const canvas = document.createElement('canvas');
  const w = 1024;
  const h = Math.max(256, Math.round((w * panelH) / panelW));
  canvas.width = w;
  canvas.height = h;
  drawLabelCanvas(canvas, label, ink);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return {
    tex,
    refresh: () => {
      drawLabelCanvas(canvas, label, ink);
      tex.needsUpdate = true;
    },
  };
}

export class DepotMaterialLibrary {
  private normalCanvas: HTMLCanvasElement;
  private cache = new Map<string, THREE.MeshStandardMaterial>();
  private textures: THREE.Texture[] = [];
  private geometries: THREE.BufferGeometry[] = [];
  private materials: THREE.Material[] = [];

  constructor(private maxAnisotropy: number) {
    this.normalCanvas = createCorrugationNormalCanvas();
  }

  getCorrugatedMaterial(colorHex: string, faceLength: number, rotated = false): THREE.MeshStandardMaterial {
    const ridges = Math.max(1, Math.round(faceLength / 10));
    const key = `${colorHex}_${ridges}_${rotated ? 'r' : 'n'}`;
    const existing = this.cache.get(key);
    if (existing) return existing;

    const normalMap = new THREE.CanvasTexture(this.normalCanvas);
    normalMap.wrapS = THREE.RepeatWrapping;
    normalMap.wrapT = THREE.RepeatWrapping;
    if (rotated) {
      normalMap.center.set(0.5, 0.5);
      normalMap.rotation = Math.PI / 2;
    }
    normalMap.repeat.set(ridges, 1);
    normalMap.anisotropy = this.maxAnisotropy;
    normalMap.needsUpdate = true;
    this.textures.push(normalMap);

    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorHex),
      roughness: 0.6,
      metalness: 0,
      normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
    });
    this.cache.set(key, mat);
    this.materials.push(mat);
    return mat;
  }

  trackGeometry<T extends THREE.BufferGeometry>(g: T): T {
    this.geometries.push(g);
    return g;
  }

  trackMaterial<T extends THREE.Material>(m: T): T {
    this.materials.push(m);
    return m;
  }

  trackTexture<T extends THREE.Texture>(t: T): T {
    this.textures.push(t);
    return t;
  }

  dispose() {
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
    this.textures.forEach((t) => t.dispose());
    this.cache.clear();
  }
}

export function buildContainer(
  spec: ContainerSpec,
  mats: DepotMaterialLibrary,
  maxAnisotropy: number
): BuiltContainer {
  const [L, H, D] = CONTAINER_DIMS[spec.size];
  const T = 4;
  const F = 7;

  const group = new THREE.Group();
  group.name = `container-${spec.id}`;
  group.position.set(spec.pos[0], -spec.pos[1], spec.pos[2]);
  const homeEuler = new THREE.Euler(spec.rot[0], spec.rot[1], spec.rot[2], 'XYZ');
  group.quaternion.setFromEuler(homeEuler);

  const hitMeshes: THREE.Object3D[] = [];

  const outerL = mats.getCorrugatedMaterial(spec.color, L, false);
  const outerD = mats.getCorrugatedMaterial(spec.color, D, false);
  const outerTop = mats.getCorrugatedMaterial(spec.color, L, true);
  const innerL = mats.getCorrugatedMaterial(DEPOT_COLORS.inside, L, false);
  const innerD = mats.getCorrugatedMaterial(DEPOT_COLORS.inside, D, false);
  const innerTop = mats.getCorrugatedMaterial(DEPOT_COLORS.inside, L, true);

  const frameColor =
    spec.color.toLowerCase() === DEPOT_COLORS.ink.toLowerCase()
      ? new THREE.Color(DEPOT_COLORS.charcoal)
      : new THREE.Color(spec.color).multiplyScalar(0.9);
  const frameMat = mats.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: frameColor,
      roughness: 0.45,
      metalness: 0,
    })
  );

  const lockRodMat = mats.trackMaterial(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(DEPOT_COLORS.lockRods),
      roughness: 0.35,
      metalness: 0.15,
    })
  );

  const addBox = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    material: THREE.Material | THREE.Material[],
    parent: THREE.Object3D = group
  ) => {
    const geo = mats.trackGeometry(new THREE.BoxGeometry(w, h, d));
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.containerId = spec.id;
    parent.add(mesh);
    hitMeshes.push(mesh);
    return mesh;
  };

  // Back wall (inner face is +z -> index 4)
  addBox(L, H, T, 0, 0, -D / 2 + T / 2, [outerL, outerL, outerL, outerL, innerL, outerL]);

  // Roof (inner face is -y -> index 3)
  addBox(L, T, D, 0, H / 2 - T / 2, 0, [outerTop, outerTop, outerTop, innerTop, outerTop, outerTop]);

  // Floor (inner face is +y -> index 2)
  addBox(L, T, D, 0, -H / 2 + T / 2, 0, [outerTop, outerTop, innerTop, outerTop, outerTop, outerTop]);

  // Left wall (inner face is +x -> index 0)
  addBox(T, H, D, -L / 2 + T / 2, 0, 0, [innerD, outerD, outerD, outerD, outerD, outerD]);

  // Right wall (inner face is -x -> index 1)
  addBox(T, H, D, L / 2 - T / 2, 0, 0, [outerD, innerD, outerD, outerD, outerD, outerD]);

  // Frame bars sitting 0.5px proud
  const px = L / 2 - F / 2 + 0.5;
  const py = H / 2 - F / 2 + 0.5;
  const pz = D / 2 - F / 2 + 0.5;

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBox(F, H + 1, F, sx * px, 0, sz * pz, frameMat);
    }
  }
  for (const sy of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBox(L + 1, F, F, 0, sy * py, sz * pz, frameMat);
    }
  }
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      addBox(F, F, D + 1, sx * px, sy * py, 0, frameMat);
    }
  }

  // Gatefold front doors
  const dW = L / 2 - F;
  const dH = H - 2 * F;
  const outerDoor = mats.getCorrugatedMaterial(spec.color, dW, false);
  const innerDoor = mats.getCorrugatedMaterial(DEPOT_COLORS.inside, dW, false);
  const doorMaterials = [outerDoor, outerDoor, outerDoor, outerDoor, outerDoor, innerDoor];

  const leftDoor = new THREE.Group();
  leftDoor.position.set(-(L / 2 - F), 0, D / 2 - F / 2);
  group.add(leftDoor);
  addBox(dW, dH, T, dW / 2, 0, 0, doorMaterials, leftDoor);

  const rightDoor = new THREE.Group();
  rightDoor.position.set(L / 2 - F, 0, D / 2 - F / 2);
  group.add(rightDoor);
  addBox(dW, dH, T, -dW / 2, 0, 0, doorMaterials, rightDoor);

  // Two lock rods on inner face of each door at 32% and 72% of width
  const rodGeo = mats.trackGeometry(new THREE.CylinderGeometry(1.4, 1.4, dH * 0.92, 10));
  for (const frac of [0.32, 0.72]) {
    const rodL = new THREE.Mesh(rodGeo, lockRodMat);
    rodL.position.set(dW * frac, 0, -T / 2 - 1.4);
    rodL.castShadow = true;
    rodL.userData.containerId = spec.id;
    leftDoor.add(rodL);

    const rodR = new THREE.Mesh(rodGeo, lockRodMat);
    rodR.position.set(-dW * frac, 0, -T / 2 - 1.4);
    rodR.castShadow = true;
    rodR.userData.containerId = spec.id;
    rightDoor.add(rodR);
  }

  // Front stencil label plane
  const labelW = L - 2 * F;
  const labelH = H - 2 * F;
  const labelAsset = createLabelTexture(
    spec.label,
    spec.ink,
    labelW,
    labelH,
    maxAnisotropy
  );
  const labelTex = mats.trackTexture(labelAsset.tex);
  const labelMat = mats.trackMaterial(
    new THREE.MeshBasicMaterial({
      map: labelTex,
      transparent: true,
      opacity: 1,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  );
  const labelGeo = mats.trackGeometry(new THREE.PlaneGeometry(labelW, labelH));
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.set(0, 0, D / 2 - F / 2 + T / 2 + 2.2);
  labelMesh.userData.containerId = spec.id;
  group.add(labelMesh);
  hitMeshes.push(labelMesh);

  return {
    spec,
    group,
    leftDoor,
    rightDoor,
    labelMat,
    refreshLabel: labelAsset.refresh,
    hitMeshes,
    L,
    H,
    D,
    T,
    F,
    homePos: group.position.clone(),
    homeQuat: group.quaternion.clone(),
    homeEuler,
  };
}

export function buildCrane(scene: THREE.Scene): BuiltCrane {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const steelMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(DEPOT_COLORS.steel),
    roughness: 0.38,
    metalness: 0.1,
  });
  const boltMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(DEPOT_COLORS.bolts),
    roughness: 0.45,
    metalness: 0.15,
  });
  const cableMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(DEPOT_COLORS.cable),
    roughness: 0.35,
    metalness: 0.2,
  });
  materials.push(steelMat, boltMat, cableMat);

  // Overhead horizontal rail
  const railGeo = new THREE.CylinderGeometry(6.5, 6.5, 9000, 16);
  railGeo.rotateZ(Math.PI / 2);
  geometries.push(railGeo);
  const rail = new THREE.Mesh(railGeo, steelMat);
  rail.position.set(720, 0, -10);
  rail.castShadow = true;
  rail.receiveShadow = true;
  scene.add(rail);

  // 140 instanced bolts every 72px along the rail
  const boltCount = 140;
  const boltGeo = new THREE.SphereGeometry(2.2, 10, 10);
  geometries.push(boltGeo);
  const bolts = new THREE.InstancedMesh(boltGeo, boltMat, boltCount);
  bolts.frustumCulled = false;
  scene.add(bolts);

  // Trolley
  const trolley = new THREE.Group();
  const trolleyBodyGeo = new RoundedBoxGeometry(62, 30, 30, 3, 7);
  geometries.push(trolleyBodyGeo);
  const trolleyBody = new THREE.Mesh(trolleyBodyGeo, steelMat);
  trolleyBody.castShadow = true;
  trolley.add(trolleyBody);

  const wheelGeo = new THREE.CylinderGeometry(6, 6, 8, 14);
  wheelGeo.rotateX(Math.PI / 2);
  geometries.push(wheelGeo);
  for (const wx of [-17, 17]) {
    const wheel = new THREE.Mesh(wheelGeo, boltMat);
    wheel.position.set(wx, 12, -10);
    trolley.add(wheel);
  }

  const hubGeo = new RoundedBoxGeometry(22, 16, 20, 3, 4);
  geometries.push(hubGeo);
  const hub = new THREE.Mesh(hubGeo, steelMat);
  hub.position.set(0, -22, 0);
  hub.castShadow = true;
  trolley.add(hub);

  scene.add(trolley);

  // Cable (unit cylinder scaled in Y)
  const cableGeo = new THREE.CylinderGeometry(2.4, 2.4, 1, 10);
  geometries.push(cableGeo);
  const cable = new THREE.Mesh(cableGeo, cableMat);
  cable.castShadow = true;
  scene.add(cable);

  // Spreader (pivot at bottom attach plane so position === attachPoint)
  const spreader = new THREE.Group();
  const plateGeo = new RoundedBoxGeometry(58, 22, 30, 3, 5);
  geometries.push(plateGeo);
  const plate = new THREE.Mesh(plateGeo, steelMat);
  plate.position.set(0, 12, 0);
  plate.castShadow = true;
  spreader.add(plate);

  const knobGeo = new THREE.CylinderGeometry(7, 7, 10, 14);
  geometries.push(knobGeo);
  const knob = new THREE.Mesh(knobGeo, steelMat);
  knob.position.set(0, 24, 0);
  knob.castShadow = true;
  spreader.add(knob);

  const barGeo = new THREE.BoxGeometry(90, 6, 10);
  geometries.push(barGeo);
  const bar = new THREE.Mesh(barGeo, steelMat);
  bar.position.set(0, 3, 0);
  bar.castShadow = true;
  spreader.add(bar);

  scene.add(spreader);

  return {
    rail,
    bolts,
    trolley,
    cable,
    spreader,
    disposables: { geometries, materials },
  };
}
