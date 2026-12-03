import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";
import { events } from "../data/events";
import type { Envi9Event } from "../data/types";

gsap.registerPlugin(ScrollTrigger);

type Stop = { at: number; position: [number, number, number]; look: [number, number, number] };
type HallView = "left" | "ahead" | "right";
type AsylumSceneProps = { hallView: HallView; hallPoster: number; onPosterChange: (index: number) => void; onPosterSelect: (event: Envi9Event) => void; onGateOpen: () => void };
const galleryEvents = events as Envi9Event[];

const stops: Stop[] = [
  { at: 0, position: [-17, 7.4, 46], look: [0, 9.5, -25] },
  { at: .25, position: [-9, 5.8, 33], look: [0, 7, -24] },
  { at: .48, position: [0, 3.7, 17], look: [0, 4.2, -29] },
  { at: .7, position: [0, 3.5, -15], look: [0, 3.8, -52] },
  { at: 1, position: [0, 3.2, -43], look: [0, 3.4, -67] },
];
const mobileStops: Stop[] = [
  { at: 0, position: [-8, 6.2, 64], look: [0, 8.5, -25] },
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

function gateLetteringTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const title = "ARKHAM ASYLUM";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "700 166px Georgia, serif";
  for (let index = 0; index < title.length; index++) {
    const x = 220 + index * (1608 / (title.length - 1));
    const normalized = (x - 1024) / 804;
    const y = 216 + 186 * normalized * normalized;
    const letter = title[index];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(normalized * .2);
    ctx.lineWidth = 13;
    ctx.strokeStyle = "#111b19";
    ctx.strokeText(letter, 0, 0);
    ctx.fillStyle = "#b6c6ae";
    ctx.fillText(letter, 0, 0);
    ctx.restore();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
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

/** Deterministic worn plaster: fine grain, limewash stains and hairline cracks. */
function interiorTexture(floor = false) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  let seed = floor ? 4251 : 8713;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  ctx.fillStyle = floor ? "#3b4039" : "#878679";
  ctx.fillRect(0, 0, 512, 512);
  if (floor) {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      ctx.fillStyle = (x + y) % 2 ? "#8b8977" : "#343e38";
      ctx.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
      ctx.strokeStyle = "#b9ad8128";
      ctx.strokeRect(x * 64 + 6, y * 64 + 6, 52, 52);
    }
  }
  const pixels = ctx.getImageData(0, 0, 512, 512);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const grain = (random() - .5) * 28;
    for (let c = 0; c < 3; c++) pixels.data[i + c] += grain;
  }
  ctx.putImageData(pixels, 0, 0);
  for (let i = 0; i < 65; i++) {
    const x = random() * 512, y = random() * 512, radius = 20 + random() * 110;
    const stain = ctx.createRadialGradient(x, y, 0, x, y, radius);
    stain.addColorStop(0, i % 3 ? "#262e232b" : "#ded8bf26");
    stain.addColorStop(1, "transparent");
    ctx.fillStyle = stain;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  ctx.strokeStyle = "#252d273d";
  ctx.lineWidth = .8;
  for (let i = 0; i < 8; i++) {
    let x = random() * 512, y = random() * 512;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let j = 0; j < 7; j++) { x += (random() - .5) * 32; y += random() * 22; ctx.lineTo(x, y); }
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  if (floor) texture.repeat.set(3, 12);
  return texture;
}

