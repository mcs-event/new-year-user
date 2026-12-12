"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import styles from "../pixel-tree.module.css";

// Нүүр хуудасны (хотын) гацуур — cityEngine.ts-ийн ижил geometry, material, гэрлээр three.js-ээр зурна:
// 8 талт 4 конус (flat shading), оройд нь цасан конус, өнгийн гэрлүүд. Од нь таван хошуут 3D од.
// Модны ард сарны гэрэл шиг туяа нь CSS-д (.treeHalo).
// Координат: canvas нь 100×120 нэгж — TreeScene чимэглэлийн % байрлалыг treeHalfWidth-ээр тооцно.
const W = 100;
const H = 120;
const TAU = Math.PI * 2;

/** Камер дээрээс 18°-аар харна: давхаргуудын суурь эллипс болж харагдана */
const ELEVATION = (18 * Math.PI) / 180;
/** Хотын нэг нэгж = canvas-ын хэдэн нэгж (orthographic тул хэвтээ, босоо ижил) */
const SCALE = 13.5;
/** Босоо тэнхлэг дээрх өндрийн дэлгэц дээрх масштаб (камер хазгай тул cos-оор багасна) */
const SCALE_Y = SCALE * Math.cos(ELEVATION);
/** Газрын төв (модны ёроол) canvas дээр */
const GROUND = 114;
const toY = (height: number) => GROUND - height * SCALE_Y;

/** cityEngine.ts-ийн давхаргууд [радиус, өндөр, суурь] — доороос дээш */
const TIERS_3D: [number, number, number][] = [[2.9, 3.0, 1.1], [2.3, 2.7, 2.8], [1.7, 2.3, 4.3], [1.05, 1.9, 5.7]];
const TIERS = TIERS_3D.map(([r, h, base]) => ({ apexY: toY(base + h), baseY: toY(base), radius: r * SCALE }));
const TOP = TIERS_3D[TIERS_3D.length - 1][1] + TIERS_3D[TIERS_3D.length - 1][2];

/** y өндөр дэх модны хагас өргөн (canvas нэгжээр) — чимэглэлийн байрлалд */
export function treeHalfWidth(y: number) {
  let widest = 0;
  for (const tier of TIERS) {
    if (y >= tier.apexY && y <= tier.baseY) widest = Math.max(widest, (tier.radius * (y - tier.apexY)) / (tier.baseY - tier.apexY));
  }
  return widest;
}

/** cityEngine.ts-ийн өнгө, гэрэл */
const PAL = { pine: 0x1f4a35, trunk: 0x4a3626, snow: 0xf4f7fb, gold: 0xffd34d };
const BULBS = ["#ffd34d", "#c8323c", "#ffe2a8", "#8fd0ff", "#a6e39a"].map((c) => new THREE.Color(c));
const BULB_COUNTS = [12, 10, 8, 6];

/** Таван хошуут од: 10 ирмэгийн цэг + урд, ард товгор орой — тал бүр flat shading */
function starGeometry(outer: number, inner: number, depth: number) {
  const rim = Array.from({ length: 10 }, (_, k) => {
    const angle = Math.PI / 2 + (k * Math.PI) / 5;
    const radius = k % 2 ? inner : outer;
    return new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
  });
  const positions: number[] = [];
  for (const side of [1, -1]) {
    const apex = new THREE.Vector3(0, 0, depth * side);
    rim.forEach((a, k) => {
      const b = rim[(k + 1) % rim.length];
      // Гадагш харсан нормаль гарахын тулд ард талын гурвалжны эргэх чиглэлийг солино
      const triangle = side > 0 ? [a, b, apex] : [b, a, apex];
      for (const point of triangle) positions.push(point.x, point.y, point.z);
    });
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function buildScene() {
  const scene = new THREE.Scene();
  // Нүүр хуудастай ижил гэрэл; нарны чиглэл нь хотын камерын (az = 45°) харьцангуй чиглэлтэй ижил
  scene.add(new THREE.HemisphereLight(0xffffff, 0xaab6c8, 2.1));
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.4);
  sun.position.set(9.9, 46, 32.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 20, far: 80 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  // Газарт тусах сүүдэр (газар өөрөө харагдахгүй)
  const ground = new THREE.Mesh(new THREE.CircleGeometry(4.5, 32), new THREE.ShadowMaterial({ opacity: 0.2 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const tree = new THREE.Group();
  scene.add(tree);
  const flat = (color: number) => new THREE.MeshLambertMaterial({ color, flatShading: true });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 1.2, 6), flat(PAL.trunk));
  trunk.position.y = 0.72;
  trunk.castShadow = true;
  tree.add(trunk);

  const pine = flat(PAL.pine);
  const snow = new THREE.MeshLambertMaterial({ color: PAL.snow });
  const bulbSpots: THREE.Vector3[] = [];
  TIERS_3D.forEach(([r, h, base], i) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), pine);
    cone.position.y = base + h / 2;
    cone.castShadow = true;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(r * 0.42, h * 0.42, 8), snow);
    tip.position.y = base + h - h * 0.21 + 0.02;
    tree.add(cone, tip);
    const count = BULB_COUNTS[i];
    for (let k = 0; k < count; k++) {
      const frac = 0.12 + (k % 2) * 0.16;
      const angle = (k / count) * TAU + i * 0.4;
      const rr = r * (1 - frac) * 1.04;
      bulbSpots.push(new THREE.Vector3(Math.cos(angle) * rr, base + h * frac, Math.sin(angle) * rr));
    }
  });

  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), bulbSpots.length);
  bulbSpots.forEach((spot, i) => {
    bulbs.setMatrixAt(i, new THREE.Matrix4().makeTranslation(spot.x, spot.y, spot.z));
    bulbs.setColorAt(i, BULBS[i % BULBS.length]);
  });
  tree.add(bulbs);

  // Од модны үзүүр дээр: алтан иш үзүүрт углаад дээр нь од
  const gold = new THREE.MeshLambertMaterial({ color: PAL.gold, emissive: 0x5a3c00, flatShading: true });
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.35, 8), gold);
  sleeve.position.y = TOP - 0.05;
  // Доод хоёр хошуу нь үзүүрийн хоёр талд унжина; оройн хошуу canvas-аас гарахгүй өндөрт
  const star = new THREE.Mesh(starGeometry(0.78, 0.33, 0.25), gold);
  star.position.y = TOP + 0.3;
  star.castShadow = true;
  tree.add(sleeve, star);

  return { scene, tree, bulbs };
}

