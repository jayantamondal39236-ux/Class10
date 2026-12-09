import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SubjectFilter } from '../types';

interface Interactive3DBackgroundProps {
  darkMode: boolean;
  activeSubject: SubjectFilter;
}

const SUBJECT_ACCENT_HEX: Record<SubjectFilter, number> = {
  'All Subjects': 0x0284c7,
  Mathematics: 0x0284c7,
  'Physical Science': 0x4f46e5,
  'Life Science': 0x059669,
  History: 0xd97706,
  Geography: 0x0d9488,
  English: 0x7c3aed,
  'First Language': 0xe11d48,
};

const SUBJECT_ACCENT_CSS: Record<SubjectFilter, string> = {
  'All Subjects': '14, 165, 233',
  Mathematics: '14, 165, 233',
  'Physical Science': '99, 102, 241',
  'Life Science': '16, 185, 129',
  History: '245, 158, 11',
  Geography: '20, 184, 166',
  English: '139, 92, 246',
  'First Language': '244, 63, 94',
};

const ACADEMIC_GLYPHS = ['π', '∑', 'Δ', '√', 'θ', '∞', 'α', 'λ'];

interface CursorParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  glyph?: string;
}

interface TouchRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

// Pre-allocated math helpers (zero GC inside animation loop)
const _dummy = new THREE.Object3D();
const _targetBgColor = new THREE.Color();
const _targetAccentColor = new THREE.Color();
const _instanceColor = new THREE.Color();

