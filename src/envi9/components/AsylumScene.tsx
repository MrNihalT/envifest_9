import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";
import { events } from "../data/events";
import type { Envi9Event } from "../data/types";

gsap.registerPlugin(ScrollTrigger);

type Stop = { at: number; position: [number, number, number]; look: [number, number, number] };
export type HallView = "left" | "centre" | "right";
type AsylumSceneProps = { hallView: HallView; hallBay: number; onPosterSelect: (event: Envi9Event) => void };
const galleryEvents = events as Envi9Event[];

const stops: Stop[] = [
  { at: 0, position: [-17, 7.4, 46], look: [-10, 9.5, -25] },
  { at: .25, position: [-9, 5.8, 33], look: [-4, 7, -24] },
  { at: .48, position: [0, 3.7, 17], look: [0, 4.2, -29] },
  { at: .7, position: [0, 3.5, -15], look: [0, 3.8, -52] },
  { at: 1, position: [0, 3.2, -43], look: [0, 3.4, -67] },
];
const mobileStops: Stop[] = [
  { at: 0, position: [-8, 6.2, 64], look: [-3, 8.5, -25] },
  { at: .25, position: [-4, 4.8, 39], look: [0, 6, -24] },
  ...stops.slice(2),
];

function stoneTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#53665b";
  ctx.fillRect(0, 0, 256, 256);
  let seed = 9127;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < 256; y += 25) {
    const offset = Math.floor(y / 25) % 2 ? 30 : 0;
    for (let x = -offset; x < 256; x += 65) {
      ctx.fillStyle = random() > .5 ? "#6c7d72" : "#617467";
      ctx.fillRect(x + 2, y + 2, 61, 21);
      ctx.fillStyle = "#405448";
      ctx.fillRect(x, y, 1.5, 25);
      for (let n = 0; n < 85; n++) {
        ctx.fillStyle = random() > .5 ? "#b1c2aa20" : "#10201924";
        ctx.fillRect(x + random() * 61, y + random() * 22, .7 + random() * 3, .7 + random() * 2);
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 2);
  texture.anisotropy = 4;
  return texture;
}

function roofTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#364b42";
  ctx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 16; row++) {
    const y = row * 16;
    const offset = row % 2 ? 13 : 0;
    ctx.fillStyle = row % 3 ? "#43574c" : "#3b5045";
    ctx.fillRect(0, y, 256, 14);
    ctx.fillStyle = "#30453a";
    ctx.fillRect(0, y + 14, 256, 2);
    for (let x = -offset; x < 256; x += 27) ctx.fillRect(x, y, 1, 15);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.anisotropy = 4;
  return texture;
}