/** spin: модны эргэлт (радиан) */
export default function PixelTree({ spin = 0 }: { spin?: number }) {
  const host = useRef<HTMLDivElement>(null);
  const spinRef = useRef(spin);
  const renderRef = useRef<() => void>(() => {});

  useEffect(() => {
    spinRef.current = spin;
    renderRef.current();
  }, [spin]);

  useEffect(() => {
    const container = host.current;
    if (!container) return;
    // Mount бүрт шинэ canvas: cleanup-д forceContextLoss хийсэн canvas дахин context өгөхгүй
    // (dev-ийн StrictMode effect-ийг mount → cleanup → mount гэж хоёр удаа ажиллуулдаг)
    const element = document.createElement("canvas");
    element.style.cssText = "display:block;width:100%;height:100%";
    container.append(element);
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: element, antialias: true, alpha: true });
    } catch {
      // WebGL дэмждэггүй/хаалттай төхөөрөмж — модгүй ч хуудас ажиллана
      element.remove();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // Сүүдэр зөвхөн мод эргэхэд өөрчлөгдөнө — анивчилтын кадр бүрт дахин тооцохгүй
    renderer.shadowMap.autoUpdate = false;

    // Orthographic: canvas-ын 100×120 нэгжийг хотын нэгж рүү; төв нь тэнхлэгийн (H/2) өндөрт харна
    const camera = new THREE.OrthographicCamera(-W / 2 / SCALE, W / 2 / SCALE, H / 2 / SCALE, -H / 2 / SCALE, 0.1, 100);
    const look = new THREE.Vector3(0, (GROUND - H / 2) / SCALE_Y, 0);
    camera.position.copy(look).add(new THREE.Vector3(0, Math.sin(ELEVATION), Math.cos(ELEVATION)).multiplyScalar(30));
    camera.lookAt(look);

    const { scene, tree, bulbs } = buildScene();
    const lit = new THREE.Color();
    const twinkles = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let shadowSpin = NaN;
    const render = () => {
      tree.rotation.y = spinRef.current;
      if (spinRef.current !== shadowSpin) {
        shadowSpin = spinRef.current;
        renderer.shadowMap.needsUpdate = true;
      }
      if (twinkles) {
        // Гэрэл бүр өөрийн хурд, фазаар зөөлөн анивчина
        const time = performance.now() / 1000;
        for (let i = 0; i < bulbs.count; i++) {
          const twinkle = 0.8 + 0.2 * Math.sin(time * (1.2 + (i % 7) * 0.3) + i * 2.3);
          bulbs.setColorAt(i, lit.copy(BULBS[i % BULBS.length]).multiplyScalar(twinkle));
        }
        bulbs.instanceColor!.needsUpdate = true;
      }
      renderer.render(scene, camera);
    };
    renderRef.current = render;

    const resize = () => {
      renderer.setSize(element.clientWidth, element.clientHeight, false);
      renderer.shadowMap.needsUpdate = true;
      render();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();

    // Модыг дэлгэцээс гүйлгэж гаргасан үед анивчилтыг зурахгүй
    let visible = true;
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    visibility.observe(element);

    // Зөөлөн анивчилтад секундэд ~15 кадр хангалттай (таб нуугдахад rAF өөрөө зогсоно)
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      if (visible && now - last > 66) {
        last = now;
        render();
      }
      frame = requestAnimationFrame(tick);
    };
    if (twinkles) frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      renderRef.current = () => {};
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          (Array.isArray(object.material) ? object.material : [object.material]).forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
      // dispose() нь WebGL context-ийг өөрөө суллахгүй — хуудас солих бүрт context хуримтлагдахаас сэргийлнэ
      renderer.forceContextLoss();
      element.remove();
    };
  }, []);

  return <>
    <i className={styles.treeHalo} aria-hidden="true" />
    <div ref={host} className={styles.treeArt} aria-hidden="true" />
  </>;
}
