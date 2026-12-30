import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import type { PortfolioItem } from '@/data/portfolio';
import { clamp, damp, readThemeColor } from '@/lib/webgl';
import { cn } from '@/lib/utils';

const CARD_VERTEX = /* glsl */ `
  uniform float uVelocity;
  uniform float uFocus;
  uniform float uHover;
  uniform float uTime;

  varying vec2 vUv;
  varying float vBend;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Physical cylindrical plate curve + drag velocity warp
    float bend = sin(uv.x * 3.14159265) * uVelocity * 0.42;
    float wave = sin(uv.y * 3.2 + uTime * 1.4) * 0.02 * uHover;
    pos.z += bend + wave;

    vBend = bend;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const CARD_FRAGMENT = /* glsl */ `
  uniform sampler2D uTex;
  uniform float uTexAspect;
  uniform float uPlaneAspect;
  uniform float uFocus;
  uniform float uHover;
  uniform float uVelocity;
  uniform vec2 uPointer;
  uniform vec3 uColorInk;
  uniform vec3 uColorAccent;

  varying vec2 vUv;
  varying float vBend;

  vec2 coverUv(vec2 uv, float texAspect, float planeAspect) {
    vec2 s = vec2(1.0);
    if (planeAspect > texAspect) {
      s.y = texAspect / planeAspect;
    } else {
      s.x = planeAspect / texAspect;
    }
    return (uv - 0.5) * s + 0.5;
  }

  void main() {
    vec2 uv = coverUv(vUv, uTexAspect, uPlaneAspect);
    uv = (uv - 0.5) * (1.0 - 0.04 * uHover) + 0.5;

    // Micro CMYK ink split when gliding rapidly
    vec2 shift = vec2(uVelocity * 0.015, 0.0);
    float r = texture2D(uTex, clamp(uv + shift, 0.002, 0.998)).r;
    float g = texture2D(uTex, clamp(uv, 0.002, 0.998)).g;
    float b = texture2D(uTex, clamp(uv - shift, 0.002, 0.998)).b;
    vec3 col = vec3(r, g, b);

    // Subtle saturation & luminance lift on the centered plate
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(lum), col, 0.55 + 0.45 * uFocus);
    col = mix(uColorInk * 1.15, col, 0.36 + 0.64 * uFocus);

    // Specular sheen sweep on hover
    float distSpec = distance(vUv, uPointer);
    col += mix(vec3(1.0), uColorAccent, 0.3) * exp(-distSpec * 3.8) * 0.18 * uHover;

    // Crisp hairline border on focused card
    float bx = step(vUv.x, 0.007) + step(0.993, vUv.x);
    float by = step(vUv.y, 0.006) + step(0.994, vUv.y);
    float border = clamp(bx + by, 0.0, 1.0);
    col = mix(col, uColorAccent, border * (0.2 + 0.65 * uFocus));

    gl_FragColor = vec4(col, 1.0);
  }