export function Interactive3DBackground({
  darkMode,
  activeSubject,
}: Interactive3DBackgroundProps) {
  const webglMountRef = useRef<HTMLDivElement>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement>(null);

  const themeRef = useRef(darkMode);
  const subjectRef = useRef(activeSubject);

  useEffect(() => {
    themeRef.current = darkMode;
  }, [darkMode]);

  useEffect(() => {
    subjectRef.current = activeSubject;
  }, [activeSubject]);

  useEffect(() => {
    const mountEl = webglMountRef.current;
    const fxCanvas = fxCanvasRef.current;
    if (!mountEl || !fxCanvas) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    // Probe software WebGL once cleanly
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    // Pointer state shared by both 3D scene and 2D interactive cursor FX
    const pointer = {
      nx: 0,
      ny: 0,
      smoothNx: 0,
      smoothNy: 0,
      screenX: window.innerWidth * 0.5,
      screenY: window.innerHeight * 0.4,
      active: false,
      pulseStrength: 0,
    };

    const particles: CursorParticle[] = [];
    const ripples: TouchRipple[] = [];
    let lastSpawnTime = 0;

    const spawnPointerTrail = (x: number, y: number, burstCount: number) => {
      if (prefersReducedMotion) return;
      const now = performance.now();
      if (burstCount === 1 && now - lastSpawnTime < 22) return;
      lastSpawnTime = now;

      for (let i = 0; i < burstCount; i++) {
        if (particles.length > 75) particles.shift();
        const angle = Math.random() * Math.PI * 2;
        const speed = burstCount > 2 ? 1.1 + Math.random() * 2.4 : 0.35 + Math.random() * 0.9;
        const showGlyph = Math.random() < (burstCount > 2 ? 0.35 : 0.16);
        particles.push({
          x: x + (Math.random() - 0.5) * 8,
          y: y + (Math.random() - 0.5) * 8,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.35,
          life: 0,
          maxLife: burstCount > 2 ? 46 + Math.random() * 24 : 32 + Math.random() * 18,
          size: showGlyph ? 11 + Math.random() * 4 : 2 + Math.random() * 2.4,
          glyph: showGlyph
            ? ACADEMIC_GLYPHS[Math.floor(Math.random() * ACADEMIC_GLYPHS.length)]
            : undefined,
        });
      }
    };

    const spawnRipple = (x: number, y: number) => {
      if (prefersReducedMotion) return;
      if (ripples.length > 10) ripples.shift();
      ripples.push({
        x,
        y,
        radius: 6,
        maxRadius: 95,
        alpha: 0.65,
      });
      pointer.pulseStrength = 1;
    };

    const updatePointerCoords = (clientX: number, clientY: number) => {
      pointer.screenX = clientX;
      pointer.screenY = clientY;
      pointer.nx = (clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointer.ny = -(clientY / Math.max(1, window.innerHeight)) * 2 + 1;
      pointer.active = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointerCoords(e.clientX, e.clientY);
      spawnPointerTrail(e.clientX, e.clientY, 1);
    };

    const onPointerDown = (e: PointerEvent) => {
      updatePointerCoords(e.clientX, e.clientY);
      spawnRipple(e.clientX, e.clientY);
      spawnPointerTrail(e.clientX, e.clientY, 7);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const t = e.touches[0];
        updatePointerCoords(t.clientX, t.clientY);
        spawnPointerTrail(t.clientX, t.clientY, 2);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    // Setup 2D FX Overlay Canvas
    const fxCtx = fxCanvas.getContext('2d');
    const resizeFxCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      fxCanvas.width = Math.floor(window.innerWidth * dpr);
      fxCanvas.height = Math.floor(window.innerHeight * dpr);
      fxCanvas.style.width = `${window.innerWidth}px`;
      fxCanvas.style.height = `${window.innerHeight}px`;
      if (fxCtx) {
        fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };
    resizeFxCanvas();

    // Setup Three.js Renderer, Scene & Camera
    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      renderer = null;
    }

    const scene = new THREE.Scene();
    const initialBg = themeRef.current ? 0x020617 : 0xf1f5f9;
    scene.background = new THREE.Color(initialBg);
    scene.fog = new THREE.FogExp2(initialBg, 0.032);

    const camera = new THREE.PerspectiveCamera(
      48,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      120
    );
    camera.position.set(0, 3.2, 16.5);

    const geometriesToDispose: THREE.BufferGeometry[] = [];
    const materialsToDispose: THREE.Material[] = [];
    let envTexture: THREE.Texture | null = null;

    // Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.45);
    keyLight.position.set(8, 12, 10);
    scene.add(keyLight);

    const accentLight = new THREE.PointLight(
      SUBJECT_ACCENT_HEX[subjectRef.current],
      3.5,
      45,
      1.3
    );
    accentLight.position.set(0, 2, 7);
    scene.add(accentLight);

    // Materials
    const primaryMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.72,
      roughness: 0.24,
    });
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.88,
      roughness: 0.16,
    });
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      metalness: 0.35,
      roughness: 0.45,
    });
    const waveMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.5,
      roughness: 0.3,
    });
    materialsToDispose.push(primaryMat, ringMat, coreMat, waveMat);

    // Composite 3D Sculpture 1: Geometric Astrolabe (Left flank)
    const astrolabeGroup = new THREE.Group();
    const astroCoreGeo = new THREE.IcosahedronGeometry(1.15, 0);
    const astroRing1Geo = new THREE.TorusGeometry(1.8, 0.055, 16, 64);
    const astroRing2Geo = new THREE.TorusGeometry(2.25, 0.04, 16, 64);
    const astroNodeGeo = new THREE.OctahedronGeometry(0.22, 0);
    geometriesToDispose.push(astroCoreGeo, astroRing1Geo, astroRing2Geo, astroNodeGeo);

    const astroCore = new THREE.Mesh(astroCoreGeo, primaryMat);
    const astroRing1 = new THREE.Mesh(astroRing1Geo, ringMat);
    astroRing1.rotation.x = Math.PI / 3;
    const astroRing2 = new THREE.Mesh(astroRing2Geo, coreMat);
    astroRing2.rotation.y = Math.PI / 4;
    const astroSat1 = new THREE.Mesh(astroNodeGeo, ringMat);
    astroSat1.position.set(1.8, 0, 0);
    const astroSat2 = new THREE.Mesh(astroNodeGeo, primaryMat);
    astroSat2.position.set(-1.8, 0, 0);
    astrolabeGroup.add(astroCore, astroRing1, astroRing2, astroSat1, astroSat2);
    astrolabeGroup.position.set(-7.5, 2.5, -3.5);
    scene.add(astrolabeGroup);

    // Composite 3D Sculpture 2: Molecular Orbital Cluster (Right flank)
    const moleculeGroup = new THREE.Group();
    const molCenterGeo = new THREE.DodecahedronGeometry(0.95, 0);
    const molOrbitGeo = new THREE.TorusGeometry(1.9, 0.045, 16, 64);
    const molAtomGeo = new THREE.SphereGeometry(0.26, 20, 20);
    geometriesToDispose.push(molCenterGeo, molOrbitGeo, molAtomGeo);

    const molCenter = new THREE.Mesh(molCenterGeo, coreMat);
    const molOrbit1 = new THREE.Mesh(molOrbitGeo, ringMat);
    molOrbit1.rotation.set(0.6, 0.4, 0);
    const molOrbit2 = new THREE.Mesh(molOrbitGeo, primaryMat);
    molOrbit2.rotation.set(-0.6, -0.5, 0.7);
    const molAtom1 = new THREE.Mesh(molAtomGeo, primaryMat);
    molAtom1.position.set(1.9, 0, 0);
    const molAtom2 = new THREE.Mesh(molAtomGeo, ringMat);
    molAtom2.position.set(0, 1.9, 0);
    moleculeGroup.add(molCenter, molOrbit1, molOrbit2, molAtom1, molAtom2);
    moleculeGroup.position.set(7.6, 1.8, -4.5);
    scene.add(moleculeGroup);

    // Composite 3D Sculpture 3: Parametric Torus Knot Beacon (Upper depth)
    const beaconGroup = new THREE.Group();
    const knotGeo = new THREE.TorusKnotGeometry(1.0, 0.24, 96, 16);
    const beaconHaloGeo = new THREE.TorusGeometry(1.95, 0.035, 12, 64);
    geometriesToDispose.push(knotGeo, beaconHaloGeo);

    const knotMesh = new THREE.Mesh(knotGeo, primaryMat);
    const beaconHalo = new THREE.Mesh(beaconHaloGeo, ringMat);
    beaconHalo.rotation.x = Math.PI / 2.3;
    beaconGroup.add(knotMesh, beaconHalo);
    beaconGroup.position.set(0.5, 4.8, -8.5);
    scene.add(beaconGroup);

    // Kinetic 3D Wave Field (InstancedMesh)
    const cols = 22;
    const rows = 14;
    const totalNodes = cols * rows;
    const nodeGeo = new THREE.OctahedronGeometry(0.14, 0);
    geometriesToDispose.push(nodeGeo);

    const waveInstanced = new THREE.InstancedMesh(nodeGeo, waveMat, totalNodes);
    waveInstanced.frustumCulled = false;
    scene.add(waveInstanced);

    if (renderer) {
      try {
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        renderer.setPixelRatio(
          isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
        );
        renderer.setSize(window.innerWidth, window.innerHeight);

        const pmremGenerator = new THREE.PMREMGenerator(renderer);
        envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = envTexture;
        pmremGenerator.dispose();

        mountEl.appendChild(renderer.domElement);
        renderer.domElement.style.display = 'block';
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';

        if (!isSoftwareGl) {
          renderer.compile(scene, camera);
        }
      } catch {
        renderer.dispose();
        renderer = null;
      }
    }

    const onResize = () => {
      resizeFxCanvas();
      if (!renderer) return;
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    };
    window.addEventListener('resize', onResize);

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    renderer?.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer?.domElement.addEventListener('webglcontextrestored', onContextRestored);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      if (!renderer || disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function drawCursorFxOverlay() {
      if (!fxCtx) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      fxCtx.clearRect(0, 0, w, h);

      if (prefersReducedMotion) return;

      const rgb = SUBJECT_ACCENT_CSS[subjectRef.current];
      const isDark = themeRef.current;

      // Subtle interactive radial glow following mouse/touch everywhere
      if (pointer.active) {
        const grad = fxCtx.createRadialGradient(
          pointer.screenX,
          pointer.screenY,
          0,
          pointer.screenX,
          pointer.screenY,
          120
        );
        grad.addColorStop(0, `rgba(${rgb}, ${isDark ? 0.16 : 0.11})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        fxCtx.fillStyle = grad;
        fxCtx.beginPath();
        fxCtx.arc(pointer.screenX, pointer.screenY, 120, 0, Math.PI * 2);
        fxCtx.fill();
      }

      // Update and render tap/click ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += (r.maxRadius - r.radius) * 0.12 + 1.2;
        r.alpha *= 0.93;
        if (r.alpha < 0.02 || r.radius >= r.maxRadius) {
          ripples.splice(i, 1);
          continue;
        }
        fxCtx.strokeStyle = `rgba(${rgb}, ${r.alpha})`;
        fxCtx.lineWidth = 1.5;
        fxCtx.beginPath();
        fxCtx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        fxCtx.stroke();
      }

      // Update particles & draw magnetic constellation filaments
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.97;
        p.vy *= 0.97;
        p.life += 1;

        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        const progress = p.life / p.maxLife;
        const alpha = (1 - progress) * (isDark ? 0.85 : 0.72);

        // Connect nearby sparks with subtle constellation line
        for (let j = i - 1; j >= Math.max(0, i - 6); j--) {
          const other = particles[j];
          const dx = p.x - other.x;
          const dy = p.y - other.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 4900) {
            fxCtx.strokeStyle = `rgba(${rgb}, ${alpha * 0.35})`;
            fxCtx.lineWidth = 0.9;
            fxCtx.beginPath();
            fxCtx.moveTo(p.x, p.y);
            fxCtx.lineTo(other.x, other.y);
            fxCtx.stroke();
          }
        }

        if (p.glyph) {
          fxCtx.font = `600 ${Math.round(p.size)}px "IBM Plex Mono", monospace`;
          fxCtx.fillStyle = `rgba(${rgb}, ${alpha})`;
          fxCtx.fillText(p.glyph, p.x, p.y);
        } else {
          fxCtx.fillStyle = `rgba(${rgb}, ${alpha})`;
          fxCtx.beginPath();
          fxCtx.arc(p.x, p.y, p.size * (1 - progress * 0.4), 0, Math.PI * 2);
          fxCtx.fill();
        }
      }
    }

    function tick() {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = prefersReducedMotion ? 0 : clock.getElapsedTime();

      // Smooth pointer damping
      pointer.smoothNx = THREE.MathUtils.damp(pointer.smoothNx, pointer.nx, 5, delta);
      pointer.smoothNy = THREE.MathUtils.damp(pointer.smoothNy, pointer.ny, 5, delta);
      pointer.pulseStrength = THREE.MathUtils.damp(pointer.pulseStrength, 0, 4, delta);

      // Update 2D interactive pointer/touch overlay
      drawCursorFxOverlay();

      if (renderer && !contextLost) {
        const isDark = themeRef.current;
        const accentHex = SUBJECT_ACCENT_HEX[subjectRef.current];

        // Smoothly morph scene palette between Light & Dark mode and Subject accents
        _targetBgColor.setHex(isDark ? 0x020617 : 0xf1f5f9);
        (scene.background as THREE.Color).lerp(_targetBgColor, 0.08);
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.copy(scene.background as THREE.Color);
        }

        _targetAccentColor.setHex(accentHex);
        accentLight.color.lerp(_targetAccentColor, 0.08);
        primaryMat.color.lerp(_targetAccentColor, 0.08);
        coreMat.color.lerp(_targetAccentColor, 0.04);
        hemiLight.intensity = isDark ? 0.65 : 1.05;

        // Smooth camera parallax reacting to pointer/touch position
        const targetCamX = pointer.smoothNx * 1.45;
        const targetCamY = 3.2 + pointer.smoothNy * 0.85;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 4, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 4, delta);
        camera.lookAt(0, 0.6, -3);

        // Animate 3D sculptures continuously + pointer reaction
        astrolabeGroup.rotation.y = elapsed * 0.28 + pointer.smoothNx * 0.65;
        astrolabeGroup.rotation.x = elapsed * 0.16 + pointer.smoothNy * 0.45;
        astrolabeGroup.position.y = 2.5 + Math.sin(elapsed * 0.9) * 0.35;

        moleculeGroup.rotation.y = -elapsed * 0.32 + pointer.smoothNx * 0.55;
        moleculeGroup.rotation.z = elapsed * 0.21 + pointer.smoothNy * 0.35;
        moleculeGroup.position.y = 1.8 + Math.cos(elapsed * 0.8) * 0.4;

        beaconGroup.rotation.x = elapsed * 0.24 + pointer.smoothNy * 0.5;
        beaconGroup.rotation.y = elapsed * 0.34 + pointer.smoothNx * 0.5;

        // Animate 3D Wave Field with continuous motion + cursor ripple attraction
        const cursorWorldX = pointer.smoothNx * 12;
        const cursorWorldZ = -pointer.smoothNy * 8 - 3;

        let idx = 0;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = (c - (cols - 1) / 2) * 1.35;
            const z = (r - (rows - 1) / 2) * 1.35 - 3.5;

            const distToCursor = Math.hypot(x - cursorWorldX, z - cursorWorldZ);
            const cursorLift = Math.exp(-distToCursor * 0.28) * (1.2 + pointer.pulseStrength * 1.6);

            const y =
              -2.9 +
              Math.sin(x * 0.45 + elapsed * 1.3) * 0.42 +
              Math.cos(z * 0.45 + elapsed * 1.05) * 0.38 +
              cursorLift;

            const scale = 0.85 + cursorLift * 0.45;
            _dummy.position.set(x, y, z);
            _dummy.rotation.set(elapsed * 0.6 + c * 0.1, elapsed * 0.5 + r * 0.1, 0);
            _dummy.scale.setScalar(scale);
            _dummy.updateMatrix();
            waveInstanced.setMatrixAt(idx, _dummy.matrix);

            _instanceColor.setHex(isDark ? 0x334155 : 0xcbd5e1);
            _instanceColor.lerp(
              _targetAccentColor,
              Math.min(1, 0.18 + cursorLift * 0.45)
            );
            waveInstanced.setColorAt(idx, _instanceColor);
            idx++;
          }
        }
        waveInstanced.instanceMatrix.needsUpdate = true;
        if (waveInstanced.instanceColor) {
          waveInstanced.instanceColor.needsUpdate = true;
        }

        // Light moves subtly with cursor
        accentLight.position.x = pointer.smoothNx * 9;
        accentLight.position.y = 2.2 + pointer.smoothNy * 4;

        try {
          renderer.render(scene, camera);
        } catch {
          contextLost = true;
        }
      }

      if (isSoftwareGl && renderer) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);

      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('resize', onResize);

      renderer?.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer?.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
      envTexture?.dispose();

      if (renderer) {
        if (renderer.domElement.parentNode === mountEl) {
          mountEl.removeChild(renderer.domElement);
        }
        renderer.dispose();
      }
    };
  }, []);

  return (
    <>
      <div
        ref={webglMountRef}
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-slate-100 dark:bg-slate-950"
        aria-hidden="true"
      />
      <canvas
        ref={fxCanvasRef}
        className="fixed inset-0 z-30 pointer-events-none"
        aria-hidden="true"
      />
    </>
  );
}
