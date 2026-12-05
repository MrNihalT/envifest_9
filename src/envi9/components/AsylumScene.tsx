import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";
import archiveArtwork from "../assets/joker-harley-archive.jpg";
import jokerArtwork from "../assets/joker-playing-card.jpg";
import { events } from "../data/events";
import type { Envi9Event } from "../data/types";

gsap.registerPlugin(ScrollTrigger);

type Stop = { at: number; position: [number, number, number]; look: [number, number, number] };
type HallView = "left" | "ahead" | "right";
type AsylumSceneProps = { hallView: HallView; hallPoster: number; onViewChange: (view: HallView) => void; onPosterChange: (index: number) => void; onPosterSelect: (event: Envi9Event) => void; onWalk: (distance: number) => void };
const galleryEvents = events as Envi9Event[];

const stops: Stop[] = [
  { at: 0, position: [-17, 7.4, 46], look: [0, 9.5, -25] },
  { at: .25, position: [-9, 5.8, 33], look: [0, 7, -24] },
  { at: .48, position: [0, 3.7, 25], look: [0, 4.2, -29] },
  { at: .7, position: [0, 3.5, -15], look: [0, 3.8, -52] },
  { at: 1, position: [0, 3.2, -43], look: [0, 3.4, -67] },
];
const mobileStops: Stop[] = [
  { at: 0, position: [-4, 6.85, 62], look: [0, 17.7, -25] },
  { at: .25, position: [-4, 4.8, 48], look: [0, 10.5, -24] },
  { at: .48, position: [0, 3.7, 36], look: [0, 4.2, -29] },
  ...stops.slice(3),
];

function jokerMuralTexture(manager: THREE.LoadingManager) {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 480;
  const context = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas);
  new THREE.ImageLoader(manager).load(jokerArtwork, image => {
    const { naturalWidth: width, naturalHeight: height } = image;
    context.drawImage(image, width * .215, height * .015, width * .59, height * .79, 0, 0, canvas.width, canvas.height);
    const stencil = context.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = stencil.data;
    let seed = 37;
    for (let i = 0; i < pixels.length; i += 4) {
      // Knock out the backdrop and leave enough of the stone visible through the paint.
      const value = Math.max(pixels[i], pixels[i + 1], pixels[i + 2]);
      const pigment = THREE.MathUtils.smoothstep(value, 18, 84);
      seed = Math.imul(seed, 1664525) + 1013904223 | 0;
      const grain = (seed >>> 24) / 255;
      const lowerEdge = 1 - THREE.MathUtils.smoothstep(Math.floor(i / (canvas.width * 4)), canvas.height * .82, canvas.height);
      pixels[i + 3] = 255 * pigment * lowerEdge * (.47 + .43 * grain);
      for (let channel = 0; channel < 3; channel++) {
        const color = pixels[i + channel];
        pixels[i + channel] = .4 * color + .6 * Math.round(color / 24) * 24;
      }
    }
    context.putImageData(stencil, 0, 0);
    texture.needsUpdate = true;
  });
  return texture;
}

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
  // Limewash, soot, moss and chipped mortar break up the even new-brick pattern.
  for (let i = 0; i < 72; i++) {
    const x = random() * 256, y = random() * 256, radius = 7 + random() * 27;
    const stain = ctx.createRadialGradient(x, y, 0, x, y, radius);
    stain.addColorStop(0, i % 3 ? "#172d2470" : "#151713a0");
    stain.addColorStop(1, "#15171300");
    ctx.fillStyle = stain;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  for (let i = 0; i < 95; i++) {
    const x = random() * 256, y = random() * 256;
    ctx.fillStyle = i % 4 ? "#b2ae8b52" : "#1b261caa";
    ctx.fillRect(x, y, 2 + random() * 9, 1 + random() * 5);
  }
  ctx.strokeStyle = "#17221cc4";
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 11; i++) {
    let x = random() * 256, y = random() * 256;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let j = 0; j < 5; j++) { x += (random() - .4) * 16; y += random() * 12; ctx.lineTo(x, y); }
    ctx.stroke();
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
  canvas.height = 848;
  const ctx = canvas.getContext("2d")!;
  const title = "ARKHAM ASYLUM";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 164px Georgia, serif";
  const advances = [...title].map(letter => letter === " " ? ctx.measureText("M").width * .72 : ctx.measureText(letter).width);
  const total = advances.reduce((sum, advance) => sum + advance, 0);
  let cursor = 0;
  for (let index = 0; index < title.length; index++) {
    const letter = title[index];
    const x = -5.8 + 11.6 * (cursor + advances[index] / 2) / total;
    cursor += advances[index];
    if (letter === " ") continue;
    const railY = 10.6 - 3.1 * Math.pow(Math.abs(x) / 7, 1.65);
    const y = railY - .72;
    ctx.save();
    ctx.translate((x + 7) / 14 * canvas.width, (12.1 - y) / 5.8 * canvas.height);
    ctx.rotate(x / 7 * .33);
    // Warm brass matches the clock rim while the dark keyline keeps the letters legible.
    ctx.lineWidth = 9;
    ctx.strokeStyle = "#1c150d";
    ctx.strokeText(letter, 0, 0);
    ctx.fillStyle = "#f0d192";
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
  const words = event.title.toUpperCase().split(" ");
  const lines: string[] = [];
  let line = "";
  ctx.font = "64px Anton, Impact, sans-serif";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > 500 && line) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  ctx.fillStyle = "#f2f0e6";
  ctx.font = "64px Anton, Impact, sans-serif";
  lines.slice(0, 3).forEach((text, lineIndex) => ctx.fillText(text, 320, 568 + lineIndex * 69));
  ctx.textAlign = "left";
  ctx.font = "700 25px Barlow, sans-serif";
  ctx.fillStyle = accent;
  ctx.fillText("DATE TO BE ANNOUNCED", 78, 752);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function mainEventPlaqueTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 160;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#111713";
  ctx.fillRect(0, 0, 768, 160);
  ctx.strokeStyle = "#c2a66e";
  ctx.lineWidth = 8;
  ctx.strokeRect(9, 9, 750, 142);
  ctx.fillStyle = "#e1c98e";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "68px Anton, Impact, sans-serif";
  ctx.fillText("MAIN EVENT", 384, 84);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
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
    for (let i = 0; i < 170; i++) {
      const x = random() * 512, y = random() * 512, radius = 4 + random() * 28;
      const grime = ctx.createRadialGradient(x, y, 0, x, y, radius);
      grime.addColorStop(0, i % 3 ? "#191d13a0" : "#574d3270");
      grime.addColorStop(1, "#191d1300");
      ctx.fillStyle = grime;
      ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    for (let i = 0; i < 90; i++) {
      const x = random() * 512, y = random() * 512;
      ctx.fillStyle = i % 3 ? "#151d1880" : "#ddd2a34f";
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + random() * 13, y - random() * 5);
      ctx.lineTo(x + random() * 9, y + random() * 12); ctx.fill();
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
      const width = 476, height = 503;
      const sourceWidth = Math.min(photo.naturalWidth, photo.naturalHeight * width / height);
      const sourceX = (photo.naturalWidth - sourceWidth) * .67;
      ctx.drawImage(photo, sourceX, 0, sourceWidth, photo.naturalHeight, 62, 183, width, height);
    }
    ctx.fillStyle = "#251f1a";
    ctx.font = "48px Anton, Impact, sans-serif";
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

function crackDecalTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  let seed = 5583;
  const random = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
  for (let branch = 0; branch < 14; branch++) {
    let x = 55 + random() * 402, y = random() * 160;
    ctx.strokeStyle = branch % 3 ? "#1019149c" : "#242719bf";
    ctx.lineWidth = .8 + random() * 1.5;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let step = 0; step < 10; step++) {
      x += (random() - .54) * 32;
      y += 13 + random() * 26;
      ctx.lineTo(x, y);
      if (step % 3 === 0) {
        ctx.moveTo(x, y);
        ctx.lineTo(x + (random() - .5) * 68, y + 8 + random() * 28);
        ctx.moveTo(x, y);
      }
    }
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function scheduleBoardTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 720; canvas.height = 900;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#171c18"; ctx.fillRect(0, 0, 720, 900);
  ctx.strokeStyle = "#b99c69"; ctx.lineWidth = 7; ctx.strokeRect(28, 28, 664, 844);
  ctx.strokeStyle = "#97a980"; ctx.lineWidth = 2; ctx.strokeRect(43, 43, 634, 814);
  ctx.textAlign = "center";
  ctx.fillStyle = "#d7cba9"; ctx.font = "45px Anton, Impact, sans-serif";
  ctx.fillText("THE PROGRAMME", 360, 118);
  ctx.fillStyle = "#bbd57d"; ctx.font = "600 24px Barlow, Arial, sans-serif";
  ctx.fillText("ENVI 9  /  ARKHAM EVENT WING", 360, 160);
  ctx.textAlign = "left";
  galleryEvents.forEach((event, index) => {
    const y = 232 + index * 81;
    ctx.fillStyle = index === 0 ? "#d9a065" : index % 2 ? "#c8dca0" : "#ece4cb";
    ctx.font = "27px Anton, Impact, sans-serif";
    ctx.fillText(String(index + 1).padStart(2, "0"), 72, y);
    ctx.font = "600 27px Barlow, Arial, sans-serif";
    ctx.fillText(event.title.toUpperCase(), 140, y);
    ctx.strokeStyle = "#78846d78"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(72, y + 21); ctx.lineTo(648, y + 21); ctx.stroke();
  });
  ctx.fillStyle = "#c7bda4"; ctx.textAlign = "center";
  ctx.font = "600 21px Barlow, Arial, sans-serif";
  ctx.fillText("DAY & TIME TO BE ANNOUNCED", 360, 835);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function floorStainTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  let seed = 4621;
  const random = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
  for (let i = 0; i < 18; i++) {
    const x = 90 + random() * 330, y = 100 + random() * 310;
    const radius = 11 + random() * 36;
    const stain = ctx.createRadialGradient(x, y, radius * .2, x, y, radius);
    stain.addColorStop(0, "#790911e3");
    stain.addColorStop(.6, "#56060dc3");
    stain.addColorStop(1, "#2f020700");
    ctx.fillStyle = stain;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  for (let i = 0; i < 38; i++) {
    const x = 55 + random() * 402, y = 55 + random() * 402;
    ctx.fillStyle = i % 3 ? "#760a13c4" : "#51050bd1";
    ctx.beginPath(); ctx.ellipse(x, y, 1 + random() * 6, 1 + random() * 4, random() * 3, 0, Math.PI * 2); ctx.fill();
  }
  return new THREE.CanvasTexture(canvas);
}