`;

interface Gallery3DProps {
  items: readonly PortfolioItem[];
  onFallback?: () => void;
}

/**
 * Interactive orbital 3D portfolio gallery powered by Three.js and custom GLSL
 * shaders. Supports mouse drag, touch swipe with momentum, keyboard arrows,
 * click-to-focus, and click-centered-to-open.
 */
export function Gallery3D({ items, onFallback }: Gallery3DProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragging, setDragging] = useState(false);
  const stepRef = useRef<((delta: number) => void) | null>(null);
  const jumpRef = useRef<((index: number) => void) | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas || items.length === 0) return;

    const inkColor = new THREE.Color(readThemeColor('--color-ink', '#101013'));
    const accentColor = new THREE.Color(readThemeColor('--color-accent', '#ffc21f'));
    const paperColor = new THREE.Color(readThemeColor('--color-paper', '#f6f3ec'));

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onFallback?.();
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
    camera.position.set(0, 0.15, 7.6);

    // Subtle floor reference ring for spatial depth
    const ringGeo = new THREE.RingGeometry(4.4, 4.43, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: accentColor,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
    });
    const floorRing = new THREE.Mesh(ringGeo, ringMat);
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.set(0, -1.95, -2.5);
    scene.add(floorRing);

    // Sparse ambient dust behind the cards
    const dustCount = 120;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 18;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 7;
      dustPos[i * 3 + 2] = -Math.random() * 8 - 1.5;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: paperColor,
      size: 0.04,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    scene.add(new THREE.Points(dustGeo, dustMat));

    const planeAspect = 1.24;
    const cardW = 3.25;
    const cardH = cardW / planeAspect;
    const cardGeo = new THREE.PlaneGeometry(cardW, cardH, 28, 12);

    const placeholderTex = new THREE.DataTexture(new Uint8Array([25, 25, 29, 255]), 1, 1);
    placeholderTex.needsUpdate = true;

    const loader = new THREE.TextureLoader();
    const count = items.length;
    const meshes: THREE.Mesh[] = [];
    const materials: THREE.ShaderMaterial[] = [];
    const loadedTextures: THREE.Texture[] = [];
    let disposed = false;

    items.forEach((item, index) => {
      const mat = new THREE.ShaderMaterial({
        vertexShader: CARD_VERTEX,
        fragmentShader: CARD_FRAGMENT,
        uniforms: {
          uTex: { value: placeholderTex },
          uTexAspect: { value: 1.5 },
          uPlaneAspect: { value: planeAspect },
          uFocus: { value: index === 0 ? 1 : 0 },
          uHover: { value: 0 },
          uVelocity: { value: 0 },
          uTime: { value: 0 },
          uPointer: { value: new THREE.Vector2(0.5, 0.5) },
          uColorInk: { value: inkColor },
          uColorAccent: { value: accentColor },
        },
        side: THREE.FrontSide,
      });

      const mesh = new THREE.Mesh(cardGeo, mat);
      mesh.userData = { index };
      scene.add(mesh);
      meshes.push(mesh);
      materials.push(mat);

      const size = window.innerWidth < 768 ? '800' : '1600';
      loader.load(`/assets/images/${item.image}-${size}.jpg`, (tex) => {
        if (disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        const img = tex.image as HTMLImageElement | undefined;
        const aspect = img && img.height > 0 ? img.width / img.height : 1.5;
        mat.uniforms.uTex!.value = tex;
        mat.uniforms.uTexAspect!.value = aspect;
        loadedTextures.push(tex);
      });
    });

    // Resize sync
    let stageW = 1;
    let stageH = 1;
    let radius = 6.2;
    let angleStep = 0.58;

    const syncSize = () => {
      const rect = stage.getBoundingClientRect();
      stageW = Math.max(1, rect.width);
      stageH = Math.max(1, rect.height);
      renderer.setSize(stageW, stageH, false);
      camera.aspect = stageW / stageH;
      camera.updateProjectionMatrix();

      if (stageW < 640) {
        camera.position.z = 9.0;
        radius = 4.6;
        angleStep = 0.72;
      } else if (stageW < 1024) {
        camera.position.z = 7.9;
        radius = 5.4;
        angleStep = 0.62;
      } else {
        camera.position.z = 7.2;
        radius = 6.2;
        angleStep = 0.56;
      }
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(stage);

    // Carousel physics state
    let scrollPos = 0;
    let targetPos = 0;
    let velocity = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragMoved = 0;
    let dragStartPos = 0;
    let lastReportedIdx = 0;

    // Hover & raycasting
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-10, -10);
    let hoveredIdx = -1;
    let hoveredUv = new THREE.Vector2(0.5, 0.5);

    stepRef.current = (delta: number) => {
      targetPos = Math.round(targetPos) + delta;
    };

    jumpRef.current = (index: number) => {
      const currMod = ((Math.round(targetPos) % count) + count) % count;
      let diff = index - currMod;
      if (diff > count / 2) diff -= count;
      if (diff < -count / 2) diff += count;
      targetPos = Math.round(targetPos) + diff;
    };

    const onPointerDown = (event: PointerEvent) => {
      isDragging = true;
      setDragging(true);
      dragStartX = event.clientX;
      dragStartPos = targetPos;
      dragMoved = 0;
      try {
        stage.setPointerCapture(event.pointerId);
      } catch {
        // ignore if pointer cannot be captured
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      pointerNdc.x = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      pointerNdc.y = -(((event.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);

      if (isDragging) {
        const dx = event.clientX - dragStartX;
        dragMoved = Math.max(dragMoved, Math.abs(dx));
        const sensitivity = stageW < 640 ? 220 : 340;
        targetPos = dragStartPos - dx / sensitivity;
      }
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      setDragging(false);
      try {
        stage.releasePointerCapture(event.pointerId);
      } catch {
        // already released
      }

      if (dragMoved < 10) {
        // Treat as click on a 3D plate
        const rect = stage.getBoundingClientRect();
        pointerNdc.x = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        pointerNdc.y = -(((event.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(meshes);
        const hit = hits[0];
        if (hit) {
          const hitIndex = hit.object.userData.index as number;
          const centeredIdx = ((Math.round(targetPos) % count) + count) % count;
          if (hitIndex === centeredIdx) {
            const targetItem = items[hitIndex];
            if (targetItem) navigate(`/services/${targetItem.service}`);
          } else {
            jumpRef.current?.(hitIndex);
          }
        }
      } else {
        // Snap smoothly to nearest card
        targetPos = Math.round(targetPos);
      }
    };

    const onPointerLeave = () => {
      hoveredIdx = -1;
      pointerNdc.set(-10, -10);
    };

    stage.addEventListener('pointerdown', onPointerDown);
    stage.addEventListener('pointermove', onPointerMove, { passive: true });
    stage.addEventListener('pointerup', onPointerUp);
    stage.addEventListener('pointercancel', onPointerUp);
    stage.addEventListener('pointerleave', onPointerLeave);

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
      },
      { threshold: 0 },
    );
    io.observe(stage);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const wrapDelta = (idx: number, pos: number) => {
      let d = idx - pos;
      d = ((d + count / 2) % count + count) % count - count / 2;
      return d;
    };

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden || !isVisible) return;

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      const prevPos = scrollPos;
      scrollPos = damp(scrollPos, targetPos, isDragging ? 14 : 6.2, dt);
      const instVel = (scrollPos - prevPos) / Math.max(0.008, dt);
      velocity = damp(velocity, clamp(instVel * 0.28, -1.35, 1.35), 9.0, dt);

      const roundedIdx = ((Math.round(scrollPos) % count) + count) % count;
      if (roundedIdx !== lastReportedIdx) {
        lastReportedIdx = roundedIdx;
        setActiveIndex(roundedIdx);
      }

      // Raycast hover detection on fine pointers
      if (!isDragging && pointerNdc.x > -1 && pointerNdc.x < 1) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(meshes);
        const hit = hits[0];
        if (hit) {
          hoveredIdx = hit.object.userData.index as number;
          if (hit.uv) hoveredUv.copy(hit.uv);
        } else {
          hoveredIdx = -1;
        }
      } else {
        hoveredIdx = -1;
      }

      floorRing.rotation.z = elapsed * 0.08 + scrollPos * 0.2;

      meshes.forEach((mesh, i) => {
        const mat = materials[i];
        if (!mat) return;

        const delta = wrapDelta(i, scrollPos);
        const angle = delta * angleStep;
        const absD = Math.abs(delta);
        const focus = clamp(1 - absD * 0.85, 0, 1);

        // Hide plates far behind the viewer to keep composition crystal clean
        const inView = absD <= Math.min(3.2, count / 2);
        mesh.visible = inView;
        if (!inView) return;

        const x = Math.sin(angle) * radius;
        const z = Math.cos(angle) * radius - radius;
        const y = Math.sin(elapsed * 0.8 + i * 1.1) * 0.05 * focus - absD * 0.08;
        const scale = 0.84 + 0.22 * focus;

        mesh.position.set(x, y, z);
        mesh.scale.setScalar(scale);

        const isHovered = hoveredIdx === i;
        const hoverTiltX = isHovered ? (hoveredUv.y - 0.5) * -0.14 : 0;
        const hoverTiltY = isHovered ? (hoveredUv.x - 0.5) * 0.16 : 0;

        mesh.rotation.y = -angle * 0.82 + hoverTiltY;
        mesh.rotation.x = hoverTiltX;
        mesh.rotation.z = velocity * 0.04;

        mat.uniforms.uFocus!.value = damp(mat.uniforms.uFocus!.value as number, focus, 8, dt);
        mat.uniforms.uHover!.value = damp(mat.uniforms.uHover!.value as number, isHovered ? 1 : 0, 8, dt);
        mat.uniforms.uVelocity!.value = velocity;
        mat.uniforms.uTime!.value = elapsed;
        if (isHovered) {
          (mat.uniforms.uPointer!.value as THREE.Vector2).lerp(hoveredUv, 0.2);
        }
      });

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerup', onPointerUp);
      stage.removeEventListener('pointercancel', onPointerUp);
      stage.removeEventListener('pointerleave', onPointerLeave);
      cardGeo.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      placeholderTex.dispose();
      loadedTextures.forEach((tex) => tex.dispose());
      materials.forEach((mat) => mat.dispose());
      renderer.dispose();
    };
  }, [items, navigate, onFallback]);

  const activeItem = items[activeIndex];

  return (
    <div className="relative overflow-hidden rounded-md border border-paper/12 bg-ink text-paper">
      <div className="bg-print-grid pointer-events-none absolute inset-0 opacity-65" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-accent/8 to-transparent"
        aria-hidden="true"
      />

      {/* Top status bar */}
      <div className="relative z-2 flex items-center justify-between border-b border-paper/10 px-5 py-3.5 text-xs sm:px-7">
        <span className="flex items-center gap-2 font-semibold tracking-[0.14em] text-accent uppercase">
          <span className="live-dot" aria-hidden="true" />
          Interactive 3D Stage
        </span>
        <span className="hidden text-mute-2 sm:inline">Drag or swipe plates · Click center to explore</span>
        <span className="tabular font-display font-bold text-paper">
          {String(activeIndex + 1).padStart(2, '0')}{' '}
          <span className="text-paper/35">/ {String(items.length).padStart(2, '0')}</span>
        </span>
      </div>

      {/* Interactive WebGL canvas stage */}
      <div
        ref={stageRef}
        data-cursor={dragging ? 'MOVE' : 'DRAG'}
        tabIndex={0}
        role="region"
        aria-label="3D illustrative work showcase — use arrow keys or drag to browse"
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') {
            event.preventDefault();
            stepRef.current?.(-1);
          } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            stepRef.current?.(1);
          } else if (event.key === 'Enter' && activeItem) {
            navigate(`/services/${activeItem.service}`);
          }
        }}
        className={cn(
          'relative h-[360px] w-full touch-pan-y select-none sm:h-[430px] lg:h-[480px]',
          dragging ? 'cursor-grabbing' : 'cursor-grab',
        )}
      >
        <canvas ref={canvasRef} className="h-full w-full" />
      </div>

      {/* Bottom synchronized HUD */}
      <div className="relative z-2 flex flex-col gap-5 border-t border-paper/10 bg-ink-2/70 px-5 py-5 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div className="min-w-0">
          <p className="eyebrow text-[0.625rem] text-accent">
            {activeItem?.category.replace('-', ' ')}
          </p>
          <p className="mt-1 truncate font-display text-lg font-bold tracking-tight text-paper sm:text-xl">
            {activeItem?.title}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Progress dots */}
          <div className="mr-1 hidden items-center gap-1.5 md:flex" aria-hidden="true">
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                tabIndex={-1}
                onClick={() => jumpRef.current?.(idx)}
                className={cn(
                  'h-1.5 cursor-pointer rounded-full transition-all duration-300',
                  idx === activeIndex ? 'w-7 bg-accent' : 'w-1.5 bg-paper/25 hover:bg-paper/55',
                )}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => stepRef.current?.(-1)}
            aria-label="Previous work plate"
            className="grid size-10 cursor-pointer place-items-center rounded-sm border border-paper/25 text-paper transition-colors hover:border-accent hover:bg-accent hover:text-ink active:scale-95"
          >
            <ArrowLeft className="size-4" strokeWidth={2} />
          </button>
          <button
            type="button"
            onClick={() => stepRef.current?.(1)}
            aria-label="Next work plate"
            className="grid size-10 cursor-pointer place-items-center rounded-sm border border-paper/25 text-paper transition-colors hover:border-accent hover:bg-accent hover:text-ink active:scale-95"
          >
            <ArrowRight className="size-4" strokeWidth={2} />
          </button>

          {activeItem && (
            <button
              type="button"
              onClick={() => navigate(`/services/${activeItem.service}`)}
              data-cursor="OPEN"
              className="btn-tactile inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-sm bg-accent px-4 text-xs font-bold tracking-wide text-ink uppercase hover:bg-accent-2"
            >
              Explore
              <ArrowUpRight className="size-3.5" strokeWidth={2.25} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
