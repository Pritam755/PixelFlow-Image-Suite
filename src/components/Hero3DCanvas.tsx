import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { ToolMode } from '../types/editor';
import {
  buildFormatStackAssembly,
  buildImageFrameAssembly,
  buildPixelVoxelField,
  disposeSceneResources,
} from '../utils/hero3dBuilder';
import { dampValue, getToolScenePose } from '../utils/motion3d';
import type { ThemeMode } from '../utils/theme';

interface Hero3DCanvasProps {
  activeTool: ToolMode;
  isDragging: boolean;
  theme: ThemeMode;
}

// Pre-allocated module-scope scratch objects to guarantee zero GC inside render loop
const _dummy = new THREE.Object3D();
const _targetAccent = new THREE.Color();
const _targetSecondary = new THREE.Color();
const _targetFog = new THREE.Color();
const _targetHemiSky = new THREE.Color();
const _targetHemiGround = new THREE.Color();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function Hero3DCanvas({ activeTool, isDragging, theme }: Hero3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const activeToolRef = useRef<ToolMode>(activeTool);
  const isDraggingRef = useRef<boolean>(isDragging);
  const themeRef = useRef<ThemeMode>(theme);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  activeToolRef.current = activeTool;
  isDraggingRef.current = isDragging;
  themeRef.current = theme;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 360);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialDark = themeRef.current === 'dark';
    const sceneFog = new THREE.Fog(initialDark ? 0x0b1120 : 0xf8fafc, 16, 30);
    scene.fog = sceneFog;

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 45);
    camera.position.set(0, 0.25, 11.2);
    camera.lookAt(0, 0, 0);

    // Mandatory studio environment map on every device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    // Balanced warm/cool 3-point studio lighting rig
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.35);
    keyLight.position.set(5.5, 7.5, 8.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -8;
      keyLight.shadow.camera.right = 8;
      keyLight.shadow.camera.top = 5;
      keyLight.shadow.camera.bottom = -5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const hemiFill = new THREE.HemisphereLight(
      initialDark ? 0x3b82f6 : 0xeff6ff,
      initialDark ? 0x0f172a : 0xcbd5e1,
      initialDark ? 0.85 : 0.95
    );
    scene.add(hemiFill);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, initialDark ? 1.15 : 0.7);
    rimLight.position.set(-6, -2, -5);
    scene.add(rimLight);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Build composite 3D procedural hero subjects
    const frameAssembly = buildImageFrameAssembly(maxAnisotropy, isSoftwareGl);
    const stackAssembly = buildFormatStackAssembly(maxAnisotropy, isSoftwareGl);
    const voxelField = buildPixelVoxelField();

    scene.add(frameAssembly.group);
    scene.add(stackAssembly.group);
    scene.add(voxelField.mesh);

    // Position flanking assemblies cleanly outside the central hero text/dropzone corridor
    function layoutForViewport(w: number, h: number) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);

      const isCompact = w < 1024;
      const isNarrow = w < 640;

      if (isNarrow) {
        // Subtle distant corner framing on mobile so text & dropzone remain ultra clean
        frameAssembly.group.position.set(-2.35, 2.35, -3.2);
        frameAssembly.group.scale.setScalar(0.56);
        stackAssembly.group.position.set(2.35, -2.1, -3.2);
        stackAssembly.group.scale.setScalar(0.52);
      } else if (isCompact) {
        frameAssembly.group.position.set(-3.95, 0.55, -1.6);
        frameAssembly.group.scale.setScalar(0.74);
        stackAssembly.group.position.set(3.95, -0.25, -1.6);
        stackAssembly.group.scale.setScalar(0.72);
      } else {
        const flankX = Math.min(4.85, Math.max(4.25, (w / 1440) * 4.72));
        frameAssembly.group.position.set(-flankX, 0.3, -0.2);
        frameAssembly.group.scale.setScalar(0.98);
        stackAssembly.group.position.set(flankX, -0.1, -0.3);
        stackAssembly.group.scale.setScalar(0.96);
      }
    }

    layoutForViewport(width, height);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Smooth pointer parallax state (stored in mutable locals, zero React setState)
    let pointerTargetX = 0;
    let pointerTargetY = 0;
    let pointerX = 0;
    let pointerY = 0;

    function handlePointerMove(e: PointerEvent) {
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      pointerTargetX = (e.clientX / vw - 0.5) * 2;
      pointerTargetY = (e.clientY / vh - 0.5) * 2;
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nextW = Math.max(Math.round(entry.contentRect.width), 320);
      const nextH = Math.max(Math.round(entry.contentRect.height), 360);
      layoutForViewport(nextW, nextH);
      if (prefersReducedMotion) {
        renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(container);

    // Pause animation when hero is scrolled out of view or tab is hidden
    let isInView = true;
    let isContextLost = false;
    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    // Damped choreography state
    const initialPose = getToolScenePose(activeToolRef.current);
    let curScaleX = initialPose.frameScaleX;
    let curScaleY = initialPose.frameScaleY;
    let curBracketInset = initialPose.bracketInset;
    let curLayerSpacing = initialPose.layerSpacing;
    let curLayerFan = initialPose.layerFanAngle;
    let curDragBoost = 0;
    let baseFrameX = frameAssembly.group.position.x;
    let baseFrameY = frameAssembly.group.position.y;
    let baseStackX = stackAssembly.group.position.x;
    let baseStackY = stackAssembly.group.position.y;

    function syncBasePositions() {
      const w = container?.clientWidth || 1440;
      if (w < 640) {
        baseFrameX = -2.35;
        baseFrameY = 2.35;
        baseStackX = 2.35;
        baseStackY = -2.1;
      } else if (w < 1024) {
        baseFrameX = -3.95;
        baseFrameY = 0.55;
        baseStackX = 3.95;
        baseStackY = -0.25;
      } else {
        const flankX = Math.min(4.85, Math.max(4.25, (w / 1440) * 4.72));
        baseFrameX = -flankX;
        baseFrameY = 0.3;
        baseStackX = flankX;
        baseStackY = -0.1;
      }
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext();
      if (typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext) {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 90);
      }
    }

    function updateScene(dt: number) {
      elapsed += dt;
      syncBasePositions();

      const pose = getToolScenePose(activeToolRef.current);
      const dragTarget = isDraggingRef.current ? 1 : 0;

      pointerX = dampValue(pointerX, pointerTargetX, 4.5, dt);
      pointerY = dampValue(pointerY, pointerTargetY, 4.5, dt);
      curScaleX = dampValue(curScaleX, pose.frameScaleX, 4.0, dt);
      curScaleY = dampValue(curScaleY, pose.frameScaleY, 4.0, dt);
      curBracketInset = dampValue(curBracketInset, pose.bracketInset, 4.5, dt);
      curLayerSpacing = dampValue(curLayerSpacing, pose.layerSpacing, 4.0, dt);
      curLayerFan = dampValue(curLayerFan, pose.layerFanAngle, 4.0, dt);
      curDragBoost = dampValue(curDragBoost, dragTarget, 5.5, dt);

      // Smoothly tint accents per active tool and adapt fog/lighting to active theme
      const isDarkNow = themeRef.current === 'dark';
      const colorStep = Math.min(1, dt * 6);
      _targetAccent.setHex(pose.accentHex);
      _targetSecondary.setHex(pose.secondaryHex);
      _targetFog.setHex(isDarkNow ? 0x0b1120 : 0xf8fafc);
      _targetHemiSky.setHex(isDarkNow ? 0x3b82f6 : 0xeff6ff);
      _targetHemiGround.setHex(isDarkNow ? 0x0f172a : 0xcbd5e1);

      frameAssembly.accentMaterial.color.lerp(_targetAccent, colorStep);
      stackAssembly.ringMaterial.color.lerp(_targetSecondary, colorStep);
      sceneFog.color.lerp(_targetFog, colorStep);
      hemiFill.color.lerp(_targetHemiSky, colorStep);
      hemiFill.groundColor.lerp(_targetHemiGround, colorStep);
      rimLight.intensity = dampValue(rimLight.intensity, isDarkNow ? 1.15 : 0.7, 5, dt);

      // Gentle camera parallax response
      camera.position.x = dampValue(camera.position.x, pointerX * 0.42, 3.5, dt);
      camera.position.y = dampValue(camera.position.y, 0.25 - pointerY * 0.28, 3.5, dt);
      camera.lookAt(0, 0, 0);

      // Left Hero Assembly: Precision Image Frame + Crop Brackets
      const breathX = 1 + Math.sin(elapsed * 1.15) * 0.035;
      const breathY = 1 + Math.cos(elapsed * 1.15) * 0.025;
      const baseScaleFactor = (container?.clientWidth || 1440) < 640 ? 0.56 : (container?.clientWidth || 1440) < 1024 ? 0.74 : 0.98;

      frameAssembly.group.position.x = baseFrameX + curDragBoost * 0.42 + pointerX * 0.12;
      frameAssembly.group.position.y = baseFrameY + Math.sin(elapsed * 0.95) * 0.22 - pointerY * 0.1;
      frameAssembly.group.scale.set(
        baseScaleFactor * curScaleX * breathX,
        baseScaleFactor * curScaleY * breathY,
        baseScaleFactor
      );

      if (pose.steppedRotation) {
        const steppedAngle = Math.floor(elapsed * 0.55) * (Math.PI / 2);
        frameAssembly.group.rotation.z = dampValue(
          frameAssembly.group.rotation.z,
          steppedAngle,
          4.5,
          dt
        );
      } else {
        frameAssembly.group.rotation.z = dampValue(
          frameAssembly.group.rotation.z,
          Math.sin(elapsed * 0.65) * 0.06,
          4.0,
          dt
        );
      }
      frameAssembly.group.rotation.y = 0.34 + Math.sin(elapsed * 0.72) * 0.16 + pointerX * 0.14;
      frameAssembly.group.rotation.x = -0.1 + Math.cos(elapsed * 0.6) * 0.08 + pointerY * 0.1;

      // Animate corner crop L-brackets pulsing inward/outward
      const bracketPulse = curBracketInset + Math.sin(elapsed * 1.8) * 0.045;
      for (let i = 0; i < frameAssembly.brackets.length; i++) {
        const b = frameAssembly.brackets[i];
        const sx = b.userData.signX as number;
        const sy = b.userData.signY as number;
        b.position.x = sx * (1.18 - bracketPulse);
        b.position.y = sy * (0.9 - bracketPulse * 0.76);
        b.position.z = 0.19 + curDragBoost * 0.08;
      }

      frameAssembly.glassPlate.position.z = 0.26 + Math.sin(elapsed * 1.3) * 0.04;

      // Right Hero Assembly: Multi-Layer Format & Compression Stack
      const stackBaseScale = (container?.clientWidth || 1440) < 640 ? 0.52 : (container?.clientWidth || 1440) < 1024 ? 0.72 : 0.96;
      stackAssembly.group.position.x = baseStackX - curDragBoost * 0.42 + pointerX * 0.14;
      stackAssembly.group.position.y = baseStackY + Math.cos(elapsed * 0.85) * 0.24 - pointerY * 0.1;
      stackAssembly.group.scale.setScalar(stackBaseScale * (1 + curDragBoost * 0.06));
      stackAssembly.group.rotation.y = -0.38 + Math.cos(elapsed * 0.68) * 0.18 + pointerX * 0.15;
      stackAssembly.group.rotation.x = 0.12 + Math.sin(elapsed * 0.58) * 0.09 + pointerY * 0.1;

      const compressionWave = Math.sin(elapsed * 1.35) * 0.06;
      const effectiveSpacing = Math.max(0.14, curLayerSpacing + compressionWave - curDragBoost * 0.06);

      for (let i = 0; i < stackAssembly.layers.length; i++) {
        const layer = stackAssembly.layers[i];
        const offset = i - 1; // -1, 0, +1
        layer.position.z = offset * effectiveSpacing;
        layer.position.y = offset * 0.08;
        layer.rotation.z = offset * curLayerFan + Math.sin(elapsed * 0.9 + i) * 0.04;
      }

      stackAssembly.ringMesh.rotation.z = elapsed * 0.35;
      stackAssembly.ringMesh.rotation.x = Math.PI * 0.18 + Math.sin(elapsed * 0.7) * 0.12;

      // Ambient instanced architectural pixel voxels
      for (let i = 0; i < voxelField.seeds.length; i++) {
        const s = voxelField.seeds[i];
        _dummy.position.set(
          s.baseX + Math.cos(elapsed * s.speed + s.phase) * 0.18,
          s.baseY + Math.sin(elapsed * s.speed * 1.15 + s.phase) * 0.26,
          s.baseZ + Math.sin(elapsed * 0.5 + s.phase) * 0.15
        );
        _dummy.rotation.set(
          elapsed * s.rotSpeedX + s.phase,
          elapsed * s.rotSpeedY + s.phase,
          0
        );
        _dummy.scale.setScalar(s.scale * (1 + curDragBoost * 0.12));
        _dummy.updateMatrix();
        voxelField.mesh.setMatrixAt(i, _dummy.matrix);
      }
      voxelField.mesh.instanceMatrix.needsUpdate = true;
    }

    function tick() {
      if (disposed || isContextLost) return;
      if (document.hidden || !isInView) {
        frameId = window.setTimeout(tick, 250);
        return;
      }

      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      updateScene(dt);
      renderer.render(scene, camera);

      if (prefersReducedMotion) return;

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    function handleContextLost(e: Event) {
      e.preventDefault();
      isContextLost = true;
    }

    function handleContextRestored() {
      isContextLost = false;
      lastTime = performance.now();
      tick();
    }

    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    // Kick off first frame cleanly
    updateScene(0.016);
    renderer.render(scene, camera);
    if (!prefersReducedMotion) {
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      disposeSceneResources(scene);
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div
        aria-hidden="true"
        data-testid="hero-3d-fallback"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -left-16 top-16 w-64 h-48 rounded-2xl border border-[#BFDBFE] dark:border-[#1E3A8A] bg-gradient-to-br from-[#EFF6FF] to-white dark:from-[#172554]/60 dark:to-[#0F172A] shadow-lg opacity-70 -rotate-12" />
        <div className="absolute -right-16 top-28 w-56 h-56 rounded-2xl border border-[#BFDBFE] dark:border-[#1E3A8A] bg-gradient-to-tr from-[#DBEAFE] to-white dark:from-[#1E3A8A]/50 dark:to-[#0F172A] shadow-lg opacity-70 rotate-12" />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="hero-3d-canvas"
      data-tool-pose={activeTool}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full overflow-hidden"
    />
  );
}