function posterTexture(event: Envi9Event, index: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 840;
  const ctx = canvas.getContext("2d")!;
  const accent = ["#bed18c", "#cf936f", "#a8c6ba", "#e0c486"][index % 4];
  ctx.fillStyle = "#111b18";
  ctx.fillRect(0, 0, 640, 840);
  ctx.fillStyle = accent;
  ctx.fillRect(24, 24, 592, 8);
  ctx.fillRect(24, 808, 592, 8);
  ctx.strokeStyle = "#a9b99b80";
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 48, 560, 744);
  ctx.strokeRect(52, 60, 536, 720);
  ctx.fillStyle = "#dfe4d4";
  ctx.textAlign = "left";
  ctx.font = "700 26px Barlow, sans-serif";
  ctx.fillText("ENVI 9   /   ARKHAM FILE", 78, 110);
  ctx.fillStyle = accent;
  ctx.font = "700 24px Barlow, sans-serif";
  ctx.fillText(event.kind.toUpperCase(), 78, 176);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(320, 346, 114, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = "italic 220px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(String(index + 1).padStart(2, "0"), 320, 420);
  const words = event.title.split(" ");
  const lines: string[] = [];
  let line = "";
  ctx.font = "700 64px Georgia, serif";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > 500 && line) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  ctx.fillStyle = "#f2f0e6";
  ctx.font = "700 64px Georgia, serif";
  lines.slice(0, 3).forEach((text, lineIndex) => ctx.fillText(text, 320, 568 + lineIndex * 69));
  ctx.textAlign = "left";
  ctx.font = "700 25px Barlow, sans-serif";
  ctx.fillStyle = accent;
  ctx.fillText(`DAY ${event.day}  /  PREVIEW`, 78, 752);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function makeAsylum(scene: THREE.Scene, mobile: boolean) {
  const stoneMap = stoneTexture();
  const roofMap = roofTexture();
  const groundMap = stoneTexture();
  groundMap.repeat.set(24, 24);
  const stone = new THREE.MeshStandardMaterial({ map: stoneMap, color: 0xb0c0b3, bumpMap: stoneMap, bumpScale: .09, roughness: .94, metalness: .02 });
  const corridorStone = new THREE.MeshStandardMaterial({ map: stoneMap, color: 0x65786a, bumpMap: stoneMap, bumpScale: .09, roughness: .96 });
  const facade = new THREE.MeshStandardMaterial({ map: stoneMap, color: 0x9dafa0, bumpMap: stoneMap, bumpScale: .09, roughness: .97 });
  const facadeTrim = new THREE.MeshStandardMaterial({ color: 0x586e60, roughness: .88 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x34433d, roughness: .84, metalness: .08 });
  const iron = new THREE.MeshStandardMaterial({ color: 0x111b1a, roughness: .46, metalness: .58 });
  const glass = new THREE.MeshStandardMaterial({ color: 0xd0bd87, emissive: 0xffae59, emissiveIntensity: .8, roughness: .24 });
  const floorMaterial = new THREE.MeshStandardMaterial({ color: 0x192620, roughness: .38, metalness: .2 });
  const exteriorGround = new THREE.MeshStandardMaterial({ map: groundMap, color: 0x17251d, roughness: .95 });
  const roof = new THREE.MeshStandardMaterial({ map: roofMap, color: 0x859c8c, roughness: .82, metalness: .08 });
  const slate = new THREE.MeshStandardMaterial({ map: roofMap, color: 0x84998d, roughness: .78, metalness: .09 });
  const clockFace = new THREE.MeshStandardMaterial({ color: 0x121b18, roughness: .55, metalness: .2 });
  const clockRim = new THREE.MeshStandardMaterial({ color: 0xb08c59, emissive: 0x6b451d, emissiveIntensity: .35, metalness: .65, roughness: .4 });
  const lampMaterial = new THREE.MeshStandardMaterial({ color: 0xffd7a1, emissive: 0xffad5c, emissiveIntensity: 2 });
  const materials = [stone, corridorStone, facade, facadeTrim, trim, iron, glass, floorMaterial, exteriorGround, roof, slate, clockFace, clockRim, lampMaterial];
  const geometries: THREE.BufferGeometry[] = [];
  const posterTextures: THREE.Texture[] = [];
  const posterMeshes: THREE.Mesh[] = [];
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, material: THREE.Material, parent: THREE.Object3D = scene) => {
    const geometry = new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geometry, material);
    geometries.push(geometry);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const cylinder = (x: number, y: number, z: number, radius: number, height: number, material: THREE.Material, parent: THREE.Object3D = scene) => {
    const geometry = new THREE.CylinderGeometry(radius, radius, height, 8);
    const mesh = new THREE.Mesh(geometry, material);
    geometries.push(geometry);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const spire = (x: number, y: number, z: number, radius: number, height: number) => {
    const geometry = new THREE.ConeGeometry(radius, height, 8);
    const mesh = new THREE.Mesh(geometry, roof);
    geometries.push(geometry);
    mesh.position.set(x, y, z);
    mesh.rotation.y = Math.PI / 4;
    scene.add(mesh);
  };
  const gable = (x: number, y: number, z: number, width: number, rise: number, depth: number) => {
    const shape = new THREE.Shape();
    shape.moveTo(-width / 2, 0);
    shape.lineTo(0, rise);
    shape.lineTo(width / 2, 0);
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSegments: 1, bevelSize: .12, bevelThickness: .12 });
    geometries.push(geometry);
    const mesh = new THREE.Mesh(geometry, slate);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    box(x, y + .1, z + depth + .2, width + .5, .26, .35, facadeTrim);
  };
  const arch = (x: number, y: number, z: number, width: number, rise: number, material: THREE.Material) => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(x - width / 2, y, z),
      new THREE.Vector3(x, y + rise * 2, z),
      new THREE.Vector3(x + width / 2, y, z),
    );
    const geometry = new THREE.TubeGeometry(curve, 18, .14, 6, false);
    geometries.push(geometry);
    scene.add(new THREE.Mesh(geometry, material));
  };
  const window = (x: number, y: number, z: number) => {
    box(x, y, z, 1.22, 2.22, .14, glass);
    box(x - .67, y, z + .16, .18, 2.46, .3, facadeTrim);
    box(x + .67, y, z + .16, .18, 2.46, .3, facadeTrim);
    box(x, y - 1.18, z + .17, 1.56, .2, .36, facadeTrim);
    box(x, y + 1.2, z + .17, 1.52, .2, .34, facadeTrim);
    box(x, y, z + .2, .11, 2.1, .13, iron);
    box(x, y + .1, z + .2, 1.2, .1, .13, iron);
    arch(x, y + 1.22, z + .18, 1.52, .55, facadeTrim);
  };

  // The exterior is an actual group of volumes. Its central arch remains open for the camera.
  box(0, -.28, -20, 82, .56, 104, exteriorGround);
  for (let z = 25; z >= -17; z -= 3.1) {
    for (const x of [-3.8, -.95, 2.15]) {
      box(x + Math.sin(z + x) * .2, .045, z, 2.4, .09, 2.55, floorMaterial);
    }
  }
  box(-7.8, 6, -25, 8.2, 12, 8, facade);
  box(7.8, 6, -25, 8.2, 12, 8, facade);
  box(0, 11.5, -25, 7.5, 5, 8, facade);
  box(-18.5, 5.5, -29, 13, 11, 8, facade);
  box(18.5, 5.5, -29, 13, 11, 8, facade);
  box(0, 17, -31, 5.8, 17, 6, facade);
  box(0, 25.6, -31, 6.4, .8, 6.5, facadeTrim);
  spire(0, 29.2, -31, 4.3, 7.2);
  for (const side of [-1, 1]) {
    gable(side * 18.5, 11, -33.3, 13.4, 4.8, 8.7);
    box(side * 26.2, 7.7, -29, 2.7, 15.4, 3.6, facade);
    box(side * 26.2, 15.5, -29, 3.1, .42, 4, facadeTrim);
    spire(side * 26.2, 19, -29, 2.5, 6.8);
    for (const x of [side * 12.2, side * 24.8]) {
      box(x, 6, -24.8, .75, 12, 1.2, facadeTrim);
      box(x, 12.15, -24.8, 1.05, .36, 1.5, stone);
    }
  }
  for (const x of [-23.5, -20.1, -16.8, -13.5, -10.3, -7.5, 7.5, 10.3, 13.5, 16.8, 20.1, 23.5]) {
    for (const y of [3.3, 7.5]) {
      window(x, y, Math.abs(x) > 12 ? -24.78 : -20.79);
    }
  }
  for (const y of [2.2, 6.7, 10.8]) {
    box(-17, y, -24.38, 13.4, .2, .45, facadeTrim);
    box(17, y, -24.38, 13.4, .2, .45, facadeTrim);
  }
  box(0, 21, -27.8, 1.6, 2.6, .16, glass);
  const clockGeometry = new THREE.CylinderGeometry(1.7, 1.7, .18, 36);
  geometries.push(clockGeometry);
  const clock = new THREE.Mesh(clockGeometry, clockFace);
  clock.rotation.x = Math.PI / 2;
  clock.position.set(0, 20.8, -27.5);
  scene.add(clock);
  const rimGeometry = new THREE.TorusGeometry(1.72, .12, 8, 48);
  geometries.push(rimGeometry);
  const rim = new THREE.Mesh(rimGeometry, clockRim);
  rim.position.set(0, 20.8, -27.34);
  scene.add(rim);
  const longHand = box(0, 21.24, -27.18, .09, .95, .1, clockRim);
  longHand.rotation.z = -.35;
  const shortHand = box(.3, 20.9, -27.17, .62, .09, .1, clockRim);
  shortHand.rotation.z = .35;
  for (const x of [-3.4, 3.4]) box(x, 3.3, -20.44, .62, 6.6, .7, stone);
  box(0, 7.5, -20.4, 7.4, .55, .7, facadeTrim);
  arch(0, 7.5, -20, 7, 2.8, stone);

  // A real wrought-iron gate occupies the foreground and opens during the scroll.
  const leaves: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    box(side * 7.15, 4.15, 11, 1.3, 8.3, 1.4, facade);
    box(side * 7.15, 8.55, 11, 1.7, .6, 1.7, trim);
    box(side * 7.15, 9.25, 11, 1.1, .95, 1.1, facade);
    box(side * 7.15, 5.95, 11.92, .42, .62, .35, lampMaterial);
    if (!mobile) {
      const light = new THREE.PointLight(0xffb55c, 8, 15, 2);
      light.position.set(side * 7.15, 6.1, 12.4);
      scene.add(light);
    }
    const leaf = new THREE.Group();
    leaf.position.set(side * 6.5, 0, 11.8);
    scene.add(leaf);
    leaves.push(leaf);
    for (let i = 0; i <= 12; i++) {
      const localX = -side * i * .5;
      const h = 5.7 + (1 - Math.abs(i - 6) / 7) * 1.2;
      cylinder(localX, h / 2, 0, .055, h, iron, leaf);
      const spikeGeometry = new THREE.ConeGeometry(.13, .45, 4);
      geometries.push(spikeGeometry);
      const spike = new THREE.Mesh(spikeGeometry, iron);
      spike.position.set(localX, h + .1, 0);
      leaf.add(spike);
    }
    for (const y of [1.1, 3.2, 5.2]) box(-side * 3, y, 0, 6.1, .13, .15, iron, leaf);
  }
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-7, 7.5, 11.8), new THREE.Vector3(-4, 9.6, 11.8),
    new THREE.Vector3(0, 10.6, 11.8), new THREE.Vector3(4, 9.6, 11.8),
    new THREE.Vector3(7, 7.5, 11.8),
  ]);
  const archGeometry = new THREE.TubeGeometry(curve, 40, .16, 6, false);
  geometries.push(archGeometry);
  scene.add(new THREE.Mesh(archGeometry, iron));

  // The walk-through hall uses open, pointed stone arches so the far hall stays visible.
  box(0, .06, -58, 18, .12, 72, exteriorGround);
  box(0, 11.2, -64, 18.2, .45, 60, corridorStone);
  box(0, 5.5, -94, 18.2, 11, .6, corridorStone);
  box(0, 4, -93.5, 4.8, 8, .22, iron);
  arch(0, 8.2, -93.1, 5.4, 2.4, facadeTrim);
  for (let z = -37; z >= -85; z -= 8) {
    for (const side of [-1, 1]) {
      box(side * 8, 3.9, z, .72, 7.8, .9, corridorStone);
      box(side * 8, 7.9, z, 1.08, .38, 1.1, facadeTrim);
      box(side * 8.7, 3.85, z - 4, .48, 7.7, 6.8, corridorStone);
      if (z > -55) {
        box(side * 7.7, 6.5, z + .55, .3, .5, .35, lampMaterial);
        if (!mobile) {
          const light = new THREE.PointLight(0xffae60, 4, 9, 2);
          light.position.set(side * 7.5, 6.5, z);
          scene.add(light);
        }
      }
    }
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-8, 7.7, z), new THREE.Vector3(-5.6, 8.3, z),
      new THREE.Vector3(-2, 10, z), new THREE.Vector3(0, 10.9, z),
      new THREE.Vector3(2, 10, z), new THREE.Vector3(5.6, 8.3, z),
      new THREE.Vector3(8, 7.7, z),
    ]);
    const geometry = new THREE.TubeGeometry(curve, 28, .34, 6, false);
    geometries.push(geometry);
    scene.add(new THREE.Mesh(geometry, corridorStone));
    box(0, .08, z, 16, .08, .1, facadeTrim);
  }
  galleryEvents.forEach((event, index) => {
    const bay = Math.floor(index / 4);
    const withinBay = index % 4;
    const side = withinBay < 2 ? -1 : 1;
    const depth = withinBay % 2;
    const z = -49 - bay * 16 - depth * 8;
    const frame = new THREE.Group();
    frame.position.set(side * 8.36, 4, z);
    frame.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
    scene.add(frame);
    box(0, 0, -.15, 3.9, 5.15, .2, iron, frame);
    box(0, 0, -.025, 3.6, 4.85, .06, clockRim, frame);
    const texture = posterTexture(event, index);
    posterTextures.push(texture);
    const geometry = new THREE.PlaneGeometry(3.42, 4.67);
    const material = new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide, toneMapped: false });
    geometries.push(geometry);
    materials.push(material);
    const poster = new THREE.Mesh(geometry, material);
    poster.position.z = .03;
    poster.userData.eventIndex = index;
    frame.add(poster);
    posterMeshes.push(poster);
    box(0, 2.52, .03, 4.1, .12, .22, facadeTrim, frame);
    box(0, -2.52, .03, 4.1, .12, .22, facadeTrim, frame);
  });
  if (!mobile) {
    for (let z = -30; z >= -86; z -= 4) {
      for (const x of [-6, -3, 0, 3, 6]) {
        box(x, .13, z, .035, .02, 3.5, trim);
      }
    }
  }

  return { leaves, posterMeshes, dispose: () => { stoneMap.dispose(); roofMap.dispose(); groundMap.dispose(); posterTextures.forEach(texture => texture.dispose()); geometries.forEach(geometry => geometry.dispose()); materials.forEach(material => material.dispose()); } };
}

