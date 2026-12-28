"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface AxeviaParticlesProps {
  imageSrc?: string;
  tintColor?: string; // Hex color string e.g., "#00ff66"
}

// ---- Tuning knobs -------------------------------------------------------
const GRAIN_SIZE = 0.7;   // dot size        (was 1.5) lower = finer grains
const SCATTER    = 0.5;   // xy jitter       (was 2.0) lower = sharper image
const DEPTH      = 1.5;   // z jitter        (was 4.0) lower = more uniform dots
const DETAIL     = 480;   // texture width   (was 320) higher = more, smaller points
const THRESHOLD  = 40;    // hide pixels darker than this (0-255), cleans background
const BRIGHTNESS = 1.35;  // boosts dim areas of the portrait

// Scroll disperse: the portrait blows away as the hero scrolls out, and rebuilds when you scroll back up.
const SCROLL_START = 0.04; // fraction of the hero scrolled past before the break-up begins
const SCROLL_END   = 0.70; // fraction of the hero scrolled past when every particle is gone
const SCROLL_SMOOTH = 8;   // higher = follows the scroll more tightly, lower = softer and lazier
const WIND_X       = 320;  // how far particles fly to the right (texture units, 480 = full portrait width)
const WIND_Y       = 220;  // vertical spread (upward bias)
const WIND_Z       = 260;  // depth spread, makes the cloud billow
// --------------------------------------------------------------------------

