"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/*
 * A real 3D aluminium can, rendered with three.js.
 *
 * - Shape: a lathe of a slim 330 ml can's profile (in millimetres): domed base, straight body,
 *   tapered neck, rolled double-seam rim and a recessed lid, plus a ring-pull.
 * - Label: public/zeil-label.jpg (from src/assets/zeil-image.pdf.png) wrapped once round the body.
 * - Light: a procedural studio environment for reflections (nothing is downloaded), a warm key
 *   light from the front left and a cool rim light from behind.
 * - It only renders while on screen.
 */

/** Lets other code (the scroll animation) turn a can: canControls.get(element)?.setTurn(deg) */
export type CanControl = { setTurn: (deg: number) => void };
export const canControls = new WeakMap<Element, CanControl>();

const LABEL_URL = "/zeil-label.jpg";
const LABEL_ASPECT = 1600 / 1120;
/** Where the logo sits across the label artwork (0–1) */
const LOGO_AT = 0.2875;

// Can dimensions in millimetres
const R = 29; // body radius
const BODY_BOTTOM = 6;
const LABEL_H = (2 * Math.PI * R) / LABEL_ASPECT; // the label wraps exactly once: 127.5 mm
const BODY_TOP = BODY_BOTTOM + LABEL_H;
const CAN_H = BODY_TOP + 16.8;

/** Outer profile, bottom centre to lid centre: [radius, height] */
const PROFILE: [number, number][] = [
  // domed base and standing ring
  [0, 5.2], [10, 4.6], [17, 3.2], [21.5, 1.2], [23.2, 0.15], [24.4, 0], [25.6, 0.35],
  [27.2, 1.6], [28.4, 3.4], [28.9, 5], [R, BODY_BOTTOM],
  // body
  [R, BODY_TOP],
  // neck, curving in to the rim
  [28.7, BODY_TOP + 2.4], [27.6, BODY_TOP + 5], [26, BODY_TOP + 8], [24.4, BODY_TOP + 10.8], [23.4, BODY_TOP + 12.6],
  // rolled double seam
  [23.5, BODY_TOP + 13.4], [24.3, BODY_TOP + 14], [24.6, BODY_TOP + 15.2], [24.4, BODY_TOP + 16.3],
  [23.9, BODY_TOP + 16.8], [23.2, BODY_TOP + 16.5], [22.9, BODY_TOP + 15.4],
  // countersink wall down to the lid panel
  [22.7, BODY_TOP + 13.4], [22.1, BODY_TOP + 12.6], [21.3, BODY_TOP + 12.9], [20.6, BODY_TOP + 13.1],
  [12, BODY_TOP + 13.2], [0, BODY_TOP + 13.2],
];

type Disposable = { dispose: () => void };

function buildCan(label: THREE.Texture, track: (d: Disposable) => void) {
  const group = new THREE.Group();

  const aluminium = new THREE.MeshPhysicalMaterial({
    color: 0xe4e7eb,
    metalness: 1,
    roughness: 0.24,
    clearcoat: 0.3,
    clearcoatRoughness: 0.2,
  });
  track(aluminium);

  const shell = new THREE.LatheGeometry(
    PROFILE.map(([x, y]) => new THREE.Vector2(x, y)),
    160,
  );
  track(shell);
  group.add(new THREE.Mesh(shell, aluminium));

  // Printed label: ink on aluminium under a gloss lacquer
  const labelMat = new THREE.MeshPhysicalMaterial({
    map: label,
    metalness: 0.2,
    roughness: 0.55,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    envMapIntensity: 0.55,
  });
  const sleeve = new THREE.CylinderGeometry(R + 0.06, R + 0.06, LABEL_H, 192, 1, true);
  track(labelMat);
  track(sleeve);
  const labelMesh = new THREE.Mesh(sleeve, labelMat);
  labelMesh.position.y = BODY_BOTTOM + LABEL_H / 2;
  group.add(labelMesh);

  // Ring-pull: a rounded tab with a finger hole, lying on the lid
  const w = 9.5, h = 6.2, r = 4;
  const tab = new THREE.Shape();
  tab.moveTo(-w + r, -h);
  tab.lineTo(w - r, -h);
  tab.quadraticCurveTo(w, -h, w, -h + r);
  tab.lineTo(w, h - r);
  tab.quadraticCurveTo(w, h, w - r, h);
  tab.lineTo(-w + r, h);
  tab.quadraticCurveTo(-w, h, -w, h - r);
  tab.lineTo(-w, -h + r);
  tab.quadraticCurveTo(-w, -h, -w + r, -h);
  const hole = new THREE.Path();
  hole.absellipse(-2.6, 0, 4.6, 3.2, 0, Math.PI * 2, false, 0);
  tab.holes.push(hole);
  const tabGeo = new THREE.ExtrudeGeometry(tab, {
    depth: 0.5,
    bevelEnabled: true,
    bevelThickness: 0.25,
    bevelSize: 0.3,
    bevelSegments: 2,
    curveSegments: 24,
  });
  track(tabGeo);
  const tabMesh = new THREE.Mesh(tabGeo, aluminium);
  tabMesh.rotation.x = -Math.PI / 2;
  tabMesh.position.set(0, BODY_TOP + 13.5, 4);
  group.add(tabMesh);

  const rivetGeo = new THREE.CylinderGeometry(1.6, 1.8, 0.9, 24);
  track(rivetGeo);
  const rivet = new THREE.Mesh(rivetGeo, aluminium);
  rivet.position.set(4.6, BODY_TOP + 13.7, 4);
  group.add(rivet);

  // Score line of the opening, just in front of the tab
  const scoreGeo = new THREE.TorusGeometry(7, 0.18, 6, 48, Math.PI);
  const scoreMat = new THREE.MeshStandardMaterial({ color: 0x8b9199, metalness: 1, roughness: 0.4 });
  track(scoreGeo);
  track(scoreMat);
  const score = new THREE.Mesh(scoreGeo, scoreMat);
  score.rotation.x = -Math.PI / 2;
  score.position.set(0, BODY_TOP + 13.25, 10);
  group.add(score);

  group.position.y = -CAN_H / 2;
  return group;
}