function makeAsylum(scene: THREE.Scene, mobile: boolean, manager: THREE.LoadingManager) {
  const textureLoader = new THREE.TextureLoader(manager);
  const stoneMap = textureLoader.load("/asylum-aged-stone.png");
  stoneMap.colorSpace = THREE.SRGBColorSpace;
  stoneMap.wrapS = stoneMap.wrapT = THREE.RepeatWrapping;
  stoneMap.repeat.set(2, 1.5);
  stoneMap.anisotropy = mobile ? 2 : 4;
  const hallStoneMap = textureLoader.load("/asylum-aged-stone.png");
  hallStoneMap.colorSpace = THREE.SRGBColorSpace;
  hallStoneMap.wrapS = hallStoneMap.wrapT = THREE.RepeatWrapping;
  hallStoneMap.repeat.set(7, 1);
  hallStoneMap.anisotropy = mobile ? 2 : 4;
  const roofMap = roofTexture();
  const groundMap = stoneTexture();
  groundMap.repeat.set(24, 24);
  const stone = new THREE.MeshStandardMaterial({ map: stoneMap, color: 0xb6beb5, bumpMap: stoneMap, bumpScale: .14, roughness: .99, metalness: .02 });
  const wallMap = interiorTexture();
  const tileMap = interiorTexture(true);
  const corridorStone = new THREE.MeshStandardMaterial({ map: wallMap, color: 0xaaa496, bumpMap: wallMap, bumpScale: .12, roughness: .97 });
  const hallStone = new THREE.MeshBasicMaterial({ map: hallStoneMap, color: 0xc5c9bc, toneMapped: false, side: THREE.DoubleSide });
  const corridorTrim = new THREE.MeshStandardMaterial({ color: 0x605a49, roughness: .86 });
  const panelling = new THREE.MeshStandardMaterial({ map: wallMap, color: 0x29382f, roughness: .65 });
  const brass = new THREE.MeshStandardMaterial({ color: 0x9d7847, roughness: .5, metalness: .65 });
  const tiles = new THREE.MeshStandardMaterial({ map: tileMap, roughness: .63, metalness: .05 });
  const facade = new THREE.MeshStandardMaterial({ map: stoneMap, color: 0xafb9b3, bumpMap: stoneMap, bumpScale: .16, roughness: .99 });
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
  const lampMaterial = new THREE.MeshStandardMaterial({ color: 0xb87b3b, emissive: 0xff8c2e, emissiveIntensity: .8, roughness: .5 });
  const deadLamp = new THREE.MeshStandardMaterial({ color: 0x36362f, roughness: .85, transparent: true, opacity: .84 });
  const materials: THREE.Material[] = [corridorTrim, panelling, brass, tiles, stone, corridorStone, hallStone, facade, facadeTrim, trim, iron, glass, floorMaterial, exteriorGround, roof, slate, clockFace, clockRim, lampMaterial, deadLamp];
  const geometries: THREE.BufferGeometry[] = [];
  const posterTextures: THREE.Texture[] = [];
  const muralMaps = {
    joker: jokerMuralTexture(manager),
    harley: textureLoader.load("/harley-wall-mural.png"),
    drip: textureLoader.load("/joker-drip-graffiti.png"),
  };
  Object.values(muralMaps).forEach(texture => { texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = mobile ? 2 : 4; });
  const floorMaskMaps = [
    textureLoader.load("/floor-mask-clown.png"),
    textureLoader.load("/floor-mask-joker.png"),
  ];
  floorMaskMaps.forEach(texture => { texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = mobile ? 2 : 4; });
  const doorMaskMaps = [1, 2, 3].map(index => textureLoader.load(`/door-clown-mask-${index}.webp`));
  doorMaskMaps.forEach(texture => { texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = mobile ? 2 : 4; });
  const doorMaskMaterials = doorMaskMaps.map(map => new THREE.MeshStandardMaterial({ map, transparent: true, alphaTest: .08, side: THREE.DoubleSide, roughness: .8, metalness: .03, emissive: 0x29231e, emissiveIntensity: .12 }));
  const doorMaskBacking = new THREE.MeshStandardMaterial({ color: 0x292b27, roughness: .96 });
  materials.push(...doorMaskMaterials, doorMaskBacking);
  const wantedMap = wantedTexture();
  const harleyGateMap = textureLoader.load("/harley-gate-portrait.webp");
  harleyGateMap.colorSpace = THREE.SRGBColorSpace;
  harleyGateMap.anisotropy = mobile ? 2 : 4;
  const archiveWidth = 3.5;
  const archiveHeight = 4.5;
  const archiveMap = textureLoader.load(archiveArtwork);
  archiveMap.colorSpace = THREE.SRGBColorSpace;
  archiveMap.anisotropy = mobile ? 2 : 4;
  // Crop toward the upper part of the portrait to keep both faces in view.
  archiveMap.repeat.y = (1080 / 1920) / ((archiveWidth - .11) / (archiveHeight - .11));
  archiveMap.offset.y = 1 - archiveMap.repeat.y;
  const stainMap = floorStainTexture();
  const paintMaps = { laugh: graffitiTexture("laugh"), harley: graffitiTexture("harley") };
  const wantedMaterial = new THREE.MeshBasicMaterial({ map: wantedMap, toneMapped: false, side: THREE.DoubleSide });
  const harleyGateMaterial = new THREE.MeshBasicMaterial({ map: harleyGateMap, toneMapped: false, side: THREE.DoubleSide });
  const paintMaterials = {
    laugh: new THREE.MeshBasicMaterial({ map: paintMaps.laugh, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
    harley: new THREE.MeshBasicMaterial({ map: paintMaps.harley, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
  };
  materials.push(wantedMaterial, harleyGateMaterial, paintMaterials.laugh, paintMaterials.harley);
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
  const oldLantern = (x: number, y: number, z: number, wallSide = 0, broken = false) => {
    if (wallSide) box(x + wallSide * .36, y + .45, z, .75, .1, .16, iron);
    box(x, y, z, .55, .78, .5, broken ? deadLamp : lampMaterial);
    for (const dx of [-.31, .31]) for (const dz of [-.29, .29]) box(x + dx, y, z + dz, .045, .86, .045, iron);
    box(x, y + .46, z, .79, .13, .72, iron);
    const base = box(x, y - .46, z, .72, .13, .65, iron);
    if (broken) {
      base.rotation.z = wallSide * .28;
      const glassShard = box(x + wallSide * .17, y - .2, z + .33, .28, .45, .025, deadLamp);
      glassShard.rotation.z = wallSide * .32;
    }
    const capGeometry = new THREE.ConeGeometry(.57, .34, 4);
    geometries.push(capGeometry);
    const cap = new THREE.Mesh(capGeometry, iron);
    cap.position.set(x, y + .7, z); cap.rotation.y = Math.PI / 4;
    scene.add(cap);
    cylinder(x, y + .91, z, .035, .16, brass);
  };
  const muralMaterials = Object.fromEntries(Object.entries(muralMaps).map(([name, map]) => [name,
    new THREE.MeshBasicMaterial({ map, color: 0xbfc6b5, transparent: true, alphaTest: .04, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })
  ])) as Record<keyof typeof muralMaps, THREE.MeshBasicMaterial>;
  materials.push(...Object.values(muralMaterials));
  const floorMaskMaterials = floorMaskMaps.map(map => new THREE.MeshBasicMaterial({ map, color: 0xffffff, transparent: true, alphaTest: .06, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  const floorMaskShadow = new THREE.MeshBasicMaterial({ color: 0x070a09, transparent: true, opacity: .34, depthWrite: false });
  materials.push(...floorMaskMaterials, floorMaskShadow);
  const mountMural = (kind: keyof typeof muralMaps, x: number, y: number, z: number, width: number, height: number, rotation: number) => {
    const geometry = new THREE.PlaneGeometry(width, height);
    geometries.push(geometry);
    const painting = new THREE.Mesh(geometry, muralMaterials[kind]);
    painting.position.set(x, y, z);
    painting.rotation.y = rotation;
    painting.renderOrder = 2;
    scene.add(painting);
  };
  const droppedMask = (index: number, x: number, z: number, angle: number, width: number, height: number) => {
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.rotation.y = angle;
    scene.add(group);
    const shadowGeometry = new THREE.CircleGeometry(1, 24);
    geometries.push(shadowGeometry);
    const shadow = new THREE.Mesh(shadowGeometry, floorMaskShadow);
    shadow.rotation.x = -Math.PI / 2;
    shadow.scale.set(width * .48, height * .48, 1);
    shadow.position.y = .133;
    group.add(shadow);
    const geometry = new THREE.PlaneGeometry(width, height);
    geometries.push(geometry);
    const mask = new THREE.Mesh(geometry, floorMaskMaterials[index]);
    mask.rotation.x = -Math.PI / 2;
    mask.position.y = .16;
    mask.renderOrder = 3;
    group.add(mask);
  };
  const wallDecal = (map: THREE.Material, x: number, y: number, z: number, w: number, h: number) => {
    const geometry = new THREE.PlaneGeometry(w, h);
    geometries.push(geometry);
    const mesh = new THREE.Mesh(geometry, map);
    mesh.position.set(x, y, z);
    scene.add(mesh);
  };
  const archiveFrame = (x: number, y: number, z: number, width: number, height: number, map: THREE.Texture, side = 0) => {
    const frame = new THREE.Group();
    frame.position.set(x, y, z);
    frame.rotation.y = side === -1 ? Math.PI / 2 : side === 1 ? -Math.PI / 2 : 0;
    scene.add(frame);
    box(0, 0, -.09, width + .2, height + .2, .15, iron, frame);
    box(0, 0, .005, width + .07, height + .07, .05, brass, frame);
    box(0, 0, .037, width, height, .025, corridorTrim, frame);
    const geometry = new THREE.PlaneGeometry(width - .11, height - .11);
    const material = new THREE.MeshBasicMaterial({ map, color: 0xcfc1a5, side: THREE.DoubleSide, toneMapped: false });
    geometries.push(geometry); materials.push(material);
    const portrait = new THREE.Mesh(geometry, material);
    portrait.position.z = .058;
    frame.add(portrait);
    return frame;
  };
  const ivyMap = textureLoader.load("/asylum-ivy-original.png");
  ivyMap.colorSpace = THREE.SRGBColorSpace;
  ivyMap.anisotropy = mobile ? 2 : 4;
  const crackMap = crackDecalTexture();
  const windowCrackMap = crackDecalTexture();
  const ivyMaterial = new THREE.MeshBasicMaterial({ map: ivyMap, transparent: true, alphaTest: .06, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const crackMaterial = new THREE.MeshBasicMaterial({ map: crackMap, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const windowCrackMaterial = new THREE.MeshBasicMaterial({ map: windowCrackMap, transparent: true, opacity: .85, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  materials.push(ivyMaterial, crackMaterial, windowCrackMaterial);
  const vinePatch = (x: number, y: number, z: number, scale: number) => {
    const geometry = new THREE.PlaneGeometry(3.35 * scale, 5.1 * scale);
    geometries.push(geometry);
    const ivy = new THREE.Mesh(geometry, ivyMaterial);
    ivy.position.set(x, y - 2.25 * scale, z + .12);
    ivy.rotation.z = x < 0 ? -.08 : .1;
    scene.add(ivy);
  };
  const sideVinePatch = (side: number, y: number, z: number, scale: number) => {
    const geometry = new THREE.PlaneGeometry(3.35 * scale, 5.1 * scale);
    geometries.push(geometry);
    const ivy = new THREE.Mesh(geometry, ivyMaterial);
    ivy.position.set(side * 8.38, y - 2.25 * scale, z);
    ivy.rotation.y = -side * Math.PI / 2;
    ivy.rotation.z = side * .09;
    scene.add(ivy);
  };
  const wallDamage = (x: number, y: number, z: number, scale: number) => {
    const geometry = new THREE.PlaneGeometry(2.8 * scale, 3.3 * scale);
    geometries.push(geometry);
    const cracks = new THREE.Mesh(geometry, crackMaterial);
    cracks.position.set(x, y, z + .04);
    cracks.rotation.z = x < 0 ? .15 : -.12;
    scene.add(cracks);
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
  const window = (x: number, y: number, z: number, cracked = false) => {
    box(x, y, z, 1.22, 2.22, .14, glass);
    if (cracked) {
      wallDecal(windowCrackMaterial, x, y, z + .12, 1.18, 2.1);
      const stoneGeometry = new THREE.IcosahedronGeometry(.17, 1);
      geometries.push(stoneGeometry);
      const lodgedStone = new THREE.Mesh(stoneGeometry, corridorTrim);
      lodgedStone.position.set(x + .1, y + .12, z + .31);
      scene.add(lodgedStone);
    }
    box(x - .67, y, z + .16, .18, 2.46, .3, facadeTrim);
    box(x + .67, y, z + .16, .18, 2.46, .3, facadeTrim);
    box(x, y - 1.18, z + .17, 1.56, .2, .36, facadeTrim);
    box(x, y + 1.2, z + .17, 1.52, .2, .34, facadeTrim);
    box(x, y, z + .2, .11, 2.1, .13, iron);
    box(x, y + .1, z + .2, 1.2, .1, .13, iron);
    arch(x, y + 1.22, z + .18, 1.52, .55, facadeTrim);
  };

  // The exterior is an actual group of volumes. Its central arch remains open for the camera.
  const groundDepth = 104;
  const ground = box(0, -.28, -20, 82, .56, groundDepth, exteriorGround);
  const pathCenters = [-3.8, -.95, 2.15];
  for (let z = 25; z >= -17; z -= 3.1) {
    for (const x of pathCenters) {
      box(x + Math.sin(z + x) * .2, .045, z, 2.4, .09, 2.55, floorMaterial);
    }
  }
  const foregroundGeometry = new THREE.BoxGeometry(2.4, .09, 2.55);
  const foregroundRows = 12;
  const foregroundPath = new THREE.InstancedMesh(foregroundGeometry, floorMaterial, foregroundRows * pathCenters.length);
  const slab = new THREE.Matrix4();
  for (let row = 0; row < foregroundRows; row++) {
    const z = 25 + (row + 1) * 3.1;
    pathCenters.forEach((x, column) => {
      slab.makeTranslation(x + Math.sin(z + x) * .2, .045, z);
      foregroundPath.setMatrixAt(row * pathCenters.length + column, slab);
    });
  }
  foregroundPath.visible = false;
  scene.add(foregroundPath);
  geometries.push(foregroundGeometry);
  const setForeground = (narrow: boolean) => {
    // Extend toward the portrait camera and keep the rear edge and stone scale fixed.
    const extension = narrow ? 78 : 0;
    ground.position.z = -20 + extension / 2;
    ground.scale.z = 1 + extension / groundDepth;
    groundMap.repeat.y = 24 * ground.scale.z;
    foregroundPath.visible = narrow;
  };
  // A fallen case card sits just beside the approach path.
  const casePaper = new THREE.MeshBasicMaterial({ color: 0xc4b894, side: THREE.DoubleSide });
  const caseInk = new THREE.MeshBasicMaterial({ color: 0x802336, side: THREE.DoubleSide });
  materials.push(casePaper, caseInk);
  const fallenCard = box(3.9, .14, 25.2, .85, .025, 1.2, casePaper);
  fallenCard.rotation.y = -.27;
  const cardDiamond = new THREE.Mesh(new THREE.PlaneGeometry(.36, .36), caseInk);
  geometries.push(cardDiamond.geometry);
  cardDiamond.rotation.set(-Math.PI / 2, 0, Math.PI / 4 - .27);
  cardDiamond.position.set(3.9, .16, 25.2);
  scene.add(cardDiamond);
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
    window(x, 7.5, Math.abs(x) > 12 ? -24.78 : -20.79, x === 10.3);
  }
  for (const y of [2.2, 6.7, 10.8]) {
    box(-17, y, -24.38, 13.4, .2, .45, facadeTrim);
    box(17, y, -24.38, 13.4, .2, .45, facadeTrim);
  }
  // Overgrowth and exposed dark gaps make the abandoned facade feel inhabited by time.
  for (const [x, y, z, size] of [[-25, 10.7, -24.12, 1.35], [-10.6, 10.5, -20.53, 1.5], [12.4, 10.5, -24.1, 1.5], [25.7, 13.9, -24.1, 1.1]] as const) {
    vinePatch(x, y, z, size);
  }
  wallDamage(-19.7, 8.8, -24.12, 1.25);
  wallDamage(16.2, 9.1, -24.12, 1.1);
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
  // Three convex porcelain masks sit on the masonry above the open doorway.
  for (const [index, x] of [-2.15, 0, 2.15].entries()) {
    const y = index === 1 ? 11.95 : 11.75;
    const backingGeometry = new THREE.SphereGeometry(1, 16, 12);
    geometries.push(backingGeometry);
    const backing = new THREE.Mesh(backingGeometry, doorMaskBacking);
    backing.scale.set(.89, 1.23, .15);
    backing.position.set(x, y, -20.84);
    scene.add(backing);

    const maskGeometry = new THREE.PlaneGeometry(2.05, 2.8, 16, 16);
    const vertices = maskGeometry.attributes.position as THREE.BufferAttribute;
    for (let vertex = 0; vertex < vertices.count; vertex++) {
      const horizontal = vertices.getX(vertex) / 1.025;
      const vertical = vertices.getY(vertex) / 1.4;
      vertices.setZ(vertex, .23 * Math.max(0, 1 - horizontal * horizontal) * (1 - .35 * vertical * vertical));
    }
    maskGeometry.computeVertexNormals();
    geometries.push(maskGeometry);
    const mask = new THREE.Mesh(maskGeometry, doorMaskMaterials[index]);
    mask.position.set(x, y, -20.68);
    mask.rotation.y = (index - 1) * .09;
    mask.castShadow = true;
    scene.add(mask);
  }

  // A real wrought-iron gate occupies the foreground and opens during the scroll.
  const leaves: THREE.Group[] = [];
  for (const side of [-1, 1]) {
    // Masonry flanks the gateposts and returns toward the existing facade.
    box(side * 15.45, 3.25, 11, 15.2, 6.5, 1.5, facade);
    box(side * 15.45, 6.6, 11, 15.7, .35, 1.9, stone);
    vinePatch(side * 19.5, 6.3, 11.83, 1.35);
    wallDamage(side * 20.8, 4.8, 11.86, .95);
    box(side * 22.8, 3.6, 11, 1.25, 7.2, 2, facadeTrim);
    box(side * 22.8, 7.3, 11, 1.6, .45, 2.3, stone);
    box(side * 7.9, 2.55, -4.75, 1.5, 5.1, 30, facade);
    box(side * 7.9, 5.2, -4.75, 1.8, .3, 30.4, stone);
    for (const z of [3, -5, -13]) box(side * 7.9, 2.7, z, 1.8, 5.4, 1.1, facadeTrim);
    box(side * 7.15, 4.15, 11, 1.3, 8.3, 1.4, facade);
    box(side * 7.15, 8.55, 11, 1.7, .6, 1.7, trim);
    box(side * 7.15, 9.25, 11, 1.1, .95, 1.1, facade);
    oldLantern(side * 7.15, 5.95, 12.02);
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
  box(12.15, 3.4, 11.79, 3.5, 5.35, .11, iron);
  wallDecal(harleyGateMaterial, 12.15, 3.4, 11.87, 3.32, 5.17);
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
  // A second lower rail gives the lettering the framed underside of the reference gate.
  const lowerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-7, 6.15, 11.84), new THREE.Vector3(-4, 8.25, 11.84),
    new THREE.Vector3(0, 9.25, 11.84), new THREE.Vector3(4, 8.25, 11.84),
    new THREE.Vector3(7, 6.15, 11.84),
  ]);
  const lowerGeometry = new THREE.TubeGeometry(lowerCurve, 40, .12, 6, false);
  geometries.push(lowerGeometry); scene.add(new THREE.Mesh(lowerGeometry, iron));
  const archOutline = [...curve.getPoints(32), ...lowerCurve.getPoints(32).reverse()];
  const signBackingGeometry = new THREE.ShapeGeometry(new THREE.Shape(archOutline.map(({ x, y }) => new THREE.Vector2(x, y))));
  const signBackingMaterial = new THREE.MeshBasicMaterial({ color: 0x171d1c, side: THREE.DoubleSide, toneMapped: false });
  geometries.push(signBackingGeometry);
  materials.push(signBackingMaterial);
  const signBacking = new THREE.Mesh(signBackingGeometry, signBackingMaterial);
  signBacking.position.z = 11.90;
  scene.add(signBacking);
  const signGeometry = new THREE.PlaneGeometry(14, 5.8);
  const signMaterial = new THREE.MeshBasicMaterial({ map: gateLetters, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  geometries.push(signGeometry);
  materials.push(signMaterial);
  const sign = new THREE.Mesh(signGeometry, signMaterial);
  sign.position.set(0, 9.2, 12.02);
  scene.add(sign);

  // The walk-through hall uses open, pointed stone arches so the far hall stays visible.
  box(0, .06, -58, 18, .12, 72, tiles);
  box(0, 11.2, -64, 18.2, .45, 60, corridorStone);
  box(0, 5.5, -94, 18.2, 11, .6, corridorStone);
  box(0, 4.45, -93.5, 8.8, 8.9, .22, iron);
  // One continuous aged surface runs behind every file on each side of the hall.
  for (const side of [-1, 1]) {
    const geometry = new THREE.PlaneGeometry(56, 9.15);
    geometries.push(geometry);
    const panel = new THREE.Mesh(geometry, hallStone);
    panel.position.set(side * 8.43, 4.6, -64.5);
    panel.rotation.y = -side * Math.PI / 2;
    scene.add(panel);
  }
  wallDamage(-8.4, 6.25, -93.02, .82);
  wallDamage(8.4, 4.9, -93.02, .72);
  sideVinePatch(-1, 11.1, -49, .82);
  sideVinePatch(1, 11.1, -73, .76);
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
      const brokenLantern = (side === 1 && z === -53) || (side === -1 && z === -69) || (side === 1 && z === -77);
      oldLantern(side * 7.35, 6.55, z, side, brokenLantern);
      if (!mobile && !brokenLantern && (z === -37 || z === -53 || z === -69 || z === -85)) {
        const wallLight = new THREE.PointLight(0xffbb76, 5, 12, 2);
        wallLight.position.set(side * 7.1, 6.45, z);
        scene.add(wallLight);
      }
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
  // The first open bays are visible from the mobile hall camera and carry the character paintings.
  mountMural("joker", -8.34, 4.35, -49, 5.9, 4.43, Math.PI / 2);
  mountMural("harley", 8.34, 4.35, -49, 5.9, 4.43, -Math.PI / 2);
  mountMural("drip", -6.15, 5.05, -93.07, 3.3, 4.1, 0);
  archiveFrame(8.31, 4.55, -81, archiveWidth, archiveHeight, archiveMap, 1);
  droppedMask(0, -3.15, -53, -.45, 2.25, 2.45);
  const stainMaterial = new THREE.MeshBasicMaterial({ map: stainMap, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  materials.push(stainMaterial);
  for (const [x, z, width, angle] of [[-5.2, -45, 3.7, .45], [1.7, -48, 4.2, -.25], [3.4, -59, 3.3, -.8], [-5.25, -75, 3.7, .2], [1.5, -85, 4.1, -.35]] as const) {
    const geometry = new THREE.PlaneGeometry(width, width * .75);
    geometries.push(geometry);
    const stain = new THREE.Mesh(geometry, stainMaterial);
    stain.rotation.set(-Math.PI / 2, 0, angle);
    stain.position.set(x, .147, z);
    stain.renderOrder = 2;
    scene.add(stain);
  }
  // One original mask hangs on a fine wire below the rafters.
  cylinder(4.8, 9.65, -59, .025, 2.1, iron);
  const hangingMask = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 2.45), floorMaskMaterials[1]);
  geometries.push(hangingMask.geometry);
  hangingMask.position.set(4.8, 7.55, -59);
  hangingMask.rotation.set(-.14, -.25, .08);
  scene.add(hangingMask);
  for (const z of [-49, -65, -81]) {
    // Old iron candle rings echo the original asylum's lantern light.
    const damaged = z === -65;
    const suspension = cylinder(0, 10.08, z, .035, 2.05, iron);
    if (damaged) suspension.rotation.z = .16;
    const ringGeometry = new THREE.TorusGeometry(1.13, .065, 6, 24, damaged ? Math.PI * 1.65 : Math.PI * 2);
    geometries.push(ringGeometry);
    const ring = new THREE.Mesh(ringGeometry, iron);
    ring.position.set(damaged ? .18 : 0, damaged ? 8.72 : 8.92, z);
    ring.rotation.set(Math.PI / 2 + (damaged ? .24 : 0), 0, damaged ? -.2 : 0);
    scene.add(ring);
    for (const angle of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
      if (damaged && angle === Math.PI / 2) continue;
      const x = Math.cos(angle) * 1.1, depth = z + Math.sin(angle) * 1.1;
      cylinder(x, damaged ? 8.78 : 8.98, depth, .17, .07, damaged ? corridorTrim : brass);
      const candle = cylinder(x, damaged ? 8.94 : 9.2, depth, .075, damaged ? .18 : .35, damaged ? deadLamp : lampMaterial);
      if (damaged) candle.rotation.z = angle === 0 ? .28 : -.18;
    }
    if (!damaged) {
      const light = new THREE.PointLight(0xffb36c, mobile ? 7 : 12, 20, 1.8);
      light.position.set(0, 8.75, z); scene.add(light);
    }
  }
  // Brass floor inlays and a pair of old institutional benches.
  for (const x of [-2.1, 2.1]) box(x, .14, -64, .045, .025, 57, brass);
  for (const side of [-1, 1]) {
    box(side * 6.3, .95, -39, 1.3, .16, 3.4, panelling);
    box(side * 6.8, 1.65, -39, .14, 1.4, 3.4, panelling);
    for (const z of [-40.3, -37.7]) box(side * 6.3, .45, z, .9, .9, .16, iron);
  }
  galleryEvents.forEach((event, index) => {
    const ahead = index === 0;
    const side = index % 2 === 1 ? -1 : 1;
    const z = ahead ? -92.87 : -57 - Math.floor((index - 1) / 2) * 8;
    const frame = new THREE.Group();
    frame.position.set(ahead ? 0 : side * 8.36, ahead ? 4.65 : 4, z);
    frame.rotation.y = ahead ? 0 : side === -1 ? Math.PI / 2 : -Math.PI / 2;
    scene.add(frame);
    box(0, 0, -.15, ahead ? 8.4 : 3.9, ahead ? 8.1 : 5.15, .2, iron, frame);
    box(0, 0, -.025, ahead ? 7.75 : 3.6, ahead ? 7.55 : 4.85, .06, clockRim, frame);
    const texture = posterTexture(event, index);
    posterTextures.push(texture);
    const geometry = new THREE.PlaneGeometry(ahead ? 6.8 : 3.42, ahead ? 7.08 : 4.67);
    const material = new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide, toneMapped: false });
    geometries.push(geometry);
    materials.push(material);
    const poster = new THREE.Mesh(geometry, material);
    poster.position.z = .03;
    poster.userData.eventIndex = index;
    frame.add(poster);
    posterMeshes.push(poster);
    box(0, ahead ? 3.93 : 2.52, .03, ahead ? 8.55 : 4.1, .12, .22, facadeTrim, frame);
    box(0, ahead ? -3.93 : -2.52, .03, ahead ? 8.55 : 4.1, .12, .22, facadeTrim, frame);
    if (ahead) {
      for (const side of [-1, 1]) {
        box(side * 3.87, 0, .07, .16, 7.85, .15, brass, frame);
        for (const y of [-3.7, 3.7]) box(side * 3.87, y, .16, .36, .36, .12, clockRim, frame);
      }
      box(0, 4.18, .07, 4.55, .82, .18, iron, frame);
      const plaqueTexture = mainEventPlaqueTexture();
      posterTextures.push(plaqueTexture);
      const plaqueGeometry = new THREE.PlaneGeometry(4.3, .7);
      const plaqueMaterial = new THREE.MeshBasicMaterial({ map: plaqueTexture, side: THREE.DoubleSide, toneMapped: false });
      geometries.push(plaqueGeometry); materials.push(plaqueMaterial);
      const plaque = new THREE.Mesh(plaqueGeometry, plaqueMaterial);
      plaque.position.set(0, 4.18, .18);
      frame.add(plaque);
    }
  });
  // A physical wall frame previews the programme; the accessible full schedule stays below.
  const scheduleTexture = scheduleBoardTexture();
  posterTextures.push(scheduleTexture);
  const scheduleFrame = new THREE.Group();
  scheduleFrame.position.set(-8.35, 4.35, -81);
  scheduleFrame.rotation.y = Math.PI / 2;
  scene.add(scheduleFrame);
  box(0, 0, -.12, 4.7, 5.9, .18, iron, scheduleFrame);
  box(0, 0, -.015, 4.47, 5.67, .08, clockRim, scheduleFrame);
  const scheduleGeometry = new THREE.PlaneGeometry(4.24, 5.44);
  const scheduleMaterial = new THREE.MeshBasicMaterial({ map: scheduleTexture, side: THREE.DoubleSide, toneMapped: false });
  geometries.push(scheduleGeometry); materials.push(scheduleMaterial);
  const scheduleBoard = new THREE.Mesh(scheduleGeometry, scheduleMaterial);
  scheduleBoard.position.z = .04; scheduleFrame.add(scheduleBoard);
  // Displaced stones and fallen plaster sit along the edges of the walking route.
  for (let i = 0; i < 48; i++) {
    const side = i % 2 ? -1 : 1;
    const z = i < 30 ? 8 - i * 1.75 : -42 - (i - 30) * 2.8;
    const x = side * (i < 30 ? 5.2 + (i % 3) * .65 : 6.7 + (i % 3) * .25);
    const stoneChip = box(x, .14, z, .12 + (i % 5) * .055, .08 + (i % 4) * .025, .18 + (i % 3) * .08, i % 4 ? corridorTrim : facade);
    stoneChip.rotation.y = i * .67;
  }
  if (!mobile) {
    for (let z = -30; z >= -86; z -= 4) {
      for (const x of [-6, -3, 0, 3, 6]) {
        box(x, .13, z, .035, .02, 3.5, trim);
      }
    }
  }

  return { leaves, posterMeshes, scheduleBoard, setForeground, dispose: () => { foregroundPath.dispose(); stoneMap.dispose(); hallStoneMap.dispose(); roofMap.dispose(); groundMap.dispose(); wallMap.dispose(); tileMap.dispose(); Object.values(muralMaps).forEach(texture => texture.dispose()); floorMaskMaps.forEach(texture => texture.dispose()); doorMaskMaps.forEach(texture => texture.dispose()); wantedMap.dispose(); harleyGateMap.dispose(); archiveMap.dispose(); stainMap.dispose(); paintMaps.laugh.dispose(); paintMaps.harley.dispose(); gateLetters.dispose(); ivyMap.dispose(); crackMap.dispose(); windowCrackMap.dispose(); posterTextures.forEach(texture => texture.dispose()); geometries.forEach(geometry => geometry.dispose()); materials.forEach(material => material.dispose()); } };
}

export function AsylumScene({ hallView, hallPoster, onViewChange, onPosterChange, onPosterSelect, onWalk }: AsylumSceneProps) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const gallery = useRef({ hallView, hallPoster, onViewChange, onPosterChange, onPosterSelect, onWalk });
  gallery.current = { hallView, hallPoster, onViewChange, onPosterChange, onPosterSelect, onWalk };
  useGSAP(() => {
    const element = host.current;
    const journey = element?.closest<HTMLDivElement>(".asylum-journey");
    const hall = journey?.querySelector<HTMLElement>("#hall");
    const surface = canvas.current;
    if (!journey || !hall || !element || !surface || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const narrowLayout = matchMedia("(max-width: 760px)");
    const mobile = narrowLayout.matches;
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
    const loadingManager = new THREE.LoadingManager();
    let texturesLoaded = false;
    let sceneReadySent = false;
    const model = makeAsylum(scene, mobile, loadingManager);
    const current = new THREE.Vector3();
    const target = new THREE.Vector3();
    const start = new THREE.Vector3();
    const end = new THREE.Vector3();
    const lookStart = new THREE.Vector3();
    const lookEnd = new THREE.Vector3();
    let disposed = false;
    const posterPose = (index: number) => {
      const side = index % 2 === 1 ? -1 : 1;
      const depth = Math.floor((index - 1) / 2);
      const x = -side * (narrowLayout.matches ? 3.1 : .7);
      return { x, z: -55.5 - depth * 8, yaw: -side * Math.atan2(8.36 + Math.abs(x), 1.5) };
    };
    const viewMotion = posterPose(gallery.current.hallPoster || 1);
    const state = { progress: 0, hallProgress: 0 };
    let lastScrollAt = 0;
    let hasCameraPose = false;
    const previousCamera = new THREE.Vector3();
    const wallRoute = (view: HallView) => galleryEvents.map((_, index) => index).filter(index => index > 0 && index % 2 === (view === "right" ? 0 : 1));
    const wallWalkEnd = .84;
    const galleryPose = () => {
      const view = gallery.current.hallView;
      if (view === "ahead") return { x: 0, z: -43 - state.hallProgress * 40, yaw: 0 };
      const route = wallRoute(view);
      return posterPose(route[Math.min(route.length - 1, Math.floor(state.hallProgress / (wallWalkEnd / route.length)))]);
    };
    let reportedPoster = gallery.current.hallPoster;
    const reportPoster = () => {
      if (gallery.current.hallView === "ahead") return;
      const route = wallRoute(gallery.current.hallView);
      // The label follows the damped camera, not the faster raw scroll progress.
      const index = route.reduce((nearest, candidate) =>
        Math.abs(posterPose(candidate).z - viewMotion.z) < Math.abs(posterPose(nearest).z - viewMotion.z) ? candidate : nearest,
      route[0]);
      if (index !== reportedPoster) { reportedPoster = index; gallery.current.onPosterChange(index); }
    };
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const render = () => {
      if (disposed || document.hidden) return;
      renderer.render(scene, camera);
      if (texturesLoaded && !sceneReadySent) {
        sceneReadySent = true;
        document.documentElement.dataset.envi9SceneReady = "true";
        window.dispatchEvent(new Event("envi9-scene-ready"));
      }
    };
    loadingManager.onLoad = () => { texturesLoaded = true; render(); };
    const setCamera = (progress: number, walking = false) => {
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
      if (narrowLayout.matches && gallery.current.hallView === "ahead") direction.y = 1.35;
      target.lerp(current.clone().add(direction), galleryWeight);
      if (hasCameraPose && walking) {
        const travel = previousCamera.distanceTo(current);
        if (travel > .001 && travel < 12) gallery.current.onWalk(travel);
      }
      camera.position.copy(current);
      previousCamera.copy(current);
      hasCameraPose = true;
      camera.lookAt(target);
      const posterActive = progress > .98;
      surface.tabIndex = posterActive ? 0 : -1;
      element.setAttribute("aria-hidden", posterActive ? "false" : "true");
      surface.setAttribute("role", "button");
      surface.setAttribute("aria-label", `Open ${galleryEvents[gallery.current.hallView === "ahead" ? 0 : gallery.current.hallPoster].title} event details`);
      render();
    };
    const resize = () => {
      const narrow = narrowLayout.matches;
      path = narrow ? mobileStops : stops;
      model.setForeground(narrow);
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
        setCamera(state.progress, performance.now() - lastScrollAt < 300);
      }
      reportPoster();
    };
    gsap.ticker.add(tick);
    let swipeStart: { x: number; y: number } | null = null;
    let ignoreClickUntil = 0;
    const startSwipe = (event: TouchEvent) => {
      swipeStart = state.progress >= .98 && event.touches.length === 1
        ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
        : null;
    };
    const endSwipe = (event: TouchEvent) => {
      if (!swipeStart || !event.changedTouches.length) return;
      const dx = event.changedTouches[0].clientX - swipeStart.x;
      const dy = event.changedTouches[0].clientY - swipeStart.y;
      swipeStart = null;
      // Native vertical touch scrolling continues to move the camera down the hall.
      if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
      const views: HallView[] = ["left", "ahead", "right"];
      const index = views.indexOf(gallery.current.hallView);
      const next = views[Math.max(0, Math.min(views.length - 1, index + (dx < 0 ? 1 : -1)))];
      ignoreClickUntil = performance.now() + 450;
      if (next !== gallery.current.hallView) gallery.current.onViewChange(next);
    };
    const cancelSwipe = () => { swipeStart = null; };
    const turnWithArrow = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || !["ArrowLeft", "ArrowUp", "ArrowRight"].includes(event.key)) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (document.querySelector('dialog[open], [role="dialog"]')) return;
      if (event.key === "ArrowUp" && event.target !== surface) return;
      if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
      const bounds = hall.getBoundingClientRect();
      const midpoint = window.innerHeight / 2;
      if (state.progress < .98 || bounds.top > midpoint || bounds.bottom <= midpoint) return;
      event.preventDefault();
      gallery.current.onViewChange(event.key === "ArrowLeft" ? "left" : event.key === "ArrowRight" ? "right" : "ahead");
    };
    const selectPoster = (event: MouseEvent) => {
      if (state.progress < .98 || performance.now() < ignoreClickUntil) return;
      const bounds = surface.getBoundingClientRect();
      pointer.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -((event.clientY - bounds.top) / bounds.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects([...model.posterMeshes, model.scheduleBoard], false)[0];
      if (hit?.object === model.scheduleBoard) document.querySelector<HTMLAnchorElement>(".hall-schedule-link")?.click();
      else if (hit) gallery.current.onPosterSelect(galleryEvents[hit.object.userData.eventIndex as number]);
    };
    const openFocusedPoster = (event: KeyboardEvent) => {
      if (state.progress > .98 && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        gallery.current.onPosterSelect(galleryEvents[gallery.current.hallView === "ahead" ? 0 : gallery.current.hallPoster]);
      }
    };
    surface.addEventListener("click", selectPoster);
    surface.addEventListener("keydown", openFocusedPoster);
    surface.addEventListener("touchstart", startSwipe, { passive: true });
    surface.addEventListener("touchend", endSwipe, { passive: true });
    surface.addEventListener("touchcancel", cancelSwipe, { passive: true });
    window.addEventListener("keydown", turnWithArrow);
    const timeline = gsap.timeline({
      scrollTrigger: { trigger: journey, start: "top top", endTrigger: hall, end: "top top", scrub: 1, invalidateOnRefresh: true,
        onUpdate: () => { lastScrollAt = performance.now(); } },
      onUpdate: () => { setCamera(state.progress, performance.now() - lastScrollAt < 300); },
    });
    timeline.to(state, { progress: 1, duration: 1, ease: "none" }, 0)
      .to(model.leaves[0].rotation, { y: -1.05, duration: .24, ease: "power2.inOut" }, .21)
      .to(model.leaves[1].rotation, { y: 1.05, duration: .24, ease: "power2.inOut" }, .21);
    ScrollTrigger.create({
      trigger: hall, start: "top top", end: "bottom bottom", invalidateOnRefresh: true,
      onUpdate: self => {
        lastScrollAt = performance.now();
        state.hallProgress = self.progress;
        reportPoster();
        setCamera(state.progress, true);
      },
    });
    setCamera(0);

    return () => {
      disposed = true;
      observer.disconnect();
      gsap.ticker.remove(tick);
      surface.removeEventListener("click", selectPoster);
      surface.removeEventListener("keydown", openFocusedPoster);
      surface.removeEventListener("touchstart", startSwipe);
      surface.removeEventListener("touchend", endSwipe);
      surface.removeEventListener("touchcancel", cancelSwipe);
      window.removeEventListener("keydown", turnWithArrow);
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