export function AsylumScene({ hallView, hallBay, onPosterSelect }: AsylumSceneProps) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const gallery = useRef({ hallView, hallBay, onPosterSelect });
  gallery.current = { hallView, hallBay, onPosterSelect };
  useGSAP(() => {
    const element = host.current;
    const journey = element?.closest<HTMLDivElement>(".asylum-journey");
    const surface = canvas.current;
    if (!journey || !element || !surface || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const mobile = matchMedia("(max-width: 700px)").matches;
    const path = mobile ? mobileStops : stops;
    const exteriorPlate = element.querySelector<HTMLElement>(".asylum-exterior-plate");
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: surface, alpha: true, antialias: !mobile, powerPreference: mobile ? "low-power" : "high-performance" });
    } catch {
      surface.style.display = "none";
      element.classList.add("asylum-world-no-webgl");
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.7));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = mobile ? 1.72 : 1.42;
    renderer.shadowMap.enabled = !mobile;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b1516, .005);
    scene.add(new THREE.HemisphereLight(0xc9ded5, 0x293b32, 3));
    const moon = new THREE.DirectionalLight(0xd4e4da, 4.5);
    moon.position.set(-15, 25, 15);
    moon.castShadow = !mobile;
    moon.shadow.mapSize.set(1024, 1024);
    moon.shadow.camera.left = -50;
    moon.shadow.camera.right = 50;
    moon.shadow.camera.top = 50;
    moon.shadow.camera.bottom = -50;
    moon.shadow.camera.near = 1;
    moon.shadow.camera.far = 110;
    moon.shadow.bias = -.0002;
    scene.add(moon);
    const facadeLight = new THREE.DirectionalLight(0xffd8aa, 2.2);
    facadeLight.position.set(25, 11, 28);
    scene.add(facadeLight);
    const camera = new THREE.PerspectiveCamera(mobile ? 49 : 39, 1, .2, 260);
    const model = makeAsylum(scene, mobile);
    const current = new THREE.Vector3();
    const target = new THREE.Vector3();
    const start = new THREE.Vector3();
    const end = new THREE.Vector3();
    const lookStart = new THREE.Vector3();
    const lookEnd = new THREE.Vector3();
    let disposed = false;
    const viewMotion = { yaw: 0, bay: 0 };
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const render = () => { if (!disposed && !document.hidden) renderer.render(scene, camera); };
    const setCamera = (progress: number) => {
      // Keep both photographic plates on the same scroll state as the camera.
      // A separate scrubbed timeline could leave the hall visible after a fast return to #top.
      const exteriorFade = THREE.MathUtils.clamp((progress - .08) / .62, 0, 1);
      if (exteriorPlate) {
        exteriorPlate.style.opacity = String(1 - exteriorFade);
        exteriorPlate.style.transform = `scale(${1 + .15 * exteriorFade})`;
      }
      element.classList.toggle("asylum-world-interactive", progress > .76);
      const next = Math.min(path.length - 2, Math.max(0, path.findIndex((stop, i) => i < path.length - 1 && progress >= stop.at && progress <= path[i + 1].at)));
      const a = path[next], b = path[next + 1];
      const t = THREE.MathUtils.smoothstep((progress - a.at) / (b.at - a.at), 0, 1);
      start.set(...a.position); end.set(...b.position);
      lookStart.set(...a.look); lookEnd.set(...b.look);
      current.lerpVectors(start, end, t);
      target.lerpVectors(lookStart, lookEnd, t);
      const galleryWeight = THREE.MathUtils.smoothstep(progress, .7, .92);
      current.z -= viewMotion.bay * 16 * galleryWeight;
      target.z -= viewMotion.bay * 16 * galleryWeight;
      const direction = target.clone().sub(current).applyAxisAngle(new THREE.Vector3(0, 1, 0), viewMotion.yaw * galleryWeight);
      camera.position.copy(current);
      camera.lookAt(current.clone().add(direction));
      render();
    };
    const resize = () => {
      camera.aspect = element.clientWidth / Math.max(1, element.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(element.clientWidth, element.clientHeight, false);
      render();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    document.addEventListener("visibilitychange", render);
    resize();
    const state = { progress: 0 };
    const tick = (_time: number, deltaMs: number) => {
      const desiredYaw = gallery.current.hallView === "left" ? .94 : gallery.current.hallView === "right" ? -.94 : 0;
      const desiredBay = gallery.current.hallBay;
      const yaw = THREE.MathUtils.damp(viewMotion.yaw, desiredYaw, 6, deltaMs / 1000);
      const bay = THREE.MathUtils.damp(viewMotion.bay, desiredBay, 5, deltaMs / 1000);
      if (Math.abs(yaw - viewMotion.yaw) + Math.abs(bay - viewMotion.bay) > .0001) {
        viewMotion.yaw = yaw;
        viewMotion.bay = bay;
        setCamera(state.progress);
      }
    };
    gsap.ticker.add(tick);
    const selectPoster = (event: MouseEvent) => {
      if (state.progress < .76) return;
      const bounds = surface.getBoundingClientRect();
      pointer.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(model.posterMeshes, false)[0];
      if (hit) gallery.current.onPosterSelect(galleryEvents[hit.object.userData.eventIndex as number]);
    };
    surface.addEventListener("click", selectPoster);
    const timeline = gsap.timeline({
      scrollTrigger: { trigger: journey, start: "top top", end: "bottom bottom", scrub: 1, invalidateOnRefresh: true },
      onUpdate: () => setCamera(state.progress),
    });
    timeline.to(state, { progress: 1, duration: 1, ease: "none" }, 0)
      .to(model.leaves[0].rotation, { y: -1.05, duration: .24, ease: "power2.inOut" }, .21)
      .to(model.leaves[1].rotation, { y: 1.05, duration: .24, ease: "power2.inOut" }, .21);
    setCamera(0);

    return () => {
      disposed = true;
      observer.disconnect();
      gsap.ticker.remove(tick);
      surface.removeEventListener("click", selectPoster);
      document.removeEventListener("visibilitychange", render);
      model.dispose();
      renderer.dispose();
    };
  }, { scope: host });

  return <div className="asylum-world" ref={host} aria-hidden="true">
    <div className="asylum-exterior-plate" />
    <canvas ref={canvas} className="asylum-canvas" />
    <div className="asylum-world-vignette" />
  </div>;
}
