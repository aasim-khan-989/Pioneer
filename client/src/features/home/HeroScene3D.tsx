import { useEffect, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { clamp, damp, readThemeColor } from '@/lib/webgl';
import { HERO_SLIDES, type HeroSlide } from './heroSlides';

const SHEET_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  uniform float uScroll;
  uniform float uReveal;
  uniform float uTransition;
  uniform vec2 uPointer;
  uniform vec2 uPointerVel;

  varying vec2 vUv;
  varying float vWave;
  varying float vShade;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Gentle printed-sheet breathing + scroll-coupled tension
    float edgeDist = length(uv - 0.5);
    float breathe = sin(uv.x * 3.8 + uTime * 1.15) * cos(uv.y * 2.9 + uTime * 0.85) * 0.032;

    // Tactile ripple reacting to cursor sweep
    float dPointer = distance(uv, uPointer);
    float ripple = exp(-dPointer * 5.2) * sin(dPointer * 18.0 - uTime * 5.0) * 0.065 * uHover;

    // Subtle drag/velocity flex across the sheet
    float velBend = (uv.x - 0.5) * uPointerVel.x * 0.14 + (uv.y - 0.5) * uPointerVel.y * 0.11;

    // Slight bow during cross-print scan transition
    float transPulse = sin(uTransition * 3.14159265);
    float transWave = sin(uv.y * 8.0 - uTransition * 9.0) * 0.06 * transPulse;

    // Slight curve while entering view
    float scrollBow = sin(uv.y * 3.14159265) * uScroll * 0.18;

    float z = breathe + ripple + velBend + transWave + scrollBow;
    pos.z += z * (0.45 + 0.55 * smoothstep(0.0, 0.5, edgeDist + 0.15));

    vWave = z;
    vShade = clamp(0.5 + (z * 3.2), 0.0, 1.0);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const SHEET_FRAGMENT = /* glsl */ `
  uniform sampler2D uTexCurrent;
  uniform sampler2D uTexPrev;
  uniform float uTexCurrentAspect;
  uniform float uTexPrevAspect;
  uniform float uPlaneAspect;
  uniform float uTime;
  uniform float uReveal;
  uniform float uTransition;
  uniform float uHover;
  uniform vec2 uPointer;
  uniform vec2 uPointerVel;
  uniform vec3 uColorAccent;
  uniform vec3 uColorCyan;
  uniform vec3 uColorMagenta;
  uniform vec3 uColorInk;

  varying vec2 vUv;
  varying float vWave;
  varying float vShade;

  vec2 coverUv(vec2 uv, float texAspect, float planeAspect) {
    vec2 s = vec2(1.0);
    if (planeAspect > texAspect) {
      s.y = texAspect / planeAspect;
    } else {
      s.x = planeAspect / texAspect;
    }
    return (uv - 0.5) * s + 0.5;
  }

  vec3 sampleWithCmykShift(sampler2D tex, vec2 uv, vec2 shift) {
    float r = texture2D(tex, clamp(uv + shift, 0.002, 0.998)).r;
    float g = texture2D(tex, clamp(uv, 0.002, 0.998)).g;
    float b = texture2D(tex, clamp(uv - shift, 0.002, 0.998)).b;
    return vec3(r, g, b);
  }

  float halftone(vec2 uv, float scale) {
    vec2 cell = fract(uv * scale) - 0.5;
    return 1.0 - smoothstep(0.14, 0.24, length(cell));
  }

  void main() {
    // Dynamic chromatic registration shift driven by pointer velocity + transition pulse
    float transPulse = sin(uTransition * 3.14159265);
    vec2 cmykShift = uPointerVel * 0.011 + vec2(transPulse * 0.014, 0.0);

    vec2 uvCurr = coverUv(vUv, uTexCurrentAspect, uPlaneAspect);
    vec2 uvPrev = coverUv(vUv, uTexPrevAspect, uPlaneAspect);

    // Subtle zoom breathing on hover
    uvCurr = (uvCurr - 0.5) * (1.0 - uHover * 0.032) + 0.5;
    uvPrev = (uvPrev - 0.5) * (1.0 - uHover * 0.032) + 0.5;

    vec3 colCurr = sampleWithCmykShift(uTexCurrent, uvCurr, cmykShift);
    vec3 colPrev = sampleWithCmykShift(uTexPrev, uvPrev, cmykShift * 0.6);

    // Cross-print wipe between slides (top -> bottom scanline)
    float wipePos = 1.0 - uTransition;
    float wipeEdge = smoothstep(wipePos - 0.04, wipePos + 0.02, vUv.y);
    vec3 col = mix(colPrev, colCurr, wipeEdge);

    // Printhead beam during cross-print transition
    float transBeam = exp(-pow((vUv.y - wipePos) * 44.0, 2.0)) * transPulse;
    float transCyan = exp(-pow((vUv.y - (wipePos + 0.016)) * 65.0, 2.0)) * transPulse;
    float transMag  = exp(-pow((vUv.y - (wipePos - 0.016)) * 65.0, 2.0)) * transPulse;
    col += uColorAccent * transBeam * 0.95;
    col += uColorCyan * transCyan * 0.55;
    col += uColorMagenta * transMag * 0.55;

    // Initial opening print-pass reveal (prints top -> bottom on first render)
    float revPos = 1.0 - uReveal;
    float printedMask = smoothstep(revPos - 0.025, revPos + 0.02, vUv.y);

    // Blueprint / unprinted proof substrate visible ahead of the printhead
    float gridX = smoothstep(0.95, 1.0, abs(sin(vUv.x * 32.0)));
    float gridY = smoothstep(0.95, 1.0, abs(sin(vUv.y * 40.0)));
    float dots = halftone(vUv, 42.0);
    vec3 substrate = uColorInk * 1.35 + vec3(0.05) * (gridX + gridY) + uColorAccent * dots * 0.09;

    col = mix(substrate, col, printedMask);

    // Luminous laser printhead bar during opening render
    float revActive = step(0.01, uReveal) * (1.0 - smoothstep(0.92, 1.0, uReveal));
    float revBeam = exp(-pow((vUv.y - revPos) * 52.0, 2.0)) * revActive;
    float revCyan = exp(-pow((vUv.y - (revPos + 0.018)) * 75.0, 2.0)) * revActive;
    float revMag  = exp(-pow((vUv.y - (revPos - 0.018)) * 75.0, 2.0)) * revActive;
    col += uColorAccent * revBeam * 1.15;
    col += uColorCyan * revCyan * 0.65;
    col += uColorMagenta * revMag * 0.65;

    // Glossy UV spot-laminate specular sheen following pointer
    float distSpec = distance(vUv, uPointer);
    float spec = exp(-distSpec * 3.4) * (0.14 + 0.16 * uHover);
    col += mix(vec3(1.0), uColorAccent, 0.25) * spec * printedMask;

    // Gentle halftone texture modulation on hover
    float ht = halftone(vUv, 108.0);
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(col, col * (0.86 + 0.22 * ht), uHover * 0.16 * (1.0 - lum) * printedMask);

    // Slight physical wave shading
    col *= 0.94 + vShade * 0.12;

    // Subtle edge vignette for depth against ink background
    vec2 vigUv = vUv - 0.5;
    float vig = smoothstep(0.86, 0.26, length(vigUv));
    col *= 0.8 + 0.2 * vig;

    // Crisp micro-hairline inner border framing the print sheet
    float bx = step(vUv.x, 0.004) + step(0.996, vUv.x);
    float by = step(vUv.y, 0.0035) + step(0.9965, vUv.y);
    float border = clamp(bx + by, 0.0, 1.0);
    col = mix(col, uColorAccent, border * 0.35);

    gl_FragColor = vec4(col, 1.0);
  }
`;

interface HeroScene3DProps {
  /** Container covering the entire hero opening band. */
  containerRef: RefObject<HTMLElement | null>;
  /** Placeholder DOM element in the right column where the 3D print sheet aligns. */
  slotRef: RefObject<HTMLDivElement | null>;
  /** Index into HERO_SLIDES currently active. */
  activeIndex: number;
  /** Called once the first texture has uploaded and rendered its first frame. */
  onReady?: () => void;
}

/**
 * Full-hero Three.js WebGL stage combining an architectural floating CMYK
 * registration prism sculpture + dust field with a live GLSL shader-rendered
 * front-page print sheet aligned directly to the hero's image frame.
 */
export function HeroScene3D({ containerRef, slotRef, activeIndex, onReady }: HeroScene3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeIndexRef = useRef(activeIndex);
  const switchSlideRef = useRef<((index: number) => void) | null>(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useEffect(() => {
    activeIndexRef.current = activeIndex;
    switchSlideRef.current?.(activeIndex);
  }, [activeIndex]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    // Read semantic design tokens live from :root so WebGL matches styles/index.css
    const inkHex = readThemeColor('--color-ink', '#101013');
    const paperHex = readThemeColor('--color-paper', '#f6f3ec');
    const accentHex = readThemeColor('--color-accent', '#ffc21f');
    const cyanHex = readThemeColor('--color-process-cyan', '#26b6e6');
    const magentaHex = readThemeColor('--color-process-magenta', '#ea3a8c');
    const yellowHex = readThemeColor('--color-process-yellow', '#ffd21e');

    const colorInk = new THREE.Color(inkHex);
    const colorPaper = new THREE.Color(paperHex);
    const colorAccent = new THREE.Color(accentHex);
    const colorCyan = new THREE.Color(cyanHex);
    const colorMagenta = new THREE.Color(magentaHex);
    const colorYellow = new THREE.Color(yellowHex);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 0, 10);

    // ── Studio lighting rig ────────────────────────────────────────────────
    const ambient = new THREE.AmbientLight(colorPaper, 0.7);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(colorPaper, 2.2);
    keyLight.position.set(5, 6, 7);
    scene.add(keyLight);

    const accentLight = new THREE.PointLight(colorAccent, 18, 22, 1.5);
    accentLight.position.set(-4.5, 2.2, 4.5);
    scene.add(accentLight);

    const cyanLight = new THREE.PointLight(colorCyan, 14, 22, 1.5);
    cyanLight.position.set(4.5, -2.5, 3.8);
    scene.add(cyanLight);

    const magentaLight = new THREE.PointLight(colorMagenta, 10, 20, 1.6);
    magentaLight.position.set(0.5, 4.2, -2.5);
    scene.add(magentaLight);

    // ── Sculpted 3D CMYK Registration & Acrylic Backdrop Rig ───────────────
    const rig = new THREE.Group();
    scene.add(rig);

    // Main dark anodized outer ring
    const outerTorusGeo = new THREE.TorusGeometry(3.45, 0.055, 18, 128);
    const outerTorusMat = new THREE.MeshStandardMaterial({
      color: colorInk.clone().offsetHSL(0, 0, 0.14),
      metalness: 0.72,
      roughness: 0.28,
    });
    const outerTorus = new THREE.Mesh(outerTorusGeo, outerTorusMat);
    outerTorus.rotation.x = 0.62;
    outerTorus.rotation.y = -0.35;
    rig.add(outerTorus);

    // Signal-yellow wireframe precision ring
    const wireRingGeo = new THREE.TorusGeometry(2.68, 0.025, 10, 96);
    const wireRingMat = new THREE.MeshBasicMaterial({
      color: colorAccent,
      transparent: true,
      opacity: 0.42,
      wireframe: true,
    });
    const wireRing = new THREE.Mesh(wireRingGeo, wireRingMat);
    wireRing.rotation.x = -0.82;
    wireRing.rotation.y = 0.48;
    rig.add(wireRing);

    // Orbiting CMYK acrylic arc segments (iconic print-house geometry)
    const arcSpecs = [
      { radius: 4.15, tube: 0.06, arc: Math.PI * 0.55, color: colorCyan, rotZ: 0.2, rotX: 0.9 },
      { radius: 4.15, tube: 0.06, arc: Math.PI * 0.45, color: colorMagenta, rotZ: 2.3, rotX: 0.9 },
      { radius: 4.15, tube: 0.06, arc: Math.PI * 0.5, color: colorYellow, rotZ: 4.2, rotX: 0.9 },
    ];
    const arcGeos: THREE.BufferGeometry[] = [];
    const arcMats: THREE.Material[] = [];
    const arcGroup = new THREE.Group();
    arcSpecs.forEach((spec) => {
      const g = new THREE.TorusGeometry(spec.radius, spec.tube, 16, 72, spec.arc);
      const m = new THREE.MeshStandardMaterial({
        color: spec.color,
        emissive: spec.color,
        emissiveIntensity: 0.2,
        metalness: 0.35,
        roughness: 0.18,
        transparent: true,
        opacity: 0.54,
      });
      const mesh = new THREE.Mesh(g, m);
      mesh.rotation.x = spec.rotX;
      mesh.rotation.z = spec.rotZ;
      arcGroup.add(mesh);
      arcGeos.push(g);
      arcMats.push(m);
    });
    rig.add(arcGroup);

    // Floating translucent acrylic swatch plates in 3D space
    const swatchGeo = new THREE.BoxGeometry(0.68, 0.92, 0.045);
    const swatchColors = [colorCyan, colorMagenta, colorYellow, colorPaper];
    const swatchMats: THREE.Material[] = [];
    const swatches: THREE.Mesh[] = [];
    const swatchPositions: Array<[number, number, number]> = [
      [-5.6, 2.3, -2.8],
      [-4.2, -2.6, -2.2],
      [0.6, 2.8, -3.5],
      [5.4, -2.3, -2.5],
    ];
    swatchPositions.forEach((pos, i) => {
      const c = swatchColors[i % swatchColors.length] ?? colorAccent;
      const mat = new THREE.MeshStandardMaterial({
        color: c,
        emissive: c,
        emissiveIntensity: 0.12,
        metalness: 0.25,
        roughness: 0.15,
        transparent: true,
        opacity: i === 3 ? 0.16 : 0.38,
      });
      const mesh = new THREE.Mesh(swatchGeo, mat);
      mesh.position.set(pos[0], pos[1], pos[2]);
      mesh.rotation.set(0.35 * (i + 1), -0.5 + i * 0.4, 0.18 * (i % 2 === 0 ? 1 : -1));
      rig.add(mesh);
      swatches.push(mesh);
      swatchMats.push(mat);
    });

    // Subtle faceted registration octahedron prism behind the headline
    const prismGeo = new THREE.OctahedronGeometry(1.05, 0);
    const prismMat = new THREE.MeshBasicMaterial({
      color: colorAccent,
      wireframe: true,
      transparent: true,
      opacity: 0.18,
    });
    const prism = new THREE.Mesh(prismGeo, prismMat);
    prism.position.set(-2.3, -0.35, -3.2);
    rig.add(prism);

    // Fine ambient ink-dust particle field
    const particleCount = 320;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const palette = [colorPaper, colorAccent, colorCyan, colorMagenta];
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      pPositions[i3] = (Math.random() - 0.5) * 20;
      pPositions[i3 + 1] = (Math.random() - 0.5) * 11;
      pPositions[i3 + 2] = -Math.random() * 9 - 0.8;
      const col = palette[i % palette.length] ?? colorPaper;
      pColors[i3] = col.r;
      pColors[i3 + 1] = col.g;
      pColors[i3 + 2] = col.b;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.06,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // ── Live GLSL Shader-Rendered Hero Print Sheet ─────────────────────────
    const sheetGeo = new THREE.PlaneGeometry(1, 1, 44, 56);
    const fallbackTex = new THREE.DataTexture(new Uint8Array([16, 16, 19, 255]), 1, 1);
    fallbackTex.needsUpdate = true;

    const sheetUniforms = {
      uTexCurrent: { value: fallbackTex as THREE.Texture },
      uTexPrev: { value: fallbackTex as THREE.Texture },
      uTexCurrentAspect: { value: 1.5 },
      uTexPrevAspect: { value: 1.5 },
      uPlaneAspect: { value: 0.8 },
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uTransition: { value: 1 },
      uHover: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uPointerVel: { value: new THREE.Vector2(0, 0) },
      uColorAccent: { value: colorAccent },
      uColorCyan: { value: colorCyan },
      uColorMagenta: { value: colorMagenta },
      uColorInk: { value: colorInk },
    };

    const sheetMat = new THREE.ShaderMaterial({
      vertexShader: SHEET_VERTEX,
      fragmentShader: SHEET_FRAGMENT,
      uniforms: sheetUniforms,
      side: THREE.FrontSide,
    });

    const sheetMesh = new THREE.Mesh(sheetGeo, sheetMat);
    sheetMesh.visible = false;
    scene.add(sheetMesh);

    // Thin signal-yellow accent backplate frame floating behind the sheet
    const frameGeo = new THREE.EdgesGeometry(new THREE.PlaneGeometry(1.03, 1.024));
    const frameMat = new THREE.LineBasicMaterial({
      color: colorAccent,
      transparent: true,
      opacity: 0.48,
    });
    const frameLines = new THREE.LineSegments(frameGeo, frameMat);
    frameLines.position.z = -0.14;
    frameLines.visible = false;
    scene.add(frameLines);

    // ── Texture loader cache ───────────────────────────────────────────────
    const loader = new THREE.TextureLoader();
    const textures = new Map<number, { tex: THREE.Texture; aspect: number }>();
    let disposed = false;
    let readyFired = false;
    let currentSlideIdx = activeIndexRef.current;
    let transitionProgress = 1;
    let revealProgress = 0;

    const getTextureUrl = (slide: HeroSlide) => {
      const size = window.innerWidth < 768 ? '800' : '1600';
      return `/assets/images/${slide.image}-${size}.jpg`;
    };

    const applySlide = (index: number, isInitial = false) => {
      const slide = HERO_SLIDES[index];
      if (!slide) return;

      const finishApply = (entry: { tex: THREE.Texture; aspect: number }) => {
        if (disposed) return;
        if (isInitial) {
          sheetUniforms.uTexCurrent.value = entry.tex;
          sheetUniforms.uTexPrev.value = entry.tex;
          sheetUniforms.uTexCurrentAspect.value = entry.aspect;
          sheetUniforms.uTexPrevAspect.value = entry.aspect;
          sheetMesh.visible = true;
          frameLines.visible = true;
          revealProgress = 0;
          transitionProgress = 1;
          if (!readyFired) {
            readyFired = true;
            // Render one immediate frame before signalling ready so handoff is seamless
            syncLayout();
            renderer.render(scene, camera);
            onReadyRef.current?.();
          }
        } else {
          sheetUniforms.uTexPrev.value = sheetUniforms.uTexCurrent.value;
          sheetUniforms.uTexPrevAspect.value = sheetUniforms.uTexCurrentAspect.value;
          sheetUniforms.uTexCurrent.value = entry.tex;
          sheetUniforms.uTexCurrentAspect.value = entry.aspect;
          transitionProgress = 0;
          currentSlideIdx = index;
        }
      };

      const cached = textures.get(index);
      if (cached) {
        finishApply(cached);
        return;
      }

      loader.load(
        getTextureUrl(slide),
        (tex) => {
          if (disposed) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = true;
          const img = tex.image as HTMLImageElement | undefined;
          const aspect = img && img.height > 0 ? img.width / img.height : 1.5;
          const entry = { tex, aspect };
          textures.set(index, entry);
          // Only swap if still the requested slide (or initial)
          if (isInitial || index === activeIndexRef.current) {
            finishApply(entry);
          }
        },
        undefined,
        () => {
          // Texture failed to load — keep underlying <Pic> fallback visible
        },
      );
    };

    switchSlideRef.current = (nextIdx: number) => {
      if (nextIdx === currentSlideIdx && readyFired) return;
      applySlide(nextIdx, !readyFired);
    };

    // Start loading initial active slide immediately
    applySlide(activeIndexRef.current, true);
    // Warm the next slide softly after mount
    const preloadTimer = window.setTimeout(() => {
      if (!disposed) {
        HERO_SLIDES.forEach((slide, i) => {
          if (i === activeIndexRef.current || textures.has(i)) return;
          loader.load(getTextureUrl(slide), (tex) => {
            if (disposed) {
              tex.dispose();
              return;
            }
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.minFilter = THREE.LinearMipmapLinearFilter;
            tex.magFilter = THREE.LinearFilter;
            const img = tex.image as HTMLImageElement | undefined;
            const aspect = img && img.height > 0 ? img.width / img.height : 1.5;
            textures.set(i, { tex, aspect });
          });
        });
      }
    }, 900);

    // ── Responsive layout syncing ──────────────────────────────────────────
    let cWidth = 1;
    let cHeight = 1;
    let halfH = 1;
    let halfW = 1;
    let targetSheetX = 0;
    let targetSheetY = 0;
    let targetSheetW = 1;
    let targetSheetH = 1;

    const syncLayout = () => {
      const cRect = container.getBoundingClientRect();
      cWidth = Math.max(1, cRect.width);
      cHeight = Math.max(1, cRect.height);

      renderer.setSize(cWidth, cHeight, false);
      camera.aspect = cWidth / cHeight;
      camera.updateProjectionMatrix();

      halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * camera.position.z;
      halfW = halfH * camera.aspect;

      // Keep the backdrop prism sculpture harmoniously placed behind the headline
      rig.position.set(cWidth >= 1024 ? -halfW * 0.2 : 0, 0.25, -2.7);
      const rigScale = clamp(halfW / 7.8, 0.62, 1.08);
      rig.scale.setScalar(rigScale);

      const slot = slotRef.current;
      if (slot) {
        const sRect = slot.getBoundingClientRect();
        if (sRect.width > 10 && sRect.height > 10) {
          const cx = (sRect.left + sRect.width / 2 - cRect.left) / cRect.width;
          const cy = (sRect.top + sRect.height / 2 - cRect.top) / cRect.height;
          targetSheetX = (cx * 2 - 1) * halfW;
          targetSheetY = -(cy * 2 - 1) * halfH;
          targetSheetW = (sRect.width / cRect.width) * halfW * 2;
          targetSheetH = (sRect.height / cRect.height) * halfH * 2;
          sheetUniforms.uPlaneAspect.value = sRect.width / sRect.height;
          sheetMesh.position.set(targetSheetX, targetSheetY, 0);
          sheetMesh.scale.set(targetSheetW, targetSheetH, 1);
          frameLines.position.set(targetSheetX, targetSheetY, -0.14);
          frameLines.scale.set(targetSheetW, targetSheetH, 1);
        }
      }
    };

    syncLayout();

    const resizeObserver = new ResizeObserver(syncLayout);
    resizeObserver.observe(container);
    if (slotRef.current) resizeObserver.observe(slotRef.current);

    // ── Pointer & scroll telemetry ─────────────────────────────────────────
    const pointerGlobal = new THREE.Vector2(0, 0);
    const pointerGlobalTarget = new THREE.Vector2(0, 0);
    const pointerSheet = new THREE.Vector2(0.5, 0.5);
    const pointerSheetTarget = new THREE.Vector2(0.5, 0.5);
    const pointerSheetPrev = new THREE.Vector2(0.5, 0.5);
    const pointerVel = new THREE.Vector2(0, 0);
    let hoverTarget = 0;
    let hoverCurrent = 0;
    let scrollProgress = 0;
    let isVisible = true;

    const onPointerMove = (event: PointerEvent) => {
      const cRect = container.getBoundingClientRect();
      pointerGlobalTarget.x = clamp(((event.clientX - cRect.left) / Math.max(1, cRect.width)) * 2 - 1, -1, 1);
      pointerGlobalTarget.y = clamp(-(((event.clientY - cRect.top) / Math.max(1, cRect.height)) * 2 - 1), -1, 1);

      const slot = slotRef.current;
      if (slot) {
        const sRect = slot.getBoundingClientRect();
        const inside =
          event.clientX >= sRect.left - 32 &&
          event.clientX <= sRect.right + 32 &&
          event.clientY >= sRect.top - 32 &&
          event.clientY <= sRect.bottom + 32;
        if (inside) {
          hoverTarget = 1;
          pointerSheetTarget.x = clamp((event.clientX - sRect.left) / Math.max(1, sRect.width), 0, 1);
          pointerSheetTarget.y = clamp(1 - (event.clientY - sRect.top) / Math.max(1, sRect.height), 0, 1);
        } else {
          hoverTarget = 0;
        }
      }
    };

    const onPointerLeave = () => {
      hoverTarget = 0;
      pointerGlobalTarget.set(0, 0);
      pointerSheetTarget.set(0.5, 0.5);
    };

    const onScroll = () => {
      const cRect = container.getBoundingClientRect();
      scrollProgress = clamp(-cRect.top / Math.max(1, cRect.height), 0, 1);
    };

    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0 },
    );
    io.observe(container);

    const onVisibilityChange = () => {
      if (document.hidden) lastTime = performance.now();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    // ── Main animation loop ────────────────────────────────────────────────
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden || !isVisible) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      // Sync slot coordinates smoothly while scrolling so sheet never drifts
      const slot = slotRef.current;
      if (slot) {
        const cRect = container.getBoundingClientRect();
        const sRect = slot.getBoundingClientRect();
        if (sRect.width > 10 && sRect.height > 10) {
          const cx = (sRect.left + sRect.width / 2 - cRect.left) / Math.max(1, cRect.width);
          const cy = (sRect.top + sRect.height / 2 - cRect.top) / Math.max(1, cRect.height);
          targetSheetX = (cx * 2 - 1) * halfW;
          targetSheetY = -(cy * 2 - 1) * halfH;
          targetSheetW = (sRect.width / Math.max(1, cRect.width)) * halfW * 2;
          targetSheetH = (sRect.height / Math.max(1, cRect.height)) * halfH * 2;
          sheetUniforms.uPlaneAspect.value = sRect.width / sRect.height;
        }
      }

      // Smooth pointer interpolation & velocity
      pointerGlobal.x = damp(pointerGlobal.x, pointerGlobalTarget.x, 6.0, dt);
      pointerGlobal.y = damp(pointerGlobal.y, pointerGlobalTarget.y, 6.0, dt);

      pointerSheetPrev.copy(pointerSheet);
      pointerSheet.x = damp(pointerSheet.x, pointerSheetTarget.x, 12.0, dt);
      pointerSheet.y = damp(pointerSheet.y, pointerSheetTarget.y, 12.0, dt);

      const rawVx = (pointerSheet.x - pointerSheetPrev.x) / Math.max(0.008, dt);
      const rawVy = (pointerSheet.y - pointerSheetPrev.y) / Math.max(0.008, dt);
      pointerVel.x = damp(pointerVel.x, clamp(rawVx * 0.25, -1, 1), 14.0, dt);
      pointerVel.y = damp(pointerVel.y, clamp(rawVy * 0.25, -1, 1), 14.0, dt);

      hoverCurrent = damp(hoverCurrent, hoverTarget, 9.0, dt);

      // Opening print-pass reveal waits until the intro curtain begins lifting
      // so first-time visitors actually witness the live laser print-head pass.
      const curtain = document.querySelector('.intro-curtain');
      const curtainBlocking = curtain !== null && !curtain.classList.contains('is-leaving');
      if (readyFired && !curtainBlocking && revealProgress < 1) {
        revealProgress = Math.min(1, revealProgress + dt / 0.85);
      }
      if (transitionProgress < 1) {
        transitionProgress = Math.min(1, transitionProgress + dt / 0.55);
      }

      const easedReveal = 1 - Math.pow(1 - revealProgress, 3);
      const easedTrans = transitionProgress < 0.5
        ? 4 * transitionProgress * transitionProgress * transitionProgress
        : 1 - Math.pow(-2 * transitionProgress + 2, 3) / 2;

      // Update uniforms
      sheetUniforms.uTime.value = elapsed;
      sheetUniforms.uReveal.value = easedReveal;
      sheetUniforms.uTransition.value = easedTrans;
      sheetUniforms.uHover.value = hoverCurrent;
      sheetUniforms.uScroll.value = scrollProgress;
      sheetUniforms.uPointer.value.copy(pointerSheet);
      sheetUniforms.uPointerVel.value.copy(pointerVel);

      // Physical sheet tilt & subtle float (kept tight inside yellow crop marks)
      const tiltY = pointerGlobal.x * 0.13 + (pointerSheet.x - 0.5) * 0.182 * hoverCurrent + Math.sin(elapsed * 0.685) * 0.02;
      const tiltX = -pointerGlobal.y * 0.104 - (pointerSheet.y - 0.5) * 0.143 * hoverCurrent + Math.cos(elapsed * 0.585) * 0.015;
      const floatY = Math.sin(elapsed * 1.4) * 0.018;

      sheetMesh.position.set(targetSheetX, targetSheetY + floatY, 0);
      sheetMesh.scale.set(targetSheetW, targetSheetH, 1);
      sheetMesh.rotation.set(tiltX, tiltY, pointerVel.x * 0.04);

      frameLines.position.set(targetSheetX + tiltY * 0.12, targetSheetY + floatY - tiltX * 0.12, -0.16);
      frameLines.scale.set(targetSheetW * 1.015, targetSheetH * 1.015, 1);
      frameLines.rotation.set(tiltX * 0.8, tiltY * 0.8, 0);

      // Sculpted backdrop 3D motion + scroll depth parallax
      outerTorus.rotation.z = elapsed * 0.16 + scrollProgress * 0.8;
      outerTorus.rotation.x = 0.62 + pointerGlobal.y * 0.16;
      outerTorus.rotation.y = -0.35 + pointerGlobal.x * 0.22;

      wireRing.rotation.z = -elapsed * 0.22 - scrollProgress * 0.6;
      wireRing.rotation.x = -0.82 - pointerGlobal.y * 0.18;

      arcGroup.rotation.y = elapsed * 0.14 + pointerGlobal.x * 0.28;
      arcGroup.rotation.x = elapsed * 0.06 - pointerGlobal.y * 0.18;

      prism.rotation.x = elapsed * 0.34;
      prism.rotation.y = elapsed * 0.42;

      swatches.forEach((mesh, i) => {
        const base = swatchPositions[i];
        if (!base) return;
        mesh.position.y = base[1] + Math.sin(elapsed * 0.75 + i * 1.7) * 0.24;
        mesh.rotation.y += dt * (0.18 + i * 0.04);
      });

      particles.rotation.y = elapsed * 0.025 + pointerGlobal.x * 0.06;
      particles.rotation.x = pointerGlobal.y * 0.04;

      // Subtle camera parallax + pull back gently on scroll (keeps sheet inside crop marks)
      camera.position.x = damp(camera.position.x, pointerGlobal.x * 0.24, 3.0, dt);
      camera.position.y = damp(camera.position.y, pointerGlobal.y * 0.14 - scrollProgress * 0.22, 3.0, dt);
      accentLight.position.x = -4.2 + pointerGlobal.x * 2.2;
      accentLight.position.y = 2.0 + pointerGlobal.y * 1.5;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(preloadTimer);
      resizeObserver.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('scroll', onScroll);

      textures.forEach((entry) => entry.tex.dispose());
      textures.clear();
      fallbackTex.dispose();

      outerTorusGeo.dispose();
      outerTorusMat.dispose();
      wireRingGeo.dispose();
      wireRingMat.dispose();
      arcGeos.forEach((g) => g.dispose());
      arcMats.forEach((m) => m.dispose());
      swatchGeo.dispose();
      swatchMats.forEach((m) => m.dispose());
      prismGeo.dispose();
      prismMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      sheetGeo.dispose();
      sheetMat.dispose();
      frameGeo.dispose();
      frameMat.dispose();
      renderer.dispose();
    };
  }, [containerRef, slotRef]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-1 h-full w-full"
      aria-hidden="true"
    />
  );
}