export default function AxeviaParticles({ imageSrc, tintColor = "#00ff66" }: AxeviaParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const uniformsRef = useRef<any>(null);

  // Update tint uniform whenever tintColor prop changes
  useEffect(() => {
    if (uniformsRef.current && uniformsRef.current.uTint) {
      const c = new THREE.Color(tintColor);
      uniformsRef.current.uTint.value.set(c.r, c.g, c.b);
    }
  }, [tintColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let animationFrameId: number;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // --- Shaders ---
    const NOISE = [
      "vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }",
      "vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }",
      "vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }",
      "float snoise(vec2 v) {",
      "  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);",
      "  vec2 i  = floor(v + dot(v, C.yy));",
      "  vec2 x0 = v -   i + dot(i, C.xx);",
      "  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);",
      "  vec4 x12 = x0.xyxy + C.xxzz;",
      "  x12.xy -= i1;",
      "  i = mod289(i);",
      "  vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 )) + i.x + vec3(0.0, i1.x, 1.0 ));",
      "  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);",
      "  m = m*m; m = m*m;",
      "  vec3 x = 2.0 * fract(p * C.www) - 1.0;",
      "  vec3 h = abs(x) - 0.5;",
      "  vec3 ox = floor(x + 0.5);",
      "  vec3 a0 = x - ox;",
      "  m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );",
      "  vec3 g;",
      "  g.x  = a0.x  * x0.x  + h.x  * x0.y;",
      "  g.yz = a0.yz * x12.xz + h.yz * x12.yw;",
      "  return 130.0 * dot(m, g);",
      "}"
    ].join("\n");

    const VERT = [
      "precision highp float;",
      "attribute float pindex;",
      "attribute vec3 position;",
      "attribute vec3 offset;",
      "attribute vec2 uv;",
      "attribute float angle;",
      "uniform mat4 modelViewMatrix;",
      "uniform mat4 projectionMatrix;",
      "uniform float uTime;",
      "uniform float uRandom;",
      "uniform float uDepth;",
      "uniform float uSize;",
      "uniform float uDisperse;",
      "uniform vec2 uTextureSize;",
      "uniform sampler2D uTexture;",
      "uniform sampler2D uTouch;",
      "varying vec2 vPUv;",
      "varying vec2 vUv;",
      "varying float vFade;",
      NOISE,
      "float random(float n) { return fract(sin(n) * 43758.5453123); }",
      "void main() {",
      "  vUv = uv;",
      "  vec2 puv = offset.xy / uTextureSize;",
      "  vPUv = puv;",
      "  vec4 colA = texture2D(uTexture, puv);",
      "  float grey = colA.r * 0.21 + colA.g * 0.71 + colA.b * 0.07;",
      "  vec3 displaced = offset;",
      "  displaced.xy += vec2(random(pindex) - 0.5, random(offset.x + pindex) - 0.5) * uRandom;",
      "  float rndz = (random(pindex) + snoise(vec2(pindex * 0.1, uTime * 0.1)));",
      "  displaced.z += rndz * (random(pindex) * 2.0 * uDepth);",
      "  displaced.xy -= uTextureSize * 0.5;",
      "  float t = texture2D(uTouch, puv).r;",
      "  displaced.z += t * 20.0 * rndz;",
      "  displaced.x += cos(angle) * t * 20.0 * rndz;",
      "  displaced.y += sin(angle) * t * 20.0 * rndz;",
      "  float r1 = random(pindex * 1.37 + 11.0);",
      "  float r2 = random(pindex * 2.11 + 23.0);",
      "  float r3 = random(pindex * 3.07 + 37.0);",
      "  float d = clamp((uDisperse - r1 * 0.45) / 0.55, 0.0, 1.0);",
      "  float de = d * d * (3.0 - 2.0 * d);",
      "  vec2 swirl = vec2(snoise(vec2(pindex * 0.07, uTime * 0.4)), snoise(vec2(pindex * 0.07 + 40.0, uTime * 0.4)));",
      "  displaced.x += de * (" + (WIND_X * 0.25).toFixed(1) + " + r2 * " + WIND_X.toFixed(1) + ") + swirl.x * de * 60.0;",
      "  displaced.y += de * (r3 * " + WIND_Y.toFixed(1) + " - " + (WIND_Y * 0.18).toFixed(1) + ") + swirl.y * de * 60.0;",
      "  displaced.z += de * (r2 - 0.5) * " + WIND_Z.toFixed(1) + ";",
      "  vFade = 1.0 - smoothstep(0.35, 1.0, d);",
      "  float psize = (snoise(vec2(uTime, pindex) * 0.5) + 2.0);",
      "  psize *= max(grey, 0.2);",
      "  psize *= uSize;",
      "  psize *= 1.0 - de * 0.5;",
      "  vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);",
      "  mvPosition.xyz += position * psize;",
      "  gl_Position = projectionMatrix * mvPosition;",
      "}"
    ].join("\n");

    const FRAG = [
      "precision highp float;",
      "uniform sampler2D uTexture;",
      "uniform vec3 uTint;",
      "varying vec2 vPUv;",
      "varying vec2 vUv;",
      "varying float vFade;",
      "void main() {",
      "  vec4 colA = texture2D(uTexture, vPUv);",
      "  float grey = colA.r * 0.21 + colA.g * 0.71 + colA.b * 0.07;",
      "  float border = 0.3;",
      "  float radius = 0.5;",
      "  float dist = radius - distance(vUv, vec2(0.5));",
      "  float t = smoothstep(0.0, border, dist);",
      "  grey = clamp(pow(grey, 0.75) * " + BRIGHTNESS.toFixed(2) + ", 0.0, 1.0);",
      "  gl_FragColor = vec4(vec3(grey) * uTint, t * vFade);",
      "}"
    ].join("\n");

    // --- Tween Helper ---
    let tweens: any[] = [];
    const EASE = {
      out: (t: number) => 1 - (1 - t) * (1 - t),
      quadIn: (t: number) => t * t,
    };
    function tween(obj: any, dur: number, from: number | null, to: number, ease?: any, done?: () => void) {
      if (from !== null) obj.value = from;
      tweens = tweens.filter((tw) => tw.obj !== obj);
      tweens.push({ obj, start: obj.value, to, dur: dur * 1000, t0: performance.now(), ease: ease || EASE.out, done });
    }
    function runTweens(now: number) {
      tweens = tweens.filter((tw) => {
        const p = Math.min(1, (now - tw.t0) / tw.dur);
        tw.obj.value = tw.start + (tw.to - tw.start) * tw.ease(p);
        if (p >= 1) {
          if (tw.done) tw.done();
          return false;
        }
        return true;
      });
    }

    // --- Touch Texture Tracker ---
    class TouchTexture {
      size = 64;
      maxAge = 120;
      radius = 0.15;
      trail: { x: number; y: number; age: number; force: number }[] = [];
      canvas: HTMLCanvasElement;
      ctx: CanvasRenderingContext2D;
      texture: THREE.Texture;

      constructor() {
        this.canvas = document.createElement("canvas");
        this.canvas.width = this.canvas.height = this.size;
        this.ctx = this.canvas.getContext("2d")!;
        this.ctx.fillStyle = "black";
        this.ctx.fillRect(0, 0, this.size, this.size);
        this.texture = new THREE.Texture(this.canvas);
      }
      update() {
        this.ctx.fillStyle = "black";
        this.ctx.fillRect(0, 0, this.size, this.size);
        this.trail.forEach((point, i) => {
          point.age++;
          if (point.age > this.maxAge) this.trail.splice(i, 1);
        });
        this.trail.forEach((point) => this.drawTouch(point));
        this.texture.needsUpdate = true;
      }
      addTouch(point: { x: number; y: number }) {
        let force = 0;
        const last = this.trail[this.trail.length - 1];
        if (last) {
          const dx = last.x - point.x;
          const dy = last.y - point.y;
          force = Math.min((dx * dx + dy * dy) * 10000, 1);
        }
        this.trail.push({ x: point.x, y: point.y, age: 0, force });
      }
      drawTouch(point: { x: number; y: number; age: number; force: number }) {
        const pos = { x: point.x * this.size, y: (1 - point.y) * this.size };
        let intensity;
        const easeOutSine = (t: number, b: number, c: number, d: number) => c * Math.sin((t / d) * (Math.PI / 2)) + b;
        if (point.age < this.maxAge * 0.3) intensity = easeOutSine(point.age / (this.maxAge * 0.3), 0, 1, 1);
        else intensity = easeOutSine(1 - (point.age - this.maxAge * 0.3) / (this.maxAge * 0.7), 0, 1, 1);
        intensity *= point.force;
        const radius = this.size * this.radius * intensity;
        if (radius <= 0) return;
        const grd = this.ctx.createRadialGradient(pos.x, pos.y, radius * 0.25, pos.x, pos.y, radius);
        grd.addColorStop(0, "rgba(255, 255, 255, 0.2)");
        grd.addColorStop(1, "rgba(0, 0, 0, 0.0)");
        this.ctx.beginPath();
        this.ctx.fillStyle = grd;
        this.ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
        this.ctx.fill();
      }
    }

    // --- WebGL Setup ---
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 1, 10000);
    camera.position.z = 300;
    const container = new THREE.Object3D();
    scene.add(container);

    let fovHeight = 1;

    const timer = new THREE.Timer();
    const touch = new TouchTexture();
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const P: { object3D: THREE.Mesh | null; hitArea: THREE.Mesh | null; width: number; height: number; contentWidth: number; rightEdge: number; uniforms: any; texture: THREE.Texture | null } = {
      object3D: null,
      hitArea: null,
      width: 0,
      height: 0,
      contentWidth: 0,
      rightEdge: 0,
      uniforms: null,
      texture: null,
    };

    function tierWidth() { return DETAIL; }

    function toCanvas(img: HTMLImageElement) {
      const w = tierWidth();
      const h = Math.round((w * 9) / 16);
      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      const s = Math.min(w / iw, h / ih);
      const dw = iw * s;
      const dh = ih * s;
      P.contentWidth = dw; // real portrait width inside the 16:9 texture
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d")!;
      g.fillStyle = "#000";
      g.fillRect(0, 0, w, h);
      g.drawImage(img, (w - dw) / 2, h - dh, dw, dh);
      return c;
    }

    function initPoints(source: HTMLCanvasElement) {
      const texture = new THREE.CanvasTexture(source);
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      P.texture = texture;
      P.width = source.width;
      P.height = source.height;

      const numPoints = P.width * P.height;
      const threshold = THRESHOLD;

      const c = document.createElement("canvas");
      c.width = P.width;
      c.height = P.height;
      const ctx = c.getContext("2d")!;
      ctx.scale(1, -1);
      ctx.drawImage(source, 0, 0, P.width, P.height * -1);
      const colors = ctx.getImageData(0, 0, P.width, P.height).data;

      // rightmost texture column that actually holds visible pixels (ignores stray specks)
      const colCount = new Uint16Array(P.width);
      for (let i = 0; i < numPoints; i++) if (colors[i * 4] > threshold) colCount[i % P.width]++;
      let rightCol = P.width - 1;
      while (rightCol > 0 && colCount[rightCol] < 3) rightCol--;
      P.rightEdge = rightCol + 1;

      let numVisible = 0;
      for (let i = 0; i < numPoints; i++) if (colors[i * 4] > threshold) numVisible++;

      P.uniforms = {
        uTime: { value: 0 },
        uRandom: { value: 1.0 },
        uDepth: { value: 2.0 },
        uSize: { value: 0.0 },
        uDisperse: { value: 0 },
        uTextureSize: { value: new THREE.Vector2(P.width, P.height) },
        uTexture: { value: texture },
        uTouch: { value: touch.texture },
        uTint: { value: new THREE.Color(tintColor) },
      };

      uniformsRef.current = P.uniforms;

      const material = new THREE.RawShaderMaterial({
        uniforms: P.uniforms,
        vertexShader: VERT,
        fragmentShader: FRAG,
        depthTest: false,
        transparent: true,
      });

      const geometry = new THREE.InstancedBufferGeometry();
      const positions = new THREE.BufferAttribute(new Float32Array(4 * 3), 3);
      positions.setXYZ(0, -0.5, 0.5, 0.0);
      positions.setXYZ(1, 0.5, 0.5, 0.0);
      positions.setXYZ(2, -0.5, -0.5, 0.0);
      positions.setXYZ(3, 0.5, -0.5, 0.0);
      geometry.setAttribute("position", positions);

      const uvs = new THREE.BufferAttribute(new Float32Array(4 * 2), 2);
      uvs.setXY(0, 0.0, 0.0);
      uvs.setXY(1, 1.0, 0.0);
      uvs.setXY(2, 0.0, 1.0);
      uvs.setXY(3, 1.0, 1.0);
      geometry.setAttribute("uv", uvs);
      geometry.setIndex(new THREE.BufferAttribute(new Uint16Array([0, 2, 1, 2, 3, 1]), 1));

      const indices = new Float32Array(numVisible);
      const offsets = new Float32Array(numVisible * 3);
      const angles = new Float32Array(numVisible);
      for (let p = 0, j = 0; p < numPoints; p++) {
        if (colors[p * 4] <= threshold) continue;
        offsets[j * 3] = p % P.width;
        offsets[j * 3 + 1] = Math.floor(p / P.width);
        indices[j] = p;
        angles[j] = Math.random() * Math.PI;
        j++;
      }
      geometry.setAttribute("pindex", new THREE.InstancedBufferAttribute(indices, 1, false));
      geometry.setAttribute("offset", new THREE.InstancedBufferAttribute(offsets, 3, false));
      geometry.setAttribute("angle", new THREE.InstancedBufferAttribute(angles, 1, false));
      geometry.instanceCount = numVisible;

      P.object3D = new THREE.Mesh(geometry, material);
      P.object3D.frustumCulled = false;
      container.add(P.object3D);

      P.hitArea = new THREE.Mesh(
        new THREE.PlaneGeometry(P.width, P.height, 1, 1),
        new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, depthTest: false, visible: false })
      );
      container.add(P.hitArea);
      resize();
      show(1.0);
    }

    function show(time: number) {
      const u = P.uniforms;
      if (!u) return;
      tween(u.uSize, time, 0.3, GRAIN_SIZE);
      tween(u.uRandom, time, null, SCATTER);
      tween(u.uDepth, time * 1.5, 40.0, DEPTH);
    }

    const imgObj = new Image();
    imgObj.crossOrigin = "anonymous";
    imgObj.onload = () => {
      const canvasSource = toCanvas(imgObj);
      initPoints(canvasSource);
    };
    imgObj.src = imageSrc || "/images/portrait.jpg";

    const onMove = (clientX: number, clientY: number) => {
      if (!P.hitArea) return;
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hit = raycaster.intersectObject(P.hitArea);
      if (hit.length && hit[0].uv) touch.addTouch(hit[0].uv);
    };

    const handleMouseMove = (e: MouseEvent) => onMove(e.clientX, e.clientY);
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("touchmove", handleTouchMove, { passive: true });

    // How far from the right edge the portrait stops (fraction of view width)
    const RIGHT_INSET = 0;

    const resize = () => {
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      // visible world height at z = 0 (fov is in degrees -> /180)
      fovHeight = 2 * Math.tan(((camera.fov * Math.PI) / 180) / 2) * camera.position.z;
      const fovWidth = fovHeight * camera.aspect;

      if (P.object3D && P.hitArea) {
        // fit the portrait's height to the canvas, but never wider than the canvas
        let scale = fovHeight / P.height;
        if (P.contentWidth * scale > fovWidth) scale = fovWidth / P.contentWidth;
        P.object3D.scale.set(scale, scale, 1);
        P.hitArea.scale.set(scale, scale, 1);

        // push the whole group right so the portrait's right edge touches the right edge
        const rightOfCenter = (P.rightEdge - P.width / 2) * scale; // visible right edge, from centre
        container.position.x = fovWidth / 2 - rightOfCenter - fovWidth * RIGHT_INSET;
      }
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // --- Animation Loop ---
    const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
    let disperseNow = 0;
    let renderedFull = false;

    const loop = (now: number) => {
      animationFrameId = requestAnimationFrame(loop);

      // Keep the timer ticking so delta stays small even while the hero is off screen
      timer.update(now);
      const delta = timer.getDelta();

      // Nothing to draw while the hero is completely out of view
      const rect = canvas.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;

      // Scroll progress through the hero -> 0 (intact) .. 1 (fully blown away)
      let target = 0;
      if (!reduced) {
        const scrolled = Math.max(0, -rect.top) / Math.max(1, rect.height);
        target = clamp01((scrolled - SCROLL_START) / (SCROLL_END - SCROLL_START));
      }
      if (target >= 1 && disperseNow > 0.995) disperseNow = 1;
      else disperseNow += (target - disperseNow) * (1 - Math.exp(-delta * SCROLL_SMOOTH));
      if (P.uniforms) P.uniforms.uDisperse.value = disperseNow;

      // Fully dispersed and already drawn once: skip the GPU work until the user scrolls back
      if (disperseNow === 1 && renderedFull) return;

      runTweens(now);
      touch.update();
      if (P.uniforms) {
        P.uniforms.uTime.value += reduced ? delta * 0.2 : delta;
      }
      renderer.render(scene, camera);
      renderedFull = disperseNow === 1;
    };
    animationFrameId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("touchmove", handleTouchMove);
      ro.disconnect();
      cancelAnimationFrame(animationFrameId);
      renderer.dispose();
    };
  }, [imageSrc]);

  return (
    <div className="absolute inset-0 overflow-hidden">
      <canvas ref={canvasRef} className="block w-full h-full pointer-events-none" />
    </div>
  );
}