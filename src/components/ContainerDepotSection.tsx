import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  buildContainer,
  buildCrane,
  BuiltContainer,
  BuiltCrane,
  DepotMaterialLibrary,
} from './depot/depotBuilders';
import {
  CONTAINERS,
  ContainerSpec,
  DEPOT_COLORS,
  easeInOutCubic,
  easeInOutQuad,
  easeInQuad,
  easeOutCubic,
  easeOutQuad,
} from './depot/depotConfig';

type ContainerId = ContainerSpec['id'];

interface CardRect {
  left: number;
  top: number;
  width: number;
  height: number;
  cUnit: number;
  tight: boolean;
}

const _v3A = new THREE.Vector3();
const _v3B = new THREE.Vector3();
const _v3C = new THREE.Vector3();
const _v3D = new THREE.Vector3();
const _qA = new THREE.Quaternion();
const _m4 = new THREE.Matrix4();
const _down = new THREE.Vector3(0, -1, 0);

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export const ContainerDepotSection: React.FC = () => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const wordRef = useRef<HTMLSpanElement | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);

  const [openId, setOpenId] = useState<ContainerId | null>(null);
  const [cardVisible, setCardVisible] = useState(false);
  const [cardRect, setCardRect] = useState<CardRect | null>(null);
  const [pillHidden, setPillHidden] = useState(false);
  const [stageReady, setStageReady] = useState(false);

  const pickRef = useRef<(id: ContainerId) => void>(() => {});
  const closeRef = useRef<() => void>(() => {});

  useEffect(() => {
    const stageEl = stageRef.current;
    const mountEl = canvasMountRef.current;
    if (!stageEl || !mountEl) return;

    let disposed = false;
    const isSoftwareGl = detectSoftwareWebGL();
    const prefersReduced = () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Renderer setup (§4)
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    mountEl.appendChild(renderer.domElement);

    // 2. Scene & Camera (§4)
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(20, 1, 10, 20000);

    // 3. Lights (§4)
    const ambientLight = new THREE.AmbientLight('#ffffff', 2.2);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight('#ffffff', '#d94814', 0.24);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#fffaf4', 0.78);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(isSoftwareGl ? 1024 : 2048, isSoftwareGl ? 1024 : 2048);
    keyLight.shadow.radius = 6;
    keyLight.shadow.bias = -0.0006;
    keyLight.shadow.normalBias = 0.6;
    scene.add(keyLight);
    scene.add(keyLight.target);

    const fillLight = new THREE.DirectionalLight('#ffe6d8', 0.35);
    scene.add(fillLight);
    scene.add(fillLight.target);

    // Shadow catcher floor at world y = -742 (§4)
    const shadowGeo = new THREE.PlaneGeometry(6000, 3000);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.22 });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.position.set(720, -742, 0);
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // Mutable runtime layout & state
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const matLib = new DepotMaterialLibrary(maxAniso);
    const containers = new Map<ContainerId, BuiltContainer>();
    const allHitMeshes: THREE.Object3D[] = [];
    let crane: BuiltCrane | null = null;

    const layoutState = {
      vw: 1440,
      vh: 900,
      k: 1,
      n: 1,
      tx: 0,
      ty: 0,
      cx: 720,
      cy: -450,
      railY: -73,
      isPortrait: false,
      trolleyX: 720,
      spreaderPos: new THREE.Vector3(720, -222, 6),
    };

    const toWorld = (sx: number, sy: number) => ({
      x: (sx - layoutState.tx) / layoutState.k,
      y: -(sy - layoutState.ty) / layoutState.k,
    });

    const measureCanvas = document.createElement('canvas');
    const measureCtx = measureCanvas.getContext('2d');

    const updateLayout = () => {
      if (disposed) return;
      const vw = Math.max(300, stageEl.clientWidth);
      const vh = Math.max(480, stageEl.clientHeight);
      const isPortrait = vw / vh < 1.05;

      // Measure "KRISHNA" to span vw * 1.005 (§3)
      let wordFS = vw * 0.21;
      let fA = wordFS * 0.85;
      let fD = wordFS * 0.15;
      let aA = wordFS * 0.72;

      if (measureCtx) {
        const extCtx = measureCtx as CanvasRenderingContext2D & { fontStretch?: string };
        if ('fontStretch' in extCtx) {
          extCtx.fontStretch = 'expanded';
        }
        const refSize = 200;
        measureCtx.font = `900 ${refSize}px "Archivo X", sans-serif`;
        const text = 'KRISHNA';
        const mRef = measureCtx.measureText(text);
        // Include -0.035em tracking approximation
        const rawW = mRef.width - 0.035 * refSize * (text.length - 1);
        const targetW = vw * 1.005;
        wordFS = rawW > 0 ? refSize * (targetW / rawW) : vw * 0.21;

        measureCtx.font = `900 ${wordFS}px "Archivo X", sans-serif`;
        const m = measureCtx.measureText(text);
        fA = m.fontBoundingBoxAscent ?? wordFS * 0.82;
        fD = m.fontBoundingBoxDescent ?? wordFS * 0.18;
        aA = m.actualBoundingBoxAscent ?? wordFS * 0.72;
      }

      let k: number;
      let n: number;
      let tx: number;
      let ty: number;
      let baseGap: number;

      if (!isPortrait) {
        k = Math.min(vw / 1440, vh / 900);
        n = Math.max(0.62, k);
        tx = (vw - 1440 * k) / 2;
        ty = vh - 900 * k;
        baseGap = 35 * k;
      } else {
        n = Math.min(1, Math.max(0.62, vw / 560));
        baseGap = 34 * n;
        const wordTop = vh - baseGap - aA;
        k = vw / 1130;
        tx = vw / 2 - 768 * k;
        ty = wordTop - 716 * k;
      }

      const wordBottom = baseGap - ((wordFS - (fA + fD)) / 2 + fD);
      const wordX = -vw * 0.004;
      const railScreenY = Math.max(73 * k, 73 * n);

      layoutState.vw = vw;
      layoutState.vh = vh;
      layoutState.k = k;
      layoutState.n = n;
      layoutState.tx = tx;
      layoutState.ty = ty;
      layoutState.isPortrait = isPortrait;

      const c = toWorld(vw / 2, vh / 2);
      layoutState.cx = c.x;
      layoutState.cy = c.y;
      layoutState.railY = -(railScreenY - ty) / k;

      stageEl.style.setProperty('--k', `${k}`);
      stageEl.style.setProperty('--n', `${n}`);
      stageEl.style.setProperty('--rail', `${railScreenY}px`);
      stageEl.style.setProperty('--wordFS', `${wordFS}px`);
      stageEl.style.setProperty('--wordX', `${wordX}px`);
      stageEl.style.setProperty('--wordB', `${wordBottom}px`);

      // Camera (§4)
      const halfWorldH = vh / k / 2;
      const D = halfWorldH / Math.tan(THREE.MathUtils.degToRad(10));
      const pitch = THREE.MathUtils.degToRad(8);
      camera.aspect = vw / vh;
      camera.near = 0.3 * D;
      camera.far = 3 * D;
      camera.position.set(c.x, c.y + Math.sin(pitch) * D, Math.cos(pitch) * D);
      camera.lookAt(c.x, c.y, 0);
      camera.updateProjectionMatrix();

      // Lights & Shadow Camera (§4)
      keyLight.position.set(c.x - 500, c.y + 1500, 1100);
      keyLight.target.position.set(c.x, c.y, 0);
      keyLight.target.updateMatrixWorld();

      const shadowHalf = (Math.max(vw, vh) / k) * 0.75;
      keyLight.shadow.camera.left = -shadowHalf;
      keyLight.shadow.camera.right = shadowHalf;
      keyLight.shadow.camera.top = shadowHalf;
      keyLight.shadow.camera.bottom = -shadowHalf;
      keyLight.shadow.camera.near = 100;
      keyLight.shadow.camera.far = 4200;
      keyLight.shadow.camera.updateProjectionMatrix();

      fillLight.position.set(c.x + 900, c.y + 200, 900);
      fillLight.target.position.set(c.x, c.y, 0);
      fillLight.target.updateMatrixWorld();

      shadowPlane.position.set(c.x, -742, 0);

      // Update rail & instanced bolts (§5)
      if (crane) {
        crane.rail.position.set(c.x, layoutState.railY, -10);
        const boltCount = crane.bolts.count;
        const startX = c.x - ((boltCount - 1) * 72) / 2;
        for (let i = 0; i < boltCount; i++) {
          _m4.makeTranslation(startX + i * 72, layoutState.railY, -3.5);
          crane.bolts.setMatrixAt(i, _m4);
        }
        crane.bolts.instanceMatrix.needsUpdate = true;
        crane.bolts.computeBoundingSphere();
      }

      renderer.setSize(vw, vh, false);
    };

    const getRestSpreaderPos = (x: number, out: THREE.Vector3) => {
      out.set(x, layoutState.railY - 31 - 118 - 24, 6);
      return out;
    };

    const updateCraneRig = (trolleyX: number, spreaderAttachPos: THREE.Vector3) => {
      if (!crane) return;
      layoutState.trolleyX = trolleyX;
      layoutState.spreaderPos.copy(spreaderAttachPos);

      crane.trolley.position.set(trolleyX, layoutState.railY - 6, 6);
      crane.spreader.position.copy(spreaderAttachPos);

      _v3A.set(trolleyX, layoutState.railY - 31, 6);
      _v3B.set(spreaderAttachPos.x, spreaderAttachPos.y + 24, spreaderAttachPos.z);
      _v3C.subVectors(_v3B, _v3A);
      const len = Math.max(1, _v3C.length());

      crane.cable.position.copy(_v3A).addScaledVector(_v3C, 0.5);
      crane.cable.scale.set(1, len, 1);
      _v3C.normalize();
      _qA.setFromUnitVectors(_down, _v3C);
      crane.cable.quaternion.copy(_qA);
    };

    const computeHangPose = (c: BuiltContainer) => {
      const { vw, vh, k, isPortrait, cx, railY } = layoutState;
      let fitW: number;
      let fitH: number;
      let hangY: number;

      if (!isPortrait) {
        const bodyH = Math.max(218 * k, Math.min(170, vh * 0.42)) / k;
        fitH = bodyH;
        fitW = 2.5 * bodyH;
        hangY = railY - 48 * Math.min(1, bodyH / 218) - bodyH / 2;
      } else {
        const pileTopY = -352;
        const topBound = railY - 40;
        const botBound = pileTopY + 30;
        const gap = Math.max(120, topBound - botBound);
        fitW = (vw * (vw < 360 ? 0.93 : 0.86)) / k;
        fitH = Math.min(0.62 * fitW, gap * 0.8);
        hangY = (topBound + botBound) / 2 + 10;
      }

      const scale = Math.min(fitW / c.L, fitH / c.H);
      return {
        pos: new THREE.Vector3(cx, hangY, 70),
        scale,
      };
    };

    const projectCardRect = (c: BuiltContainer, hangPos: THREE.Vector3, scale: number): CardRect => {
      const { vw, vh } = layoutState;
      const hx = (c.L / 2 - c.F) * scale;
      const hy = (c.H / 2 - c.F) * scale;
      const bz = (-c.D / 2 + c.T) * scale;

      const corners: [number, number][] = [
        [-hx, -hy],
        [hx, -hy],
        [-hx, hy],
        [hx, hy],
      ];

      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;

      for (const [ox, oy] of corners) {
        _v3D.set(hangPos.x + ox, hangPos.y + oy, hangPos.z + bz);
        _v3D.project(camera);
        const sx = (_v3D.x * 0.5 + 0.5) * vw;
        const sy = (-_v3D.y * 0.5 + 0.5) * vh;
        minX = Math.min(minX, sx);
        maxX = Math.max(maxX, sx);
        minY = Math.min(minY, sy);
        maxY = Math.max(maxY, sy);
      }

      const width = Math.max(80, maxX - minX);
      const height = Math.max(60, maxY - minY);
      const cUnit = Math.min(height / 200, width / 480);

      return {
        left: minX,
        top: minY,
        width,
        height,
        cUnit,
        tight: height < 112,
      };
    };

    const checkPillOverlap = (c: BuiltContainer, hangPos: THREE.Vector3, scale: number) => {
      const pillEl = pillRef.current;
      if (!pillEl) return false;

      const stageRect = stageEl.getBoundingClientRect();
      const pillRect = pillEl.getBoundingClientRect();
      const pLeft = pillRect.left - stageRect.left;
      const pRight = pillRect.right - stageRect.left;
      const pTop = pillRect.top - stageRect.top;
      const pBottom = pillRect.bottom - stageRect.top;

      const theta = THREE.MathUtils.degToRad(layoutState.isPortrait ? 98 : 122);
      const dW = c.L / 2 - c.F;
      const openHalfX = ((c.L / 2 - c.F) + dW * Math.abs(Math.cos(theta))) * scale;
      const halfY = (c.H / 2) * scale;
      const frontZ = (c.D / 2 - c.F / 2 + dW * Math.sin(theta)) * scale;
      const backZ = (-c.D / 2) * scale;

      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;

      for (const sx of [-openHalfX, openHalfX]) {
        for (const sy of [-halfY, halfY]) {
          for (const sz of [backZ, frontZ]) {
            _v3D.set(hangPos.x + sx, hangPos.y + sy, hangPos.z + sz).project(camera);
            const px = (_v3D.x * 0.5 + 0.5) * layoutState.vw;
            const py = (-_v3D.y * 0.5 + 0.5) * layoutState.vh;
            minX = Math.min(minX, px);
            maxX = Math.max(maxX, px);
            minY = Math.min(minY, py);
            maxY = Math.max(maxY, py);
          }
        }
      }

      return !(maxX < pLeft || minX > pRight || maxY < pTop || minY > pBottom);
    };

    const getAttachWorld = (c: BuiltContainer, out: THREE.Vector3) => {
      c.group.updateMatrixWorld(true);
      out.set(0, c.H / 2, 0).applyMatrix4(c.group.matrixWorld);
      return out;
    };

    const setContainerShadow = (c: BuiltContainer, cast: boolean) => {
      c.group.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          obj.castShadow = cast;
        }
      });
    };

    // Active lightweight tween engine
    interface ActiveTween {
      startTime: number;
      duration: number;
      delay: number;
      tag?: string;
      onUpdate: (t: number) => void;
      onDone?: () => void;
    }

    const tweens: ActiveTween[] = [];
    let cardTimers: number[] = [];
    let renderRafId = 0;
    let loopRafId = 0;
    let renderBusy = false;
    let renderDirty = false;

    const addCardTimer = (ms: number, fn: () => void) => {
      if (prefersReduced()) {
        fn();
        return;
      }
      const id = window.setTimeout(() => {
        cardTimers = cardTimers.filter((t) => t !== id);
        if (!disposed) fn();
      }, ms);
      cardTimers.push(id);
    };

    const clearCardTimers = () => {
      cardTimers.forEach((id) => window.clearTimeout(id));
      cardTimers = [];
    };

    const cancelTweensByTag = (tag: string) => {
      for (let i = tweens.length - 1; i >= 0; i--) {
        if (tweens[i].tag === tag) {
          const [removed] = tweens.splice(i, 1);
          removed.onDone?.();
        }
      }
    };

    const clearAllPending = () => {
      clearCardTimers();
      tweens.length = 0;
    };

    const afterDraw = (cb: () => void) => {
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (gl && typeof gl.fenceSync === 'function') {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (disposed) return;
            const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
            if (state === gl.UNSIGNALED) {
              window.setTimeout(poll, 5);
            } else {
              if (sync) gl.deleteSync(sync);
              window.setTimeout(cb, 80);
            }
          };
          window.setTimeout(poll, 5);
          return;
        }
      } catch {
        // Fallback timer
      }
      window.setTimeout(cb, 80);
    };

    const drawFrame = () => {
      if (disposed) return;
      renderer.render(scene, camera);
    };

    const requestRender = () => {
      if (disposed) return;
      if (loopRafId !== 0 || tweens.length > 0) return; // active tween loop already renders every frame
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      renderRafId = requestAnimationFrame(() => {
        renderRafId = 0;
        if (disposed) return;
        renderDirty = false;
        drawFrame();
        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    const ensureLoop = () => {
      if (loopRafId !== 0) return;
      if (renderRafId !== 0) {
        cancelAnimationFrame(renderRafId);
        renderRafId = 0;
        renderBusy = false;
      }
      const tick = (now: number) => {
        if (disposed) return;
        for (let i = tweens.length - 1; i >= 0; i--) {
          const tw = tweens[i];
          const elapsed = now - (tw.startTime + tw.delay);
          if (elapsed < 0) continue;
          const t = tw.duration <= 0 ? 1 : Math.min(1, elapsed / tw.duration);
          tw.onUpdate(t);
          if (t >= 1) {
            tweens.splice(i, 1);
            tw.onDone?.();
          }
        }
        drawFrame();
        if (tweens.length > 0) {
          if (isSoftwareGl) {
            afterDraw(() => {
              if (!disposed && tweens.length > 0) {
                loopRafId = requestAnimationFrame(tick);
              } else {
                loopRafId = 0;
              }
            });
          } else {
            loopRafId = requestAnimationFrame(tick);
          }
        } else {
          loopRafId = 0;
        }
      };
      loopRafId = requestAnimationFrame(tick);
    };

    const runTween = (
      durationSec: number,
      onUpdate: (t: number) => void,
      delaySec = 0,
      tag?: string
    ): Promise<void> => {
      if (prefersReduced() || durationSec <= 0) {
        onUpdate(1);
        requestRender();
        return Promise.resolve();
      }
      return new Promise((resolve) => {
        tweens.push({
          startTime: performance.now(),
          duration: durationSec * 1000,
          delay: delaySec * 1000,
          tag,
          onUpdate,
          onDone: resolve,
        });
        ensureLoop();
      });
    };

    // Secondary drop tracking (§6)
    const droppedMap = new Map<
      ContainerId,
      { targetPos: THREE.Vector3; targetQuat: THREE.Quaternion }
    >();

    const triggerSupportDrops = (liftedId: ContainerId) => {
      cancelTweensByTag('restore');
      const dropSpecs: { id: ContainerId; dy: number; drotZ?: number; drotX?: number }[] = [];
      if (liftedId === 'about') {
        dropSpecs.push({ id: 'kit', dy: -90 });
      } else if (liftedId === 'work') {
        dropSpecs.push({ id: 'about', dy: -194 });
        dropSpecs.push({ id: 'kit', dy: -194 });
        dropSpecs.push({ id: 'hello', dy: -126, drotZ: 0.3, drotX: -0.05 });
      }

      for (const spec of dropSpecs) {
        const c = containers.get(spec.id);
        if (!c) continue;
        const startPos = c.group.position.clone();
        const startQuat = c.group.quaternion.clone();
        const targetPos = c.homePos.clone().add(new THREE.Vector3(0, spec.dy, 0));
        const endEuler = new THREE.Euler(
          c.homeEuler.x + (spec.drotX ?? 0),
          c.homeEuler.y,
          c.homeEuler.z + (spec.drotZ ?? 0),
          'XYZ'
        );
        const targetQuat = new THREE.Quaternion().setFromEuler(endEuler);
        droppedMap.set(spec.id, { targetPos, targetQuat });

        void runTween(
          0.38,
          (t) => {
            const a = easeInQuad(t);
            c.group.position.lerpVectors(startPos, targetPos, a);
            c.group.quaternion.slerpQuaternions(startQuat, targetQuat, a);
          },
          0.12,
          'drop'
        ).then(() => {
          if (disposed || !droppedMap.has(spec.id)) return;
          void runTween(
            0.18,
            (t) => {
              const bounce = Math.sin(Math.PI * t) * (1 - t) * 4;
              c.group.position.y = targetPos.y + bounce;
            },
            0,
            'drop'
          );
        });
      }
    };

    const restoreSupportDrops = () => {
      cancelTweensByTag('drop');
      if (droppedMap.size === 0) return;
      const entries = Array.from(droppedMap.entries());
      droppedMap.clear();
      for (const [id] of entries) {
        const c = containers.get(id);
        if (!c) continue;
        const startPos = c.group.position.clone();
        const startQuat = c.group.quaternion.clone();
        void runTween(
          0.3,
          (t) => {
            const a = easeOutQuad(t);
            c.group.position.lerpVectors(startPos, c.homePos, a);
            c.group.quaternion.slerpQuaternions(startQuat, c.homeQuat, a);
          },
          0.24,
          'restore'
        );
      }
    };

    // State machine for crane & active container (§6)
    let currentOpenId: ContainerId | null = null;
    let isAnimating = false;
    let queuedId: ContainerId | null = null;

    const closeOpen = async () => {
      if (!currentOpenId) return;
      const c = containers.get(currentOpenId);
      if (!c) return;

      clearCardTimers();
      cancelTweensByTag('swing');
      setCardVisible(false);
      setPillHidden(false);

      const theta = THREE.MathUtils.degToRad(layoutState.isPortrait ? 98 : 122);
      const startLeftRot = c.leftDoor.rotation.y;
      const startRightRot = c.rightDoor.rotation.y;

      // 1. Doors close 0.17s ease-in quad, label fades back in
      await runTween(0.17, (t) => {
        const a = easeInQuad(t);
        c.leftDoor.rotation.y = THREE.MathUtils.lerp(startLeftRot, 0, a);
        c.rightDoor.rotation.y = THREE.MathUtils.lerp(startRightRot, 0, a);
        c.labelMat.opacity = Math.min(1, a * 1.4);
      });
      c.labelMat.opacity = 1;

      // 2. Pause 0.06s
      await runTween(0.06, () => {});

      // Restore any containers that dropped when this one lifted
      restoreSupportDrops();

      // 3. Lower back to exact home pose: 0.42s ease-in-out quad
      const startPos = c.group.position.clone();
      const startQuat = c.group.quaternion.clone();
      const startScale = c.group.scale.x;
      const tmpAttach = new THREE.Vector3();

      await runTween(0.42, (t) => {
        const a = easeInOutQuad(t);
        c.group.position.lerpVectors(startPos, c.homePos, a);
        c.group.quaternion.slerpQuaternions(startQuat, c.homeQuat, a);
        const s = THREE.MathUtils.lerp(startScale, 1, a);
        c.group.scale.setScalar(s);
        getAttachWorld(c, tmpAttach);
        updateCraneRig(tmpAttach.x, tmpAttach);
      });

      // 4. Landing bounce 0.2s & shadows back on
      setContainerShadow(c, true);
      await runTween(0.2, (t) => {
        c.group.position.y = c.homePos.y + Math.sin(Math.PI * t) * (1 - t) * 5;
        getAttachWorld(c, tmpAttach);
        updateCraneRig(tmpAttach.x, tmpAttach);
      });
      c.group.position.copy(c.homePos);

      // 5. Retract empty cable to 118 rest length: 0.3s ease-out quad
      const retractStart = layoutState.spreaderPos.clone();
      const retractEnd = getRestSpreaderPos(layoutState.trolleyX, new THREE.Vector3());
      const tmpSpreader = new THREE.Vector3();
      await runTween(0.3, (t) => {
        const a = easeOutQuad(t);
        tmpSpreader.lerpVectors(retractStart, retractEnd, a);
        updateCraneRig(layoutState.trolleyX, tmpSpreader);
      });

      currentOpenId = null;
      setOpenId(null);
      setCardRect(null);
      void theta;
    };

    const pickUp = async (id: ContainerId) => {
      const c = containers.get(id);
      if (!c) return;

      const attachWorld = getAttachWorld(c, new THREE.Vector3());
      const startTrolleyX = layoutState.trolleyX;
      const dist = Math.abs(attachWorld.x - startTrolleyX);
      const travelDur = 0.22 + dist / 2600;
      const tmpSpreader = new THREE.Vector3();

      // 1. Trolley travels along rail to attach point
      await runTween(travelDur, (t) => {
        const a = easeInOutCubic(t);
        const tx = THREE.MathUtils.lerp(startTrolleyX, attachWorld.x, a);
        getRestSpreaderPos(tx, tmpSpreader);
        updateCraneRig(tx, tmpSpreader);
      });

      // 2. Cable lowers onto container: 0.36s ease-out quad
      const lowerStart = layoutState.spreaderPos.clone();
      await runTween(0.36, (t) => {
        const a = easeOutQuad(t);
        tmpSpreader.lerpVectors(lowerStart, attachWorld, a);
        updateCraneRig(attachWorld.x, tmpSpreader);
      });

      // Grab pause 0.08s
      await runTween(0.08, () => {});

      // 3. Hoist 0.55s ease-out quad
      setContainerShadow(c, false);
      const hang = computeHangPose(c);
      const startPos = c.group.position.clone();
      const startQuat = c.group.quaternion.clone();
      const endQuat = new THREE.Quaternion(0, 0, 0, 1);

      triggerSupportDrops(id);

      await runTween(0.55, (t) => {
        const a = easeOutQuad(t);
        c.group.position.lerpVectors(startPos, hang.pos, a);
        c.group.quaternion.slerpQuaternions(startQuat, endQuat, a);
        const s = THREE.MathUtils.lerp(1, hang.scale, a);
        c.group.scale.setScalar(s);
        getAttachWorld(c, tmpSpreader);
        updateCraneRig(tmpSpreader.x, tmpSpreader);
      });

      currentOpenId = id;
      setOpenId(id);
      setPillHidden(checkPillOverlap(c, hang.pos, hang.scale));

      clearCardTimers();
      cancelTweensByTag('swing');

      // 4. Settling swing over 0.7s (non-blocking)
      void runTween(
        0.7,
        (t) => {
          const swingZ = 0.03 * Math.sin(3 * Math.PI * t) * (1 - t);
          c.group.rotation.set(0, 0, swingZ);
          getAttachWorld(c, tmpSpreader);
          updateCraneRig(tmpSpreader.x, tmpSpreader);
        },
        0,
        'swing'
      );

      // 5. After 0.05s place card; fades in 0.15s later
      addCardTimer(50, () => {
        if (disposed || currentOpenId !== id) return;
        const rect = projectCardRect(c, hang.pos, hang.scale);
        setCardRect(rect);
        addCardTimer(150, () => {
          if (disposed || currentOpenId !== id) return;
          setCardVisible(true);
        });
      });

      // 6. Doors open 0.42s ease-out cubic
      const theta = THREE.MathUtils.degToRad(layoutState.isPortrait ? 98 : 122);
      await runTween(0.42, (t) => {
        const a = easeOutCubic(t);
        c.leftDoor.rotation.y = -theta * a;
        c.rightDoor.rotation.y = theta * a;
        c.labelMat.opacity = Math.max(0, 1 - 8 * a);
      });
      c.labelMat.opacity = 0;
    };

    const handleSelect = async (id: ContainerId) => {
      if (disposed) return;
      if (isAnimating) {
        queuedId = id;
        return;
      }
      isAnimating = true;
      try {
        if (currentOpenId === id) {
          await closeOpen();
        } else {
          if (currentOpenId) {
            await closeOpen();
          }
          await pickUp(id);
        }
      } finally {
        isAnimating = false;
        if (queuedId && !disposed) {
          const next = queuedId;
          queuedId = null;
          void handleSelect(next);
        }
      }
    };

    pickRef.current = (id: ContainerId) => {
      void handleSelect(id);
    };
    closeRef.current = () => {
      if (currentOpenId) void handleSelect(currentOpenId);
    };

    // Raycasting (§6)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const getHitContainerId = (clientX: number, clientY: number): ContainerId | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(allHitMeshes, false);
      if (hits.length === 0) return null;
      const cid = hits[0].object.userData?.containerId as ContainerId | undefined;
      return cid ?? null;
    };

    let lastHoverCheck = 0;
    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 45) return;
      lastHoverCheck = now;
      const cid = getHitContainerId(e.clientX, e.clientY);
      renderer.domElement.style.cursor = cid ? 'pointer' : 'default';
    };

    const onPointerClick = (e: MouseEvent) => {
      const cid = getHitContainerId(e.clientX, e.clientY);
      if (cid) {
        void handleSelect(cid);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove, { passive: true });
    renderer.domElement.addEventListener('click', onPointerClick);

    const onResize = () => {
      updateLayout();
      if (currentOpenId) {
        const c = containers.get(currentOpenId);
        if (c) {
          const hang = computeHangPose(c);
          c.group.position.copy(hang.pos);
          c.group.scale.setScalar(hang.scale);
          const theta = THREE.MathUtils.degToRad(layoutState.isPortrait ? 98 : 122);
          c.leftDoor.rotation.y = -theta;
          c.rightDoor.rotation.y = theta;
          const attach = getAttachWorld(c, new THREE.Vector3());
          updateCraneRig(attach.x, attach);
          setCardRect(projectCardRect(c, hang.pos, hang.scale));
          setPillHidden(checkPillOverlap(c, hang.pos, hang.scale));
        }
      } else {
        const restPos = getRestSpreaderPos(layoutState.trolleyX, new THREE.Vector3());
        updateCraneRig(layoutState.trolleyX, restPos);
      }
      requestRender();
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    resizeObserver?.observe(stageEl);
    window.addEventListener('resize', onResize);

    // Load fonts before building 3D canvas labels (§1)
    const initScene = async () => {
      try {
        await Promise.race([
          Promise.all([
            document.fonts.load('expanded 900 40px "Archivo X"').catch(() => []),
            document.fonts.load('900 40px "Archivo X"').catch(() => []),
            document.fonts.load('800 16px "Manrope"').catch(() => []),
            document.fonts.load('italic 400 24px "Instrument Serif"').catch(() => []),
          ]),
          new Promise((r) => window.setTimeout(r, 1500)),
        ]);
      } catch {
        // Proceed cleanly even if offline
      }
      if (disposed) return;

      crane = buildCrane(scene);
      for (const spec of CONTAINERS) {
        const built = buildContainer(spec, matLib, maxAniso);
        containers.set(spec.id, built);
        scene.add(built.group);
        allHitMeshes.push(...built.hitMeshes);
      }

      updateLayout();
      const restPos = getRestSpreaderPos(720, new THREE.Vector3());
      updateCraneRig(720, restPos);

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
      requestRender();
      setStageReady(true);

      // Re-sync word sizing & canvas labels once all fonts finish resolving
      document.fonts?.ready
        .then(() => {
          if (disposed) return;
          containers.forEach((c) => c.refreshLabel());
          onResize();
        })
        .catch(() => {});

      // Entrance timeline on .rv elements (§8)
      if (!prefersReduced()) {
        const rvNodes = stageEl.querySelectorAll<HTMLElement>('.rv');
        rvNodes.forEach((el, idx) => {
          const isWord = el.id === 'depot-word-wrap';
          el.animate(
            [
              {
                opacity: 0,
                transform: isWord ? 'translateY(18%)' : 'translateY(12px)',
              },
              { opacity: 1, transform: 'translateY(0)' },
            ],
            {
              duration: isWord ? 1100 : 850,
              delay: 120 + idx * 70,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              fill: 'backwards',
            }
          );
        });
      }
    };

    const failsafeTimer = window.setTimeout(() => {
      if (!disposed) setStageReady(true);
    }, 2500);

    void initScene();

    return () => {
      disposed = true;
      window.clearTimeout(failsafeTimer);
      clearAllPending();
      cancelAnimationFrame(renderRafId);
      cancelAnimationFrame(loopRafId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('click', onPointerClick);

      matLib.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      crane?.disposables.geometries.forEach((g) => g.dispose());
      crane?.disposables.materials.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === mountEl) {
        mountEl.removeChild(renderer.domElement);
      }
    };
  }, []);

  const activeSpec = openId ? CONTAINERS.find((c) => c.id === openId) || null : null;

  return (
    <section
      id="depot"
      aria-label="Krishna's Depot — Interactive 3D Container Crane Portfolio"
      className="relative w-full scroll-mt-14 bg-[#FF3B00] select-none"
      style={{ fontFamily: '"Bricolage Grotesque", "Manrope", system-ui, sans-serif' }}
    >
      <div
        ref={stageRef}
        className={`relative w-full h-[min(92vh,900px)] min-h-[600px] overflow-hidden bg-[#FF3B00] text-[#F4F1EA] transition-opacity duration-300 ${
          stageReady ? 'opacity-100' : 'opacity-95'
        }`}
      >
        {/* Layer 1 (z 1): Giant cream word KRISHNA */}
        <div
          id="depot-word-wrap"
          className="rv pointer-events-none absolute z-[1] overflow-visible"
          style={{
            bottom: 'var(--wordB, 0px)',
            left: 'var(--wordX, 0px)',
          }}
        >
          <span
            ref={wordRef}
            id="word"
            className="block whitespace-nowrap uppercase"
            style={{
              fontFamily: '"Archivo X", sans-serif',
              fontWeight: 900,
              fontStretch: '125%',
              fontSize: 'var(--wordFS, 21vw)',
              letterSpacing: '-0.035em',
              lineHeight: 1,
              color: DEPOT_COLORS.word,
            }}
          >
            KRISHNA
          </span>
        </div>

        {/* Layer 2 (z 2): Isolated WebGL Canvas Mount */}
        <div ref={canvasMountRef} className="absolute inset-0 z-[2]" />

        {/* Layer 3 (z 3): Projected Content Card inside Open Container */}
        {activeSpec && cardRect && (
          <div
            className="depot-card absolute z-[3] flex flex-col justify-center pointer-events-none"
            style={
              {
                left: `${cardRect.left}px`,
                top: `${cardRect.top}px`,
                width: `${cardRect.width}px`,
                height: `${cardRect.height}px`,
                paddingLeft: `${42 * cardRect.cUnit}px`,
                paddingRight: `${42 * cardRect.cUnit}px`,
                '--c': `${cardRect.cUnit}`,
              } as React.CSSProperties
            }
          >
            <div
              className="font-mono-tech uppercase text-[#F4F1EA] font-bold"
              style={{
                fontSize: 'max(11px, calc(12px * var(--c, 1)))',
                letterSpacing: '0.24em',
                opacity: cardVisible ? 1 : 0,
                transform: cardVisible ? 'translateY(0)' : `translateY(${10 * cardRect.cUnit}px)`,
                transition:
                  'opacity 0.28s ease-out 0ms, transform 0.38s cubic-bezier(0.22, 1, 0.36, 1) 0ms',
              }}
            >
              {activeSpec.card.eyebrow}
            </div>

            <h3
              className="text-[#F4F1EA] font-extrabold"
              style={{
                fontSize: cardRect.tight
                  ? '16px'
                  : 'max(18px, calc(40px * var(--c, 1)))',
                letterSpacing: '-0.035em',
                lineHeight: 1.05,
                marginTop: cardRect.tight ? '4px' : 'calc(12px * var(--c, 1))',
                opacity: cardVisible ? 1 : 0,
                transform: cardVisible ? 'translateY(0)' : `translateY(${10 * cardRect.cUnit}px)`,
                transition:
                  'opacity 0.28s ease-out 60ms, transform 0.38s cubic-bezier(0.22, 1, 0.36, 1) 60ms',
              }}
            >
              {activeSpec.card.titleLead}
              <em
                className="font-editorial not-italic"
                style={{
                  fontStyle: 'italic',
                  fontWeight: 600,
                  color: DEPOT_COLORS.accent,
                  fontSize: '1.08em',
                }}
              >
                {activeSpec.card.titleAccent}
              </em>
            </h3>

            {activeSpec.card.body && (
              <p
                style={{
                  fontWeight: 500,
                  fontSize: 'max(11px, calc(16px * var(--c, 1)))',
                  lineHeight: 1.5,
                  maxWidth: 'calc(440px * var(--c, 1))',
                  color: 'rgba(244, 241, 234, 0.88)',
                  marginTop: cardRect.tight ? '4px' : 'calc(10px * var(--c, 1))',
                  opacity: cardVisible ? 1 : 0,
                  transform: cardVisible ? 'translateY(0)' : `translateY(${10 * cardRect.cUnit}px)`,
                  transition:
                    'opacity 0.28s ease-out 120ms, transform 0.38s cubic-bezier(0.22, 1, 0.36, 1) 120ms',
                }}
              >
                {activeSpec.card.body}
              </p>
            )}

            {activeSpec.card.chips && (
              <div
                className="flex flex-wrap"
                style={{
                  gap: cardRect.tight ? '4px' : 'calc(8px * var(--c, 1))',
                  marginTop: cardRect.tight ? '6px' : 'calc(14px * var(--c, 1))',
                  opacity: cardVisible ? 1 : 0,
                  transform: cardVisible ? 'translateY(0)' : `translateY(${10 * cardRect.cUnit}px)`,
                  transition:
                    'opacity 0.28s ease-out 120ms, transform 0.38s cubic-bezier(0.22, 1, 0.36, 1) 120ms',
                }}
              >
                {activeSpec.card.chips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full text-[#F4F1EA] font-bold whitespace-nowrap"
                    style={{
                      border: '1px solid rgba(244, 241, 234, 0.35)',
                      padding: 'calc(5px * var(--c, 1)) calc(12px * var(--c, 1))',
                      fontSize: 'max(11px, calc(12.5px * var(--c, 1)))',
                    }}
                  >
                    {chip}
                  </span>
                ))}
              </div>
            )}

            {activeSpec.card.mail && (
              <div
                style={{
                  marginTop: cardRect.tight ? '6px' : 'calc(14px * var(--c, 1))',
                  opacity: cardVisible ? 1 : 0,
                  transform: cardVisible ? 'translateY(0)' : `translateY(${10 * cardRect.cUnit}px)`,
                  transition:
                    'opacity 0.28s ease-out 180ms, transform 0.38s cubic-bezier(0.22, 1, 0.36, 1) 180ms',
                }}
              >
                <a
                  href={`mailto:${activeSpec.card.mail}`}
                  onClick={(e) => e.stopPropagation()}
                  className="pointer-events-auto inline-flex items-center justify-center rounded-full text-[#F4F1EA] font-extrabold hover:opacity-90 transition-opacity"
                  style={{
                    backgroundColor: DEPOT_COLORS.accent,
                    fontSize: 'max(11px, calc(13px * var(--c, 1)))',
                    padding: 'max(5px, calc(7px * var(--c, 1))) calc(16px * var(--c, 1))',
                    minHeight: '24px',
                  }}
                >
                  {activeSpec.card.mail}
                </a>
              </div>
            )}
          </div>
        )}

        {/* Layer 5 (z 5): Depot Nav Bar */}
        <div
          className="relative z-[5] flex items-center justify-between text-[#F4F1EA]"
          style={{
            height: 'calc(58px * var(--n, 1))',
            paddingLeft: 'calc(36px * var(--n, 1))',
            paddingRight: 'calc(36px * var(--n, 1))',
          }}
        >
          <button
            type="button"
            onClick={() => closeRef.current()}
            className="rv font-extrabold text-[#F4F1EA] cursor-pointer hover:opacity-80 transition-opacity"
            style={{
              fontSize: 'max(22px, calc(30px * var(--n, 1)))',
              letterSpacing: '-0.03em',
            }}
          >
            krishna
          </button>

          <div
            className="hidden min-[820px]:flex items-center absolute left-1/2 -translate-x-1/2"
            style={{ gap: 'calc(36px * var(--n, 1))' }}
          >
            {(
              [
                { label: 'work', id: 'work' },
                { label: 'about', id: 'about' },
                { label: 'process', id: 'process' },
                { label: 'contact', id: 'hello' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => pickRef.current(item.id)}
                className="rv font-bold text-[#F4F1EA] py-[6px] hover:opacity-75 transition-opacity cursor-pointer whitespace-nowrap"
                style={{ fontSize: 'max(12px, calc(15px * var(--n, 1)))' }}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => pickRef.current('hello')}
            className="rv font-bold text-[#F4F1EA] py-[6px] hover:opacity-75 transition-opacity cursor-pointer whitespace-nowrap"
            style={{ fontSize: 'max(12px, calc(15px * var(--n, 1)))' }}
          >
            Let’s Talk ↗
          </button>
        </div>

        {/* Non-clickable Pill under top-right of rail (§3 & §6) */}
        <div
          ref={pillRef}
          aria-hidden="true"
          className="font-mono-tech rv pointer-events-none absolute z-[4] flex items-center rounded-full text-[#F4F1EA] font-bold uppercase whitespace-nowrap transition-opacity duration-250"
          style={{
            right: 'calc(34px * var(--n, 1))',
            top: 'calc(var(--rail, 73px) + 26px * var(--n, 1))',
            height: 'max(26px, calc(30px * var(--n, 1)))',
            padding: '0 calc(14px * var(--n, 1))',
            border: '1px solid rgba(244, 241, 234, 0.85)',
            fontSize: 'max(11px, calc(10px * var(--n, 1)))',
            letterSpacing: '0.2em',
            opacity: pillHidden ? 0 : 1,
          }}
        >
          PICK A CONTAINER ↓
        </div>

        {/* Bottom-left Eyebrow (§3) */}
        <div
          className="font-mono-tech rv pointer-events-none absolute z-[4] text-[#F4F1EA] font-bold uppercase whitespace-nowrap"
          style={{
            left: 'calc(35px * var(--n, 1))',
            bottom: 'calc(14px * var(--n, 1))',
            fontSize: 'max(11px, calc(10px * var(--n, 1)))',
            letterSpacing: '0.22em',
          }}
        >
          KRISHNA’S DEPOT · 7 CONTAINERS · 2026
        </div>

        {/* Visually Hidden Accessible Container Menu (§3) */}
        <div id="menu" className="sr-only" aria-label="Container quick access">
          {CONTAINERS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => pickRef.current(c.id)}
            >
              {c.menuLabel}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