function wallArtTexture(kind: "joker" | "harley") {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 800;
  const ctx = canvas.getContext("2d")!;
  const joker = kind === "joker";
  let seed = joker ? 913 : 7109;
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  ctx.fillStyle = "#14201b";
  ctx.fillRect(0, 0, 640, 800);
  for (let i = 0; i < 2500; i++) {
    ctx.fillStyle = i % 3 ? "#e8d7a20b" : "#07100d16";
    ctx.fillRect(random() * 640, random() * 800, random() * 8 + 1, random() * 5 + 1);
  }
  ctx.strokeStyle = "#b49b67";
  ctx.lineWidth = 5;
  ctx.strokeRect(26, 26, 588, 748);
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, 560, 720);
  ctx.textAlign = "center";

  if (joker) {
    ctx.strokeStyle = "#849e56";
    ctx.lineWidth = 23;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(160, 340); ctx.lineTo(107, 250); ctx.lineTo(172, 205); ctx.lineTo(145, 122);
    ctx.moveTo(480, 340); ctx.lineTo(533, 250); ctx.lineTo(468, 205); ctx.lineTo(495, 122);
    ctx.stroke();
    ctx.fillStyle = "#d7d9b6";
    ctx.beginPath(); ctx.ellipse(320, 348, 166, 213, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#111a17";
    ctx.beginPath(); ctx.ellipse(260, 329, 54, 29, -.16, 0, Math.PI * 2); ctx.ellipse(380, 329, 54, 29, .16, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#9f1b30";
    ctx.lineWidth = 22;
    ctx.beginPath(); ctx.moveTo(194, 421); ctx.quadraticCurveTo(320, 554, 446, 421); ctx.stroke();
    ctx.strokeStyle = "#b9a26e";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(180, 676); ctx.lineTo(460, 676); ctx.stroke();
  } else {
    const colors = ["#b62a35", "#101513", "#eee2d0", "#b62a35"];
    for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
      const x = 156 + col * 164, y = 182 + row * 160;
      ctx.fillStyle = colors[(row + col) % colors.length];
      ctx.beginPath(); ctx.moveTo(x, y - 67); ctx.lineTo(x + 58, y); ctx.lineTo(x, y + 67); ctx.lineTo(x - 58, y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#e6d8bd"; ctx.lineWidth = 4; ctx.stroke();
    }
    ctx.strokeStyle = "#e5dbc9";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(200, 650); ctx.lineTo(440, 650); ctx.stroke();
  }
  for (let i = 0; i < 180; i++) {
    const x = random() * 640, y = random() * 800;
    ctx.fillStyle = joker ? "#7a9a5138" : "#bb263138";
    ctx.fillRect(x, y, random() * 5 + 1, random() * 22 + 2);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function wantedTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = 900;
  const ctx = canvas.getContext("2d")!;
  const photo = new Image();
  const render = () => {
    ctx.fillStyle = "#d1c3a0";
    ctx.fillRect(0, 0, 600, 900);
    ctx.fillStyle = "#322921";
    ctx.fillRect(22, 22, 556, 856);
    ctx.fillStyle = "#d1c3a0";
    ctx.fillRect(29, 29, 542, 842);
    ctx.textAlign = "center";
    ctx.fillStyle = "#251f1a";
    ctx.font = "bold 86px Georgia, serif";
    ctx.fillText("WANTED", 300, 118);
    ctx.font = "bold 24px Georgia, serif";
    ctx.fillText("ARKHAM ASYLUM  /  CASE 001", 300, 155);
    ctx.fillStyle = "#201d1a";
    ctx.fillRect(62, 183, 476, 503);
    if (photo.complete && photo.naturalWidth) {
      const ratio = photo.naturalWidth / photo.naturalHeight;
      const width = 476, height = 503;
      const sourceWidth = Math.min(photo.naturalWidth, photo.naturalHeight * width / height);
      const sourceX = (photo.naturalWidth - sourceWidth) * .67;
      ctx.drawImage(photo, sourceX, 0, sourceWidth, photo.naturalHeight, 62, 183, width, height);
    }
    ctx.fillStyle = "#251f1a";
    ctx.font = "bold 48px Georgia, serif";
    ctx.fillText("THE JOKER", 300, 748);
    ctx.fillStyle = "#8f2730";
    ctx.fillRect(56, 767, 488, 57);
    ctx.fillStyle = "#f4e9ce";
    ctx.font = "bold 31px Georgia, serif";
    ctx.fillText("REWARD  $1,000,000", 300, 806);
    ctx.fillStyle = "#251f1a";
    ctx.font = "15px Georgia, serif";
    ctx.fillText("FICTIONAL ARKHAM NOTICE  ·  DO NOT APPROACH", 300, 842);
    texture.needsUpdate = true;
  };
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  photo.onload = render;
  photo.src = "/joker-cinema.jpg";
  render();
  return texture;
}

function graffitiTexture(kind: "laugh" | "harley") {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 450;
  const ctx = canvas.getContext("2d")!;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.globalAlpha = .68;
  if (kind === "laugh") {
    ctx.translate(512, 215);
    ctx.rotate(-.13);
    ctx.font = "bold 116px Georgia, serif";
    ctx.fillStyle = "#681e27";
    ctx.fillText("HA  HA  HA", 0, 0);
    ctx.lineWidth = 7;
    ctx.strokeStyle = "#ac844f";
    ctx.beginPath(); ctx.moveTo(-320, 92); ctx.quadraticCurveTo(40, 155, 325, 70); ctx.stroke();
  } else {
    ctx.fillStyle = "#791c2c";
    for (let i = 0; i < 5; i++) {
      const x = 170 + i * 170, y = 160 + (i % 2) * 36;
      ctx.beginPath(); ctx.moveTo(x, y - 60); ctx.lineTo(x + 45, y); ctx.lineTo(x, y + 60); ctx.lineTo(x - 45, y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#e2d1ad"; ctx.lineWidth = 6; ctx.stroke();
    }
    ctx.font = "bold 62px Georgia, serif";
    ctx.fillText("H  ♥  J", 512, 350);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeAsylum(scene: THREE.Scene, mobile: boolean) {
  const stoneMap = stoneTexture();
  const roofMap = roofTexture();
  const groundMap = stoneTexture();
  groundMap.repeat.set(24, 24);
  const stone = new THREE.MeshStandardMaterial({ map: stoneMap, color: 0xb0c0b3, bumpMap: stoneMap, bumpScale: .09, roughness: .94, metalness: .02 });
  const wallMap = interiorTexture();
  const tileMap = interiorTexture(true);
  const corridorStone = new THREE.MeshStandardMaterial({ map: wallMap, color: 0xaaa496, bumpMap: wallMap, bumpScale: .12, roughness: .97 });
  const corridorTrim = new THREE.MeshStandardMaterial({ color: 0x605a49, roughness: .86 });
  const panelling = new THREE.MeshStandardMaterial({ map: wallMap, color: 0x29382f, roughness: .65 });
  const brass = new THREE.MeshStandardMaterial({ color: 0x9d7847, roughness: .5, metalness: .65 });
  const tiles = new THREE.MeshStandardMaterial({ map: tileMap, roughness: .63, metalness: .05 });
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
  const materials: THREE.Material[] = [corridorTrim, panelling, brass, tiles, stone, corridorStone, facade, facadeTrim, trim, iron, glass, floorMaterial, exteriorGround, roof, slate, clockFace, clockRim, lampMaterial];
  const geometries: THREE.BufferGeometry[] = [];
  const posterTextures: THREE.Texture[] = [];
  const artTextures = { joker: wallArtTexture("joker"), harley: wallArtTexture("harley") };
  const wantedMap = wantedTexture();
  const paintMaps = { laugh: graffitiTexture("laugh"), harley: graffitiTexture("harley") };
  const wantedMaterial = new THREE.MeshBasicMaterial({ map: wantedMap, toneMapped: false, side: THREE.DoubleSide });
  const paintMaterials = {
    laugh: new THREE.MeshBasicMaterial({ map: paintMaps.laugh, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
    harley: new THREE.MeshBasicMaterial({ map: paintMaps.harley, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
  };
  materials.push(wantedMaterial, paintMaterials.laugh, paintMaterials.harley);
  const gateLetters = gateLetteringTexture();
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
  const artMaterials = {
    joker: new THREE.MeshBasicMaterial({ map: artTextures.joker, toneMapped: false }),
    harley: new THREE.MeshBasicMaterial({ map: artTextures.harley, toneMapped: false }),
  };
  const maskPlaster = new THREE.MeshStandardMaterial({ color: 0xd8d9bd, roughness: .94 });
  const maskDark = new THREE.MeshStandardMaterial({ color: 0x111612, roughness: .9 });
  const maskRed = new THREE.MeshStandardMaterial({ color: 0x9f2634, roughness: .83 });
  const maskGreen = new THREE.MeshStandardMaterial({ color: 0x5c7547, roughness: .9 });
  materials.push(artMaterials.joker, artMaterials.harley, maskPlaster, maskDark, maskRed, maskGreen);
  const mountWallArt = (kind: "joker" | "harley", x: number, y: number, z: number, rotation: number) => {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    group.rotation.y = rotation;
    group.scale.setScalar(.34);
    scene.add(group);
    box(0, 0, -.14, 4.3, 5.35, .22, iron, group);
    box(0, 0, -.015, 4.05, 5.1, .09, brass, group);
    const paintingGeometry = new THREE.PlaneGeometry(3.85, 4.9);
    geometries.push(paintingGeometry);
    const painting = new THREE.Mesh(paintingGeometry, artMaterials[kind]);
    painting.position.z = .06;
    group.add(painting);
    // Small frayed ribbons identify the object without competing with event files.
    const ribbonColor = kind === "joker" ? maskGreen : maskRed;
    for (const side of [-1, 1]) {
      const ribbonCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 1.65, 2.65, .16),
        new THREE.Vector3(side * 1.55, 1.95, .25),
        new THREE.Vector3(side * 1.85, 1.25, .18),
        new THREE.Vector3(side * 1.55, .55, .22),
      ]);
      const ribbonGeometry = new THREE.TubeGeometry(ribbonCurve, 16, .08, 5, false);
      geometries.push(ribbonGeometry);
      group.add(new THREE.Mesh(ribbonGeometry, ribbonColor));
    }
    if (kind !== "joker") return;

    // Raised plaster mask, mounted over the hand-painted Joker file.
    const faceGeometry = new THREE.SphereGeometry(1, 28, 20);
    geometries.push(faceGeometry);
    const face = new THREE.Mesh(faceGeometry, maskPlaster);
    face.scale.set(1.06, 1.27, .28);
    face.position.set(0, .27, .34);
    group.add(face);
    const eyeGeometry = new THREE.SphereGeometry(1, 16, 12);
    geometries.push(eyeGeometry);
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(eyeGeometry, maskDark);
      eye.scale.set(.28, .18, .075);
      eye.position.set(side * .43, .48, .62);
      group.add(eye);
      const brow = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * .76, .84, .47),
        new THREE.Vector3(side * .49, .72, .6),
        new THREE.Vector3(side * .19, .8, .59),
      ]);
      const browGeometry = new THREE.TubeGeometry(brow, 12, .055, 6, false);
      geometries.push(browGeometry);
      group.add(new THREE.Mesh(browGeometry, maskDark));
      const cheek = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * .6, .17, .58),
        new THREE.Vector3(side * .7, -.01, .51),
        new THREE.Vector3(side * .62, -.2, .48),
      ]);
      const cheekGeometry = new THREE.TubeGeometry(cheek, 10, .025, 6, false);
      geometries.push(cheekGeometry);
      group.add(new THREE.Mesh(cheekGeometry, maskRed));
    }
    const noseGeometry = new THREE.ConeGeometry(.19, .38, 8);
    geometries.push(noseGeometry);
    const nose = new THREE.Mesh(noseGeometry, maskPlaster);
    nose.rotation.x = -.38;
    nose.position.set(0, .03, .66);
    group.add(nose);
    const mouthGeometry = new THREE.SphereGeometry(1, 18, 10);
    geometries.push(mouthGeometry);
    const mouth = new THREE.Mesh(mouthGeometry, maskDark);
    mouth.scale.set(.48, .13, .035);
    mouth.position.set(0, -.34, .6);
    group.add(mouth);
    const grin = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-.74, -.12, .53), new THREE.Vector3(-.43, -.43, .61),
      new THREE.Vector3(0, -.52, .62), new THREE.Vector3(.43, -.43, .61),
      new THREE.Vector3(.74, -.12, .53),
    ]);
    const grinGeometry = new THREE.TubeGeometry(grin, 28, .075, 8, false);
    geometries.push(grinGeometry);
    group.add(new THREE.Mesh(grinGeometry, maskRed));
    for (const side of [-1, 1]) {
      const hair = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * .8, .85, .4), new THREE.Vector3(side * .7, 1.38, .35),
        new THREE.Vector3(side * .3, 1.52, .42), new THREE.Vector3(0, 1.37, .52),
      ]);
      const hairGeometry = new THREE.TubeGeometry(hair, 16, .12, 6, false);
      geometries.push(hairGeometry);
      group.add(new THREE.Mesh(hairGeometry, maskGreen));
    }
  };
  const mountMask = (kind: "joker" | "harley", side: number, z: number) => {
    const group = new THREE.Group();
    group.position.set(side * 8.08, 8.72, z);
    group.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
    group.scale.setScalar(.56);
    scene.add(group);
    box(0, -.12, -.16, 2.55, 2.8, .25, iron, group);
    box(0, -.12, -.015, 2.38, 2.62, .08, brass, group);
    const faceGeometry = new THREE.SphereGeometry(1, 24, 16);
    geometries.push(faceGeometry);
    const face = new THREE.Mesh(faceGeometry, maskPlaster);
    face.scale.set(.86, 1.04, .26);
    face.position.set(0, -.04, .26);
    group.add(face);
    const socketGeometry = new THREE.SphereGeometry(1, 16, 12);
    geometries.push(socketGeometry);
    for (const eyeSide of [-1, 1]) {
      const socket = new THREE.Mesh(socketGeometry, kind === "joker" ? maskRed : eyeSide < 0 ? maskRed : maskDark);
      socket.scale.set(.3, .22, .06);
      socket.position.set(eyeSide * .36, .1, .49);
      group.add(socket);
      const eye = new THREE.Mesh(socketGeometry, maskDark);
      eye.scale.set(.17, .115, .07);
      eye.position.set(eyeSide * .36, .09, .55);
      group.add(eye);
    }
    const nose = new THREE.Mesh(socketGeometry, maskRed);
    nose.scale.set(.16, .16, .14);
    nose.position.set(0, -.14, .57);
    group.add(nose);
    const mouth = new THREE.Mesh(socketGeometry, maskRed);
    mouth.scale.set(.48, .08, .04);
    mouth.position.set(0, -.5, .49);
    group.add(mouth);
    if (kind === "harley") {
      const hairColors = [maskRed, maskDark];
      for (const eyeSide of [-1, 1]) {
        const hair = new THREE.Mesh(faceGeometry, hairColors[eyeSide < 0 ? 0 : 1]);
        hair.scale.set(.45, .58, .26);
        hair.position.set(eyeSide * .66, .56, .2);
        group.add(hair);
      }
    } else {
      const brow = new THREE.Mesh(socketGeometry, maskDark);
      brow.scale.set(.75, .13, .08);
      brow.position.set(0, .43, .43);
      group.add(brow);
      for (const eyeSide of [-1, 1]) {
        const hair = new THREE.Mesh(faceGeometry, maskGreen);
        hair.scale.set(.35, .44, .25);
        hair.position.set(eyeSide * .53, .72, .18);
        group.add(hair);
      }
    }
  };
  const wallDecal = (map: THREE.Material, x: number, y: number, z: number, w: number, h: number) => {
    const geometry = new THREE.PlaneGeometry(w, h);
    geometries.push(geometry);
    const mesh = new THREE.Mesh(geometry, map);
    mesh.position.set(x, y, z);
    scene.add(mesh);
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
    // Masonry flanks the gateposts and returns toward the existing facade.
    box(side * 15.45, 3.25, 11, 15.2, 6.5, 1.5, facade);
    box(side * 15.45, 6.6, 11, 15.7, .35, 1.9, stone);
    box(side * 22.8, 3.6, 11, 1.25, 7.2, 2, facadeTrim);
    box(side * 22.8, 7.3, 11, 1.6, .45, 2.3, stone);
    box(side * 7.9, 2.55, -4.75, 1.5, 5.1, 30, facade);
    box(side * 7.9, 5.2, -4.75, 1.8, .3, 30.4, stone);
    for (const z of [3, -5, -13]) box(side * 7.9, 2.7, z, 1.8, 5.4, 1.1, facadeTrim);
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
  // Exterior notices are mounted to masonry, not floating in the hero UI.
  box(-12.15, 3.4, 11.79, 3.5, 5.35, .11, iron);
  wallDecal(wantedMaterial, -12.15, 3.4, 11.87, 3.32, 5.17);
  wallDecal(paintMaterials.laugh, -18.4, 3.45, 11.77, 6.2, 2.7);
  wallDecal(paintMaterials.harley, 16.5, 3.45, 11.77, 8.7, 3.45);
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-7, 7.5, 11.8), new THREE.Vector3(-4, 9.6, 11.8),
    new THREE.Vector3(0, 10.6, 11.8), new THREE.Vector3(4, 9.6, 11.8),
    new THREE.Vector3(7, 7.5, 11.8),
  ]);
  const archGeometry = new THREE.TubeGeometry(curve, 40, .16, 6, false);
  geometries.push(archGeometry);
  scene.add(new THREE.Mesh(archGeometry, iron));
  const signGeometry = new THREE.PlaneGeometry(mobile ? 5.2 : 12, mobile ? 1.75 : 4);
  const signMaterial = new THREE.MeshBasicMaterial({ map: gateLetters, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  geometries.push(signGeometry);
  materials.push(signMaterial);
  const sign = new THREE.Mesh(signGeometry, signMaterial);
  sign.position.set(mobile ? -.7 : 0, 9.8, 12.02);
  scene.add(sign);

  // The walk-through hall uses open, pointed stone arches so the far hall stays visible.
  box(0, .06, -58, 18, .12, 72, tiles);
  box(0, 11.2, -64, 18.2, .45, 60, corridorStone);
  box(0, 5.5, -94, 18.2, 11, .6, corridorStone);
  box(0, 4, -93.5, 4.8, 8, .22, iron);
  arch(0, 8.2, -93.1, 5.4, 2.4, facadeTrim);
  for (let z = -37; z >= -85; z -= 8) {
    for (const side of [-1, 1]) {
      box(side * 8, 3.9, z, .55, 7.8, .65, corridorTrim);
      box(side * 8, .3, z, 1.1, .6, 1.1, corridorTrim);
      box(side * 8, .8, z, .8, .4, .85, corridorTrim);
      box(side * 8, 7.7, z, 1.1, .24, 1.1, brass);
      box(side * 8, 7.95, z, 1.3, .3, 1.3, corridorTrim);
      box(side * 8.7, 4.6, z - 4, .48, 9.2, 7.6, corridorStone);
      box(side * 8.4, .7, z - 4, .26, 1.4, 7.3, panelling);
      box(side * 8.2, 1.43, z - 4, .28, .13, 7.3, brass);
      box(side * 8.22, .12, z - 4, .35, .24, 7.5, corridorTrim);
      for (const offset of [-2.5, 0, 2.5]) box(side * 8.2, .7, z - 4 + offset, .15, 1.2, .1, corridorTrim);
      // Caged amber lanterns, mounted on projecting iron brackets.
      box(side * 7.7, 6.3, z, .65, .12, .18, iron);
      box(side * 7.35, 6.65, z, .4, .65, .4, lampMaterial);
      for (const dx of [-.22, .22]) for (const dz of [-.22, .22]) box(side * 7.35 + dx, 6.65, z + dz, .045, .78, .045, iron);
      box(side * 7.35, 7.06, z, .62, .13, .62, brass);
      box(side * 7.35, 6.24, z, .55, .12, .55, iron);
      if (z === -45 || z === -69) mountMask(side < 0 ? "joker" : "harley", side, z);
    }
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-8, 7.8, z), new THREE.Vector3(-6.7, 8.15, z),
      new THREE.Vector3(-3, 9.3, z), new THREE.Vector3(0, 10.8, z),
      new THREE.Vector3(3, 9.3, z), new THREE.Vector3(6.7, 8.15, z),
      new THREE.Vector3(8, 7.8, z),
    ]);
    for (const offset of [-.22, .22]) {
      const geometry = new THREE.TubeGeometry(curve, 36, .15, 8, false);
      geometries.push(geometry);
      const rib = new THREE.Mesh(geometry, corridorTrim);
      rib.position.z = offset;
      scene.add(rib);
    }
    box(0, 10.7, z, .58, .5, .8, brass);
  }
  // Small keepsakes sit in free wall bays and at the far end, clear of event posters.
  mountWallArt("joker", -8.36, 4.25, -41, Math.PI / 2);
  mountWallArt("harley", 8.36, 4.25, -41, -Math.PI / 2);
  mountWallArt("joker", -5.7, 5.1, -93.07, 0);
  mountWallArt("harley", 5.7, 5.1, -93.07, 0);
  for (const z of [-49, -65, -81]) {
    cylinder(0, 9.8, z, .045, 2.4, iron);
    const ringGeometry = new THREE.TorusGeometry(1.4, .06, 6, 24);
    geometries.push(ringGeometry);
    const ring = new THREE.Mesh(ringGeometry, iron);
    ring.rotation.x = Math.PI / 2; ring.position.set(0, 8.6, z); scene.add(ring);
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3;
      cylinder(Math.cos(angle) * 1.4, 8.8, z + Math.sin(angle) * 1.4, .1, .45, lampMaterial);
    }
    const light = new THREE.PointLight(0xffc17d, mobile ? 40 : 65, 24, 1.5);
    light.position.set(0, 7.7, z); scene.add(light);
  }
  // Brass floor inlays and a pair of old institutional benches.
  for (const x of [-2.1, 2.1]) box(x, .14, -64, .045, .025, 57, brass);
  for (const side of [-1, 1]) {
    box(side * 6.3, .95, -39, 1.3, .16, 3.4, panelling);
    box(side * 6.8, 1.65, -39, .14, 1.4, 3.4, panelling);
    for (const z of [-40.3, -37.7]) box(side * 6.3, .45, z, .9, .9, .16, iron);
  }
  galleryEvents.forEach((event, index) => {
    const bay = Math.floor(index / 4);
    const withinBay = index % 4;
    const side = withinBay % 2 === 0 ? -1 : 1;
    const depth = Math.floor(withinBay / 2);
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

  return { leaves, posterMeshes, dispose: () => { stoneMap.dispose(); roofMap.dispose(); groundMap.dispose(); wallMap.dispose(); tileMap.dispose(); artTextures.joker.dispose(); artTextures.harley.dispose(); wantedMap.dispose(); paintMaps.laugh.dispose(); paintMaps.harley.dispose(); gateLetters.dispose(); posterTextures.forEach(texture => texture.dispose()); geometries.forEach(geometry => geometry.dispose()); materials.forEach(material => material.dispose()); } };
}

export function AsylumScene({ hallView, hallPoster, onPosterChange, onPosterSelect, onGateOpen }: AsylumSceneProps) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const gallery = useRef({ hallView, hallPoster, onPosterChange, onPosterSelect, onGateOpen });
  gallery.current = { hallView, hallPoster, onPosterChange, onPosterSelect, onGateOpen };
  useGSAP(() => {
    const element = host.current;
    const journey = element?.closest<HTMLDivElement>(".asylum-journey");
    const hall = journey?.querySelector<HTMLElement>("#hall");
    const surface = canvas.current;
    if (!journey || !hall || !element || !surface || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const mobile = matchMedia("(max-width: 700px)").matches;
    let path = mobile ? mobileStops : stops;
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
    renderer.shadowMap.type = THREE.PCFShadowMap;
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
    const posterPose = (index: number) => {
      const side = index % 2 === 0 ? -1 : 1;
      const bay = Math.floor(index / 4), depth = Math.floor((index % 4) / 2);
      const x = -side * (element.clientWidth < 700 ? 3.1 : .7);
      return { x, z: -47.5 - bay * 16 - depth * 8, yaw: -side * Math.atan2(8.36 + Math.abs(x), 1.5) };
    };
    const viewMotion = posterPose(gallery.current.hallPoster);
    const state = { progress: 0, hallProgress: 0 };
    let gatePlayed = false;
    const wallRoute = (view: HallView) => galleryEvents.map((_, index) => index).filter(index => index % 2 === (view === "right" ? 1 : 0));
    const galleryPose = () => {
      const view = gallery.current.hallView;
      if (view === "ahead") return { x: 0, z: -43 - state.hallProgress * 40, yaw: 0 };
      const route = wallRoute(view);
      const cursor = state.hallProgress * (route.length - 1);
      return posterPose(route[Math.min(route.length - 1, Math.round(cursor))]);
    };
    let reportedPoster = gallery.current.hallPoster;
    const reportPoster = () => {
      if (gallery.current.hallView === "ahead") return;
      const route = wallRoute(gallery.current.hallView);
      const index = route[Math.min(route.length - 1, Math.round(state.hallProgress * (route.length - 1)))];
      if (index !== reportedPoster) { reportedPoster = index; gallery.current.onPosterChange(index); }
    };
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const render = () => { if (!disposed && !document.hidden) renderer.render(scene, camera); };
    const setCamera = (progress: number) => {
      // The sky and guided poster view share the scroll camera's progress.
      const exteriorFade = THREE.MathUtils.clamp((progress - .08) / .62, 0, 1);
      if (exteriorPlate) {
        exteriorPlate.style.opacity = String(1 - exteriorFade);
        exteriorPlate.style.transform = `scale(${1 + .15 * exteriorFade})`;
      }
      element.classList.toggle("asylum-world-interactive", progress > .98);
      const next = Math.min(path.length - 2, Math.max(0, path.findIndex((stop, i) => i < path.length - 1 && progress >= stop.at && progress <= path[i + 1].at)));
      const a = path[next], b = path[next + 1];
      const t = THREE.MathUtils.smoothstep((progress - a.at) / (b.at - a.at), 0, 1);
      start.set(...a.position); end.set(...b.position);
      lookStart.set(...a.look); lookEnd.set(...b.look);
      current.lerpVectors(start, end, t);
      target.lerpVectors(lookStart, lookEnd, t);
      const galleryWeight = THREE.MathUtils.smoothstep(progress, .72, .99);
      current.lerp(new THREE.Vector3(viewMotion.x, 4, viewMotion.z), galleryWeight);
      const direction = new THREE.Vector3(0, 0, -24).applyAxisAngle(new THREE.Vector3(0, 1, 0), viewMotion.yaw);
      target.lerp(current.clone().add(direction), galleryWeight);
      camera.position.copy(current);
      camera.lookAt(target);
      const posterActive = progress > .98 && gallery.current.hallView !== "ahead";
      surface.tabIndex = posterActive ? 0 : -1;
      element.setAttribute("aria-hidden", posterActive ? "false" : "true");
      surface.setAttribute("aria-label", `Open ${galleryEvents[gallery.current.hallPoster].title} event details`);
      render();
    };
    const resize = () => {
      const narrow = element.clientWidth < 700;
      path = narrow ? mobileStops : stops;
      camera.fov = narrow ? 49 : 39;
      camera.aspect = element.clientWidth / Math.max(1, element.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, narrow ? 1.25 : 1.7));
      renderer.setSize(element.clientWidth, element.clientHeight, false);
      setCamera(state.progress);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    document.addEventListener("visibilitychange", render);
    resize();
    const tick = (_time: number, deltaMs: number) => {
      const pose = galleryPose();
      const yaw = THREE.MathUtils.damp(viewMotion.yaw, pose.yaw, 6, deltaMs / 1000);
      const x = THREE.MathUtils.damp(viewMotion.x, pose.x, 5, deltaMs / 1000);
      const z = THREE.MathUtils.damp(viewMotion.z, pose.z, 5, deltaMs / 1000);
      if (Math.abs(yaw - viewMotion.yaw) + Math.abs(x - viewMotion.x) + Math.abs(z - viewMotion.z) > .0001) {
        viewMotion.yaw = yaw;
        viewMotion.x = x;
        viewMotion.z = z;
        setCamera(state.progress);
      }
      reportPoster();
    };
    gsap.ticker.add(tick);
    const selectPoster = (event: MouseEvent) => {
      if (state.progress < .98 || gallery.current.hallView === "ahead") return;
      const bounds = surface.getBoundingClientRect();
      pointer.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(model.posterMeshes, false)[0];
      if (hit) gallery.current.onPosterSelect(galleryEvents[hit.object.userData.eventIndex as number]);
    };
    const openFocusedPoster = (event: KeyboardEvent) => {
      if (state.progress > .98 && gallery.current.hallView !== "ahead" && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        gallery.current.onPosterSelect(galleryEvents[gallery.current.hallPoster]);
      }
    };
    surface.addEventListener("click", selectPoster);
    surface.addEventListener("keydown", openFocusedPoster);
    const timeline = gsap.timeline({
      scrollTrigger: { trigger: journey, start: "top top", endTrigger: hall, end: "top top", scrub: 1, invalidateOnRefresh: true },
      onUpdate: () => {
        setCamera(state.progress);
        if (state.progress < .13) gatePlayed = false;
        if (!gatePlayed && state.progress >= .22) {
          gatePlayed = true;
          gallery.current.onGateOpen();
        }
      },
    });
    timeline.to(state, { progress: 1, duration: 1, ease: "none" }, 0)
      .to(model.leaves[0].rotation, { y: -1.05, duration: .24, ease: "power2.inOut" }, .21)
      .to(model.leaves[1].rotation, { y: 1.05, duration: .24, ease: "power2.inOut" }, .21);
    ScrollTrigger.create({
      trigger: hall, start: "top top", end: "bottom bottom", invalidateOnRefresh: true,
      onUpdate: self => { state.hallProgress = self.progress; reportPoster(); setCamera(state.progress); },
    });
    setCamera(0);

    return () => {
      disposed = true;
      observer.disconnect();
      gsap.ticker.remove(tick);
      surface.removeEventListener("click", selectPoster);
      surface.removeEventListener("keydown", openFocusedPoster);
      document.removeEventListener("visibilitychange", render);
      model.dispose();
      renderer.dispose();
    };
  }, { scope: host });

  return <div className="asylum-world" ref={host} aria-hidden="true">
    <div className="asylum-exterior-plate" />
    <canvas ref={canvas} className="asylum-canvas" role="button" tabIndex={-1} aria-label="Open wall poster details" />
    <div className="asylum-world-vignette" />
  </div>;
}