type CanProps = {
  className?: string;
  /** Slow side-to-side sway while idle */
  sway?: boolean;
  /** Let people drag the can to turn it */
  draggable?: boolean;
  /** Turn in degrees from the logo-front position until something sets it */
  initialTurn?: number;
};

export function Can({ className, sway = false, draggable = false, initialTurn = 0 }: CanProps) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const disposables: Disposable[] = [];
    const track = (d: Disposable) => disposables.push(d);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setClearColor(0x000000, 0);
    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    el.appendChild(canvas);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.85;
    track(pmrem);
    track(env);
    track(room);

    const key = new THREE.DirectionalLight(0xfff4e6, 2.2);
    key.position.set(-220, 260, 320);
    const rim = new THREE.DirectionalLight(0x9db6ff, 1.6);
    rim.position.set(280, 120, -260);
    scene.add(key, rim);

    // Product-shot camera: long lens, just above eye level
    const camera = new THREE.PerspectiveCamera(18, 1, 10, 6000);
    const distance = CAN_H / 0.92 / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    const elev = THREE.MathUtils.degToRad(5);
    camera.position.set(0, Math.sin(elev) * distance, Math.cos(elev) * distance);
    camera.lookAt(0, 0, 0);

    const spin = new THREE.Group();
    scene.add(spin);

    const front = -LOGO_AT * Math.PI * 2;
    let turn = initialTurn;
    let drag = 0;
    let dirty = true;
    let visible = false;
    let raf = 0;
    const t0 = performance.now();

    const tex = new THREE.TextureLoader().load(LABEL_URL, () => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      tex.needsUpdate = true;
      spin.add(buildCan(tex, track));
      el.setAttribute("data-ready", "");
      dirty = true;
    });
    track(tex);

    const resize = () => {
      // Layout size, not getBoundingClientRect(): that includes the hero's tilt and would stretch the render
      const width = el.clientWidth;
      const height = el.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      dirty = true;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    const loop = () => {
      raf = 0;
      if (!visible) return;
      const swaying = sway && !reduceMotion;
      const swayDeg = swaying ? Math.sin(((performance.now() - t0) / 1000) * ((Math.PI * 2) / 10)) * 16 : 0;
      if (dirty || swaying) {
        spin.rotation.y = front + THREE.MathUtils.degToRad(turn + drag + swayDeg);
        renderer.render(scene, camera);
        dirty = false;
      }
      raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    });
    io.observe(el);

    canControls.set(el, {
      setTurn: (deg) => {
        turn = deg;
        dirty = true;
      },
    });

    // Drag to turn
    let start: { x: number; base: number } | null = null;
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      el.setPointerCapture(e.pointerId);
      start = { x: e.clientX, base: drag };
      el.dataset.dragging = "";
    };
    const onMove = (e: PointerEvent) => {
      if (!start) return;
      drag = start.base + (e.clientX - start.x) * 0.6;
      dirty = true;
    };
    const onUp = () => {
      start = null;
      delete el.dataset.dragging;
    };
    if (draggable) {
      el.addEventListener("pointerdown", onDown);
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerup", onUp);
      el.addEventListener("pointercancel", onUp);
    }

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      canControls.delete(el);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
      el.removeAttribute("data-ready");
    };
  }, [sway, draggable, initialTurn]);

  return (
    <div
      ref={host}
      className={`can-gl ${className ?? ""}`}
      data-draggable={draggable || undefined}
      role="img"
      aria-label="Zeil energidryck, burk på 330 ml"
    />
  );
}
