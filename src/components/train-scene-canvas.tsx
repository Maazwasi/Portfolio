"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  CAMERA_KEYFRAMES,
  CAR_CENTERS,
  computeDoorAmount,
  measureAnchorScrollMarks,
  scrollYToTimelineU,
} from "@/lib/train-scroll";

interface CarMetadata {
  code: string;
  label: string;
  accent: string;
}

const CAR_META: CarMetadata[] = [
  { code: "CAR 01", label: "ABOUT ME", accent: "#D9541E" },
  { code: "CAR 02", label: "MY PROJECTS", accent: "#D9541E" },
  { code: "CAR 03", label: "CONTACT US", accent: "#D9541E" },
];

function createLedBoardTexture(code: string, label: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#111111";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

    ctx.fillStyle = accent;
    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.fillText(code, 28, 46);

    ctx.fillStyle = "#F3EEE3";
    ctx.font = '800 42px "Cinzel", "Archivo", Georgia, serif';
    ctx.fillText(label, 28, 100);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Procedural weathered grey stone masonry texture for the Glenfinnan Viaduct & Castle.
 */
function createGreyStoneTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#7a7e84";
    ctx.fillRect(0, 0, 256, 256);

    const rows = 8;
    const cols = 4;
    const rowH = 256 / rows;
    const colW = 256 / cols;

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (colW * 0.5);
      for (let c = -1; c <= cols; c++) {
        const shade = 114 + ((r * 17 + c * 31) % 30);
        ctx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 6})`;
        ctx.fillRect(c * colW + offset + 2, r * rowH + 2, colW - 4, rowH - 4);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function TrainSceneCanvas({
  onTimelineChange,
}: {
  onTimelineChange?: (u: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const callbackRef = useRef(onTimelineChange);
  callbackRef.current = onTimelineChange;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#C7D5E0");
    scene.fog = new THREE.FogExp2("#C7D5E0", 0.0036);

    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      320,
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const disposables: Array<{ dispose: () => void }> = [];

    // ============================================================
    // 0. SCOTTISH HIGHLAND TWILIGHT SKY DOME
    // ============================================================
    const skyGeo = new THREE.SphereGeometry(240, 32, 20);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        topColor: { value: new THREE.Color("#6B87A3") },
        midColor: { value: new THREE.Color("#A9BFCF") },
        horizonColor: { value: new THREE.Color("#DCE3E8") },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 midColor;
        uniform vec3 horizonColor;
        varying vec3 vWorldPos;
        void main() {
          float h = clamp((vWorldPos.y + 12.0) / 110.0, 0.0, 1.0);
          vec3 col = mix(horizonColor, midColor, smoothstep(0.0, 0.42, h));
          col = mix(col, topColor, smoothstep(0.38, 1.0, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyDome);
    disposables.push(skyGeo, skyMat);

    // Atmospheric Highland Daylight & Rim Lighting
    const hemiLight = new THREE.HemisphereLight("#eef5fc", "#5d6a75", 1.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight("#fff7e8", 1.5);
    keyLight.position.set(24, 32, 26);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight("#b8cde0", 0.95);
    fillLight.position.set(-40, 16, 20);
    scene.add(fillLight);

    // Textures & Materials
    const greyStoneTex = createGreyStoneTexture();
    const stoneMat = new THREE.MeshStandardMaterial({
      color: "#989ca2",
      map: greyStoneTex,
      roughness: 0.92,
      metalness: 0.05,
    });
    const stoneTrimMat = new THREE.MeshStandardMaterial({
      color: "#72777e",
      roughness: 0.88,
      metalness: 0.08,
    });
    const hillMat = new THREE.MeshStandardMaterial({
      color: "#6b7970",
      roughness: 0.96,
      metalness: 0.02,
    });
    const railMat = new THREE.MeshStandardMaterial({
      color: "#1B1B1B",
      roughness: 0.35,
      metalness: 0.68,
    });
    const hogwartsRedMat = new THREE.MeshStandardMaterial({
      color: "#C23B1B",
      roughness: 0.36,
      metalness: 0.22,
    });
    const creamCoachMat = new THREE.MeshStandardMaterial({
      color: "#FAF5EA",
      roughness: 0.42,
      metalness: 0.06,
    });
    const inkMetalMat = new THREE.MeshStandardMaterial({
      color: "#171717",
      roughness: 0.45,
      metalness: 0.45,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: "#D9541E",
      roughness: 0.3,
      metalness: 0.55,
    });
    const interiorMat = new THREE.MeshStandardMaterial({
      color: "#F3EEE3",
      roughness: 0.72,
      metalness: 0.02,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: "#111111",
      roughness: 0.16,
      metalness: 0.15,
      transparent: true,
      opacity: 0.74,
    });
    const orangeGlowMat = new THREE.MeshBasicMaterial({ color: "#D9541E" });
    const steamMat = new THREE.MeshBasicMaterial({
      color: "#F6F8FA",
      transparent: true,
      opacity: 0.76,
    });

    disposables.push(
      greyStoneTex,
      stoneMat,
      stoneTrimMat,
      hillMat,
      railMat,
      hogwartsRedMat,
      creamCoachMat,
      inkMetalMat,
      brassMat,
      interiorMat,
      glassMat,
      orangeGlowMat,
      steamMat,
    );

    // ============================================================
    // 1. FULL RIVER / BLACK LAKE BELOW THE ENTIRE BRIDGE (y = -11.5)
    // ============================================================
    const WATER_Y = -11.5;
    const waterMat = new THREE.MeshStandardMaterial({
      color: "#3F6477",
      roughness: 0.16,
      metalness: 0.42,
    });
    const fullRiverGeo = new THREE.PlaneGeometry(420, 360);
    const fullRiverMesh = new THREE.Mesh(fullRiverGeo, waterMat);
    fullRiverMesh.rotation.x = -Math.PI / 2;
    fullRiverMesh.position.set(-40, WATER_Y, 0);
    scene.add(fullRiverMesh);

    // Shimmering water ripples across the entire river below the bridge
    const rippleGeo = new THREE.BoxGeometry(3.8, 0.04, 0.24);
    const rippleMat = new THREE.MeshBasicMaterial({
      color: "#E4EFF5",
      transparent: true,
      opacity: 0.48,
    });
    const riverRipples: Array<{ mesh: THREE.Mesh; baseX: number; baseZ: number; phase: number }> = [];
    for (let i = 0; i < 42; i++) {
      const rx = 24 - (i % 14) * 8.5 + (i % 3) * 1.4;
      const rz = 22 - Math.floor(i / 14) * 16 + ((i % 2) * 5 - 2.5);
      const rip = new THREE.Mesh(rippleGeo, rippleMat);
      rip.position.set(rx, WATER_Y + 0.03, rz);
      scene.add(rip);
      riverRipples.push({ mesh: rip, baseX: rx, baseZ: rz, phase: i * 0.55 });
    }
    disposables.push(waterMat, fullRiverGeo, rippleGeo, rippleMat);

    // Wooden Boats with Wizards Sitting Inside & Glowing Lanterns on the River
    const boatWoodMat = new THREE.MeshStandardMaterial({
      color: "#4A2E1B",
      roughness: 0.76,
      metalness: 0.06,
    });
    const robeMat = new THREE.MeshStandardMaterial({
      color: "#111111",
      roughness: 0.7,
      metalness: 0.08,
    });
    const skinMat = new THREE.MeshStandardMaterial({
      color: "#F3EEE3",
      roughness: 0.6,
      metalness: 0.04,
    });
    const boatHullGeo = new THREE.BoxGeometry(1.7, 0.6, 4.3);
    const boatProtrusionGeo = new THREE.ConeGeometry(0.86, 1.35, 4);
    const benchGeo = new THREE.BoxGeometry(1.45, 0.14, 0.52);
    const robeGeo = new THREE.ConeGeometry(0.52, 1.35, 12);
    const scarfGeo = new THREE.TorusGeometry(0.24, 0.065, 8, 14);
    const wizardHeadGeo = new THREE.SphereGeometry(0.26, 12, 12);
    const wizardHatBrimGeo = new THREE.CylinderGeometry(0.5, 0.52, 0.06, 12);
    const wizardHatConeGeo = new THREE.ConeGeometry(0.3, 0.82, 12);
    const oarGeo = new THREE.CylinderGeometry(0.04, 0.04, 2.5, 8);
    const lanternPoleGeo = new THREE.CylinderGeometry(0.035, 0.035, 1.3, 6);
    const boatLanternGeo = new THREE.SphereGeometry(0.18, 10, 10);

    interface BoatRig {
      group: THREE.Group;
      oar: THREE.Mesh;
      baseX: number;
      baseZ: number;
      phase: number;
    }
    const boatRigs: BoatRig[] = [];

    const spawnWizardBoat = (bx: number, bz: number, yaw: number, phase: number) => {
      const boat = new THREE.Group();
      const hull = new THREE.Mesh(boatHullGeo, boatWoodMat);
      hull.position.y = 0.25;
      boat.add(hull);

      const bow = new THREE.Mesh(boatProtrusionGeo, boatWoodMat);
      bow.rotation.x = -Math.PI / 2;
      bow.rotation.z = Math.PI / 4;
      bow.scale.set(1.0, 1.0, 0.45);
      bow.position.set(0, 0.28, -2.7);
      const stern = new THREE.Mesh(boatProtrusionGeo, boatWoodMat);
      stern.rotation.x = Math.PI / 2;
      stern.rotation.z = Math.PI / 4;
      stern.scale.set(1.0, 1.0, 0.45);
      stern.position.set(0, 0.28, 2.7);
      boat.add(bow, stern);

      const bench = new THREE.Mesh(benchGeo, stoneTrimMat);
      bench.position.set(0, 0.5, 0.2);
      boat.add(bench);

      // Sitting Wizard
      const robe = new THREE.Mesh(robeGeo, robeMat);
      robe.position.set(0, 1.12, 0.25);
      const scarf = new THREE.Mesh(scarfGeo, orangeGlowMat);
      scarf.rotation.x = Math.PI / 2;
      scarf.position.set(0, 1.68, 0.25);
      const head = new THREE.Mesh(wizardHeadGeo, skinMat);
      head.position.set(0, 1.92, 0.25);
      const brim = new THREE.Mesh(wizardHatBrimGeo, robeMat);
      brim.position.set(0, 2.12, 0.25);
      const cone = new THREE.Mesh(wizardHatConeGeo, robeMat);
      cone.position.set(0, 2.52, 0.25);
      cone.rotation.z = -0.1;
      boat.add(robe, scarf, head, brim, cone);

      const oar = new THREE.Mesh(oarGeo, boatWoodMat);
      oar.position.set(0.92, 0.52, 0.1);
      oar.rotation.z = 0.62;
      oar.rotation.x = 0.25;
      boat.add(oar);

      const pole = new THREE.Mesh(lanternPoleGeo, inkMetalMat);
      pole.position.set(0, 1.0, -2.25);
      const lantern = new THREE.Mesh(boatLanternGeo, orangeGlowMat);
      lantern.position.set(0, 1.62, -2.3);
      const boatLight = new THREE.PointLight("#D9541E", 3.5, 14, 1.5);
      boatLight.position.set(0, 1.65, -2.3);
      boat.add(pole, lantern, boatLight);

      boat.position.set(bx, WATER_Y + 0.18, bz);
      boat.rotation.y = yaw;
      scene.add(boat);
      boatRigs.push({ group: boat, oar, baseX: bx, baseZ: bz, phase });
    };

    // Place 3 Wizard Boats visibly across the river below the viaduct bridge
    spawnWizardBoat(-14.5, 10.5, 0.3, 0.0);
    spawnWizardBoat(-36.5, 9.2, 0.2, 1.8);
    spawnWizardBoat(-26.0, -10.0, 0.15, 3.4);

    disposables.push(
      boatWoodMat,
      robeMat,
      skinMat,
      boatHullGeo,
      boatProtrusionGeo,
      benchGeo,
      robeGeo,
      scarfGeo,
      wizardHeadGeo,
      wizardHatBrimGeo,
      wizardHatConeGeo,
      oarGeo,
      lanternPoleGeo,
      boatLanternGeo,
    );

    // ============================================================
    // 1B. HOGWARTS CASTLE ON ROCKY CLIFF RISING FROM THE RIVER
    // ============================================================
    const castleGroup = new THREE.Group();
    castleGroup.position.set(-32, WATER_Y, -44);

    const castleStoneMat = new THREE.MeshStandardMaterial({
      color: "#8E9298",
      map: greyStoneTex,
      roughness: 0.9,
      metalness: 0.05,
    });
    const cliffMat = new THREE.MeshStandardMaterial({
      color: "#575B62",
      roughness: 0.96,
      metalness: 0.04,
    });
    const castleRoofMat = new THREE.MeshStandardMaterial({
      color: "#1B1E24",
      roughness: 0.55,
      metalness: 0.25,
    });

    const cragGeo = new THREE.DodecahedronGeometry(9.5, 1);
    [
      [0, 5, 0, 1.9, 0.95, 1.25],
      [-12, 3.5, 3, 1.4, 0.8, 1.15],
      [13, 4, 2, 1.5, 0.82, 1.15],
    ].forEach(([cx, cy, cz, sx, sy, sz]) => {
      const crag = new THREE.Mesh(cragGeo, cliffMat);
      crag.position.set(cx, cy, cz);
      crag.scale.set(sx, sy, sz);
      castleGroup.add(crag);
    });

    const hallGeo = new THREE.BoxGeometry(14, 7.5, 6.5);
    const hall = new THREE.Mesh(hallGeo, castleStoneMat);
    hall.position.set(4, 14.5, 3.5);
    const hallRoofGeo = new THREE.ConeGeometry(5.6, 14.4, 4);
    const hallRoof = new THREE.Mesh(hallRoofGeo, castleRoofMat);
    hallRoof.rotation.z = Math.PI / 2;
    hallRoof.rotation.x = Math.PI / 4;
    hallRoof.position.set(4, 19.6, 3.5);
    castleGroup.add(hall, hallRoof);

    const hallWinGeo = new THREE.BoxGeometry(0.9, 2.8, 0.2);
    [-0.5, 2.5, 5.5, 8.5].forEach((wx) => {
      const win = new THREE.Mesh(hallWinGeo, orangeGlowMat);
      win.position.set(wx, 14.8, 6.82);
      castleGroup.add(win);
    });

    const addCastleTower = (
      tx: number,
      tz: number,
      radius: number,
      height: number,
      spireH: number,
    ) => {
      const bodyGeo = new THREE.CylinderGeometry(radius, radius * 1.08, height, 14);
      const body = new THREE.Mesh(bodyGeo, castleStoneMat);
      body.position.set(tx, 10 + height / 2, tz);

      const spireGeo = new THREE.ConeGeometry(radius * 1.22, spireH, 14);
      const spire = new THREE.Mesh(spireGeo, castleRoofMat);
      spire.position.set(tx, 10 + height + spireH / 2 - 0.2, tz);

      const winGeo = new THREE.BoxGeometry(0.55, 1.15, 0.22);
      const win1 = new THREE.Mesh(winGeo, orangeGlowMat);
      win1.position.set(tx, 10 + height * 0.75, tz + radius + 0.05);
      const win2 = new THREE.Mesh(winGeo, orangeGlowMat);
      win2.position.set(tx, 10 + height * 0.45, tz + radius + 0.05);

      castleGroup.add(body, spire, win1, win2);
      disposables.push(bodyGeo, spireGeo, winGeo);
    };

    addCastleTower(-5.5, 0, 3.3, 18, 8.5);
    addCastleTower(-12.0, 2.2, 2.2, 14, 6.8);
    addCastleTower(1.5, -2.5, 2.6, 22, 9.5);
    addCastleTower(11.5, 1.5, 2.3, 15, 7.2);
    addCastleTower(16.0, -1.5, 1.8, 12, 5.8);
    addCastleTower(-16.5, -1.0, 1.7, 11, 5.4);

    const wallGeo = new THREE.BoxGeometry(30, 6.5, 3.2);
    const wall = new THREE.Mesh(wallGeo, castleStoneMat);
    wall.position.set(0, 12.2, 0);
    castleGroup.add(wall);

    scene.add(castleGroup);
    disposables.push(
      castleStoneMat,
      cliffMat,
      castleRoofMat,
      cragGeo,
      hallGeo,
      hallRoofGeo,
      hallWinGeo,
      wallGeo,
    );

    // Distant Scottish Highland mountain islands rising from the far edge of the river
    const hillGeo = new THREE.ConeGeometry(30, 22, 7);
    [
      [-98, WATER_Y, -54, 1.4],
      [26, WATER_Y, -54, 1.3],
      [-76, WATER_Y, 64, 1.4],
      [18, WATER_Y, 64, 1.2],
    ].forEach(([hx, hy, hz, hs]) => {
      const hill = new THREE.Mesh(hillGeo, hillMat);
      hill.position.set(hx, hy + 8, hz);
      hill.scale.set(hs, hs * 0.75, hs);
      scene.add(hill);
    });
    disposables.push(hillGeo);

    // ============================================================
    // 2. REALISTIC GREY STONE GLENFINNAN VIADUCT BRIDGE
    // ============================================================
    const deckGeo = new THREE.BoxGeometry(220, 1.1, 5.8);
    const deckMesh = new THREE.Mesh(deckGeo, stoneMat);
    deckMesh.position.set(-40, -0.55, 0);
    scene.add(deckMesh);

    const backParapetGeo = new THREE.BoxGeometry(220, 0.85, 0.36);
    const backParapet = new THREE.Mesh(backParapetGeo, stoneTrimMat);
    backParapet.position.set(-40, 0.42, -2.72);
    scene.add(backParapet);

    const frontParapetSegments: Array<[number, number]> = [
      [34, 48],
      [-10, 8],
      [-30, 16],
      [-54, 16],
      [-104, 68],
    ];
    frontParapetSegments.forEach(([px, pw]) => {
      const segGeo = new THREE.BoxGeometry(pw, 0.52, 0.34);
      const seg = new THREE.Mesh(segGeo, stoneTrimMat);
      seg.position.set(px, 0.26, 2.72);
      scene.add(seg);
      disposables.push(segGeo);
    });
    disposables.push(deckGeo, backParapetGeo);

    const archShape = new THREE.Shape();
    const spanW = 7.2;
    const archH = 12.0;
    const archRadius = 2.35;
    archShape.moveTo(-spanW / 2, 0);
    archShape.lineTo(spanW / 2, 0);
    archShape.lineTo(spanW / 2, -archH);
    archShape.lineTo(archRadius, -archH);
    archShape.lineTo(archRadius, -4.6);
    archShape.absarc(0, -4.6, archRadius, 0, Math.PI, false);
    archShape.lineTo(-archRadius, -archH);
    archShape.lineTo(-spanW / 2, -archH);
    archShape.closePath();

    const archGeo = new THREE.ExtrudeGeometry(archShape, {
      depth: 4.8,
      bevelEnabled: false,
      curveSegments: 14,
    });
    archGeo.translate(0, 0, -2.4);

    for (let ax = 36; ax >= -115; ax -= spanW) {
      const archBlock = new THREE.Mesh(archGeo, stoneMat);
      archBlock.position.set(ax, -1.0, 0);
      scene.add(archBlock);
    }
    disposables.push(archGeo);

    // Twin Steel Rails & Sleepers on top of the Grey Stone Viaduct
    const railGeo = new THREE.BoxGeometry(220, 0.14, 0.12);
    const railFront = new THREE.Mesh(railGeo, railMat);
    railFront.position.set(-40, 0.24, 1.05);
    const railBack = new THREE.Mesh(railGeo, railMat);
    railBack.position.set(-40, 0.24, -1.05);
    scene.add(railFront, railBack);
    disposables.push(railGeo);

    const sleeperCount = 140;
    const sleeperGeo = new THREE.BoxGeometry(0.32, 0.12, 3.2);
    const sleeperInstanced = new THREE.InstancedMesh(sleeperGeo, inkMetalMat, sleeperCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < sleeperCount; i++) {
      dummy.position.set(62 - i * 1.45, 0.12, 0);
      dummy.updateMatrix();
      sleeperInstanced.setMatrixAt(i, dummy.matrix);
    }
    scene.add(sleeperInstanced);
    disposables.push(sleeperGeo);

    // ============================================================
    // 3. OLD VICTORIAN BRIDGE LAMPS ALONG THE VIADUCT
    // ============================================================
    const lampPostGeo = new THREE.CylinderGeometry(0.06, 0.09, 4.1, 8);
    const lampCageGeo = new THREE.BoxGeometry(0.36, 0.52, 0.36);
    const lampOrbGeo = new THREE.SphereGeometry(0.14, 10, 10);
    [14, -4, -30, -54, -80].forEach((lx) => {
      const post = new THREE.Mesh(lampPostGeo, inkMetalMat);
      post.position.set(lx, 2.05, -2.6);
      const cage = new THREE.Mesh(lampCageGeo, inkMetalMat);
      cage.position.set(lx, 4.25, -2.6);
      const orb = new THREE.Mesh(lampOrbGeo, orangeGlowMat);
      orb.position.set(lx, 4.22, -2.6);
      scene.add(post, cage, orb);
    });
    disposables.push(lampPostGeo, lampCageGeo, lampOrbGeo);

    // ============================================================
    // 4. TWO SHROUDED BLACK DEMENTORS (COWL, CLAWS & RAGGED CLOAK)
    // ============================================================
    const dementorMat = new THREE.MeshStandardMaterial({
      color: "#09090b",
      roughness: 0.95,
      metalness: 0.04,
    });
    const dementorTatterMat = new THREE.MeshBasicMaterial({
      color: "#0a0a0d",
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    });
    const dementorEyeMat = new THREE.MeshBasicMaterial({ color: "#b8c7d4" });

    const dCowlGeo = new THREE.ConeGeometry(0.58, 1.35, 10);
    const dVoidGeo = new THREE.SphereGeometry(0.32, 10, 10);
    const dEyeGeo = new THREE.SphereGeometry(0.045, 6, 6);
    const dShoulderGeo = new THREE.BoxGeometry(1.45, 0.45, 0.65);
    const dBodyGeo = new THREE.CylinderGeometry(0.52, 0.16, 2.8, 10, 1, true);
    const dArmGeo = new THREE.CylinderGeometry(0.065, 0.035, 1.65, 6);
    const dFingerGeo = new THREE.CylinderGeometry(0.015, 0.006, 0.48, 5);
    const dTatterGeo = new THREE.PlaneGeometry(0.38, 2.6);

    interface DementorRig {
      group: THREE.Group;
      tatters: THREE.Mesh[];
      baseX: number;
      baseY: number;
      baseZ: number;
      orbitR: number;
      speed: number;
      phase: number;
    }
    const dementorRigs: DementorRig[] = [];

    const spawnDementor = (
      dx: number,
      dy: number,
      dz: number,
      orbitR: number,
      speed: number,
      phase: number,
    ) => {
      const dg = new THREE.Group();

      // Draped pointed cowl leaning forward over hollow face
      const cowl = new THREE.Mesh(dCowlGeo, dementorMat);
      cowl.position.set(0, 1.85, 0.1);
      cowl.rotation.x = 0.35;
      dg.add(cowl);

      const faceVoid = new THREE.Mesh(dVoidGeo, dementorMat);
      faceVoid.position.set(0, 1.55, 0.28);
      dg.add(faceVoid);

      // Subtle eerie sunken eye glints
      [-0.1, 0.1].forEach((ex) => {
        const eye = new THREE.Mesh(dEyeGeo, dementorEyeMat);
        eye.position.set(ex, 1.58, 0.56);
        dg.add(eye);
      });

      // Hunched gaunt shoulders & tapered shroud body
      const shoulders = new THREE.Mesh(dShoulderGeo, dementorMat);
      shoulders.position.set(0, 1.15, 0);
      dg.add(shoulders);

      const body = new THREE.Mesh(dBodyGeo, dementorTatterMat);
      body.position.set(0, -0.2, 0);
      dg.add(body);

      // Long gaunt arms with 4 skeletal claw fingers each
      [-0.64, 0.64].forEach((ax) => {
        const armGroup = new THREE.Group();
        armGroup.position.set(ax, 1.08, 0.18);
        armGroup.rotation.x = Math.PI / 2.9;
        armGroup.rotation.z = ax > 0 ? -0.22 : 0.22;

        const arm = new THREE.Mesh(dArmGeo, dementorMat);
        arm.position.set(0, -0.82, 0);
        armGroup.add(arm);

        [-0.08, -0.025, 0.025, 0.08].forEach((fx, fi) => {
          const finger = new THREE.Mesh(dFingerGeo, dementorMat);
          finger.position.set(fx, -1.78, (fi % 2) * 0.04);
          finger.rotation.x = 0.28;
          armGroup.add(finger);
        });

        dg.add(armGroup);
      });

      // 6 long ragged trailing cloak strips
      const tatters: THREE.Mesh[] = [];
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const tatter = new THREE.Mesh(dTatterGeo, dementorTatterMat);
        tatter.position.set(Math.cos(angle) * 0.42, -1.45, Math.sin(angle) * 0.42);
        tatter.rotation.y = angle;
        dg.add(tatter);
        tatters.push(tatter);
      }

      dg.position.set(dx, dy, dz);
      scene.add(dg);
      dementorRigs.push({
        group: dg,
        tatters,
        baseX: dx,
        baseY: dy,
        baseZ: dz,
        orbitR,
        speed,
        phase,
      });
    };

    // Only 2 dramatic Black Dementors circling near Hogwarts Castle & Viaduct
    spawnDementor(-20, 8.8, -16, 4.5, 0.36, 0.2);
    spawnDementor(-40, 10.2, -24, 5.5, 0.3, 2.8);

    disposables.push(
      dementorMat,
      dementorTatterMat,
      dementorEyeMat,
      dCowlGeo,
      dVoidGeo,
      dEyeGeo,
      dShoulderGeo,
      dBodyGeo,
      dArmGeo,
      dFingerGeo,
      dTatterGeo,
    );

    // ============================================================
    // 4B. FLYING FORD ANGLIA (RIGHT SIDE OF SKY BESIDE EXPRESS)
    // ============================================================
    const carGroup = new THREE.Group();
    const angliaBlueMat = new THREE.MeshStandardMaterial({
      color: "#3F7F96",
      roughness: 0.32,
      metalness: 0.35,
    });
    const angliaChromeMat = new THREE.MeshStandardMaterial({
      color: "#dfe5eb",
      roughness: 0.2,
      metalness: 0.85,
    });
    const angliaHeadLightMat = new THREE.MeshBasicMaterial({ color: "#FFF6D6" });

    const carLowerGeo = new THREE.BoxGeometry(4.4, 0.88, 1.95);
    const carCabinGeo = new THREE.BoxGeometry(2.15, 0.78, 1.72);
    const carRoofGeo = new THREE.BoxGeometry(2.22, 0.14, 1.78);
    const carWindshieldGeo = new THREE.BoxGeometry(0.14, 0.65, 1.56);
    const carSideWinGeo = new THREE.BoxGeometry(1.72, 0.54, 1.78);
    const carBumperGeo = new THREE.BoxGeometry(0.2, 0.22, 2.04);
    const carHeadGeo = new THREE.SphereGeometry(0.14, 10, 10);
    const carWheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.24, 16);

    const carLower = new THREE.Mesh(carLowerGeo, angliaBlueMat);
    carLower.position.set(0, 0.44, 0);
    carGroup.add(carLower);

    const carCabin = new THREE.Mesh(carCabinGeo, angliaBlueMat);
    carCabin.position.set(-0.22, 1.24, 0);
    carGroup.add(carCabin);

    // Classic Cream Ford Anglia Roof
    const carRoof = new THREE.Mesh(carRoofGeo, creamCoachMat);
    carRoof.position.set(-0.22, 1.68, 0);
    carGroup.add(carRoof);

    // Windshield & Side Windows
    const carWindshield = new THREE.Mesh(carWindshieldGeo, glassMat);
    carWindshield.position.set(0.84, 1.22, 0);
    carWindshield.rotation.z = 0.28;
    const carSideWin = new THREE.Mesh(carSideWinGeo, glassMat);
    carSideWin.position.set(-0.22, 1.24, 0);
    carGroup.add(carWindshield, carSideWin);

    // Chrome bumpers & grille
    const frontBumper = new THREE.Mesh(carBumperGeo, angliaChromeMat);
    frontBumper.position.set(2.24, 0.24, 0);
    const rearBumper = new THREE.Mesh(carBumperGeo, angliaChromeMat);
    rearBumper.position.set(-2.24, 0.24, 0);
    carGroup.add(frontBumper, rearBumper);

    // Glowing headlights & tail lamps
    [-0.65, 0.65].forEach((hz) => {
      const hLamp = new THREE.Mesh(carHeadGeo, angliaHeadLightMat);
      hLamp.position.set(2.2, 0.56, hz);
      const tLamp = new THREE.Mesh(carHeadGeo, orangeGlowMat);
      tLamp.position.set(-2.2, 0.56, hz);
      carGroup.add(hLamp, tLamp);
    });

    // 4 wheels angled slightly as it flies
    [
      [1.35, -0.02, 0.94],
      [1.35, -0.02, -0.94],
      [-1.35, -0.02, 0.94],
      [-1.35, -0.02, -0.94],
    ].forEach(([wx, wy, wz]) => {
      const w = new THREE.Mesh(carWheelGeo, inkMetalMat);
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, wy, wz);
      carGroup.add(w);
    });

    // Positioned on the right side of the sky flying alongside & above the locomotive
    carGroup.position.set(4.5, 6.8, 5.2);
    carGroup.rotation.y = -0.25;
    scene.add(carGroup);

    disposables.push(
      angliaBlueMat,
      angliaChromeMat,
      angliaHeadLightMat,
      carLowerGeo,
      carCabinGeo,
      carRoofGeo,
      carWindshieldGeo,
      carSideWinGeo,
      carBumperGeo,
      carHeadGeo,
      carWheelGeo,
    );

    // Subtle Levitating Wizard Hats alongside the Hogwarts skyline
    const hatGroupList: Array<{ group: THREE.Group; baseY: number; phase: number }> = [];
    const hatBrimGeo = new THREE.CylinderGeometry(0.8, 0.85, 0.07, 16);
    const hatConeGeo = new THREE.ConeGeometry(0.48, 1.25, 16);
    const hatBandGeo = new THREE.CylinderGeometry(0.45, 0.48, 0.14, 16);
    [
      [-18, 6.2, -7, 0.4],
      [-42, 6.4, -7, 2.1],
      [-66, 6.2, -7, 3.8],
    ].forEach(([hx, hy, hz, phase]) => {
      const hg = new THREE.Group();
      const brim = new THREE.Mesh(hatBrimGeo, inkMetalMat);
      const cone = new THREE.Mesh(hatConeGeo, inkMetalMat);
      cone.position.y = 0.62;
      cone.rotation.z = 0.12;
      const band = new THREE.Mesh(hatBandGeo, orangeGlowMat);
      band.position.y = 0.1;
      hg.add(brim, cone, band);
      hg.position.set(hx, hy, hz);
      scene.add(hg);
      hatGroupList.push({ group: hg, baseY: hy, phase });
    });
    disposables.push(hatBrimGeo, hatConeGeo, hatBandGeo);

    // ============================================================
    // 5. HOGWARTS EXPRESS STEAM LOCOMOTIVE ("5972") + COAL TENDER
    // ============================================================
    const trainGroup = new THREE.Group();
    scene.add(trainGroup);

    const locoGroup = new THREE.Group();
    const chassisGeo = new THREE.BoxGeometry(8.6, 0.55, 3.1);
    const chassis = new THREE.Mesh(chassisGeo, inkMetalMat);
    chassis.position.set(2.2, 1.15, 0);
    locoGroup.add(chassis);

    const bufferBeamGeo = new THREE.BoxGeometry(0.35, 0.75, 3.25);
    const bufferBeam = new THREE.Mesh(bufferBeamGeo, hogwartsRedMat);
    bufferBeam.position.set(6.55, 1.15, 0);
    locoGroup.add(bufferBeam);

    const boilerGeo = new THREE.CylinderGeometry(1.18, 1.18, 5.2, 20);
    const boiler = new THREE.Mesh(boilerGeo, hogwartsRedMat);
    boiler.rotation.z = Math.PI / 2;
    boiler.position.set(1.8, 2.55, 0);
    locoGroup.add(boiler);

    const smokeboxGeo = new THREE.CylinderGeometry(1.2, 1.2, 1.65, 20);
    const smokebox = new THREE.Mesh(smokeboxGeo, inkMetalMat);
    smokebox.rotation.z = Math.PI / 2;
    smokebox.position.set(5.2, 2.55, 0);
    locoGroup.add(smokebox);

    const bandGeo = new THREE.CylinderGeometry(1.21, 1.21, 0.08, 20);
    [0.2, 1.9, 3.6].forEach((bx) => {
      const band = new THREE.Mesh(bandGeo, brassMat);
      band.rotation.z = Math.PI / 2;
      band.position.set(bx, 2.55, 0);
      locoGroup.add(band);
    });

    const domeGeo = new THREE.SphereGeometry(0.45, 14, 14);
    const dome = new THREE.Mesh(domeGeo, brassMat);
    dome.position.set(2.0, 3.62, 0);
    locoGroup.add(dome);

    const chimneyGeo = new THREE.CylinderGeometry(0.28, 0.22, 1.25, 14);
    const chimney = new THREE.Mesh(chimneyGeo, inkMetalMat);
    chimney.position.set(5.2, 4.15, 0);
    const chimneyLipGeo = new THREE.CylinderGeometry(0.34, 0.28, 0.16, 14);
    const chimneyLip = new THREE.Mesh(chimneyLipGeo, brassMat);
    chimneyLip.position.set(5.2, 4.78, 0);
    locoGroup.add(chimney, chimneyLip);

    const headLampGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.28, 12);
    const headLamp = new THREE.Mesh(headLampGeo, orangeGlowMat);
    headLamp.rotation.z = Math.PI / 2;
    headLamp.position.set(6.1, 2.55, 0);
    locoGroup.add(headLamp);

    const cabGeo = new THREE.BoxGeometry(2.3, 2.75, 3.25);
    const cab = new THREE.Mesh(cabGeo, hogwartsRedMat);
    cab.position.set(-1.3, 2.75, 0);
    const cabRoofGeo = new THREE.BoxGeometry(2.6, 0.24, 3.45);
    const cabRoof = new THREE.Mesh(cabRoofGeo, inkMetalMat);
    cabRoof.position.set(-1.3, 4.2, 0);
    locoGroup.add(cab, cabRoof);

    const driveWheelGeo = new THREE.CylinderGeometry(0.72, 0.72, 0.2, 18);
    [-0.2, 1.6, 3.4].forEach((wx) => {
      const wF = new THREE.Mesh(driveWheelGeo, hogwartsRedMat);
      wF.rotation.x = Math.PI / 2;
      wF.position.set(wx, 0.92, 1.25);
      const wB = new THREE.Mesh(driveWheelGeo, hogwartsRedMat);
      wB.rotation.x = Math.PI / 2;
      wB.position.set(wx, 0.92, -1.25);
      locoGroup.add(wF, wB);
    });
    const smallWheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.2, 14);
    [4.9, 5.9].forEach((wx) => {
      const wF = new THREE.Mesh(smallWheelGeo, inkMetalMat);
      wF.rotation.x = Math.PI / 2;
      wF.position.set(wx, 0.62, 1.2);
      locoGroup.add(wF);
    });

    const tenderGeo = new THREE.BoxGeometry(3.5, 2.05, 3.15);
    const tender = new THREE.Mesh(tenderGeo, hogwartsRedMat);
    tender.position.set(-4.65, 2.1, 0);
    const coalGeo = new THREE.BoxGeometry(3.1, 0.45, 2.7);
    const coal = new THREE.Mesh(coalGeo, inkMetalMat);
    coal.position.set(-4.65, 3.2, 0);
    locoGroup.add(tender, coal);

    const locoBoardTex = createLedBoardTexture("HOGWARTS EXP.", "5972 // WASI", "#D9541E");
    const locoBoardMat = new THREE.MeshBasicMaterial({ map: locoBoardTex });
    const locoBoardGeo = new THREE.PlaneGeometry(2.8, 0.68);
    const locoBoard = new THREE.Mesh(locoBoardGeo, locoBoardMat);
    locoBoard.position.set(1.8, 2.55, 1.22);
    locoGroup.add(locoBoard);

    trainGroup.add(locoGroup);
    disposables.push(
      chassisGeo,
      bufferBeamGeo,
      boilerGeo,
      smokeboxGeo,
      bandGeo,
      domeGeo,
      chimneyGeo,
      chimneyLipGeo,
      headLampGeo,
      cabGeo,
      cabRoofGeo,
      driveWheelGeo,
      smallWheelGeo,
      tenderGeo,
      coalGeo,
      locoBoardTex,
      locoBoardMat,
      locoBoardGeo,
    );

    const steamGeo = new THREE.SphereGeometry(0.48, 10, 10);
    const steamPuffs: Array<{ mesh: THREE.Mesh; offset: number }> = [];
    for (let i = 0; i < 24; i++) {
      const puff = new THREE.Mesh(steamGeo, steamMat);
      scene.add(puff);
      steamPuffs.push({ mesh: puff, offset: i / 24 });
    }
    disposables.push(steamGeo);

    // ============================================================
    // 6. THREE COUPLED HOGWARTS EXPRESS CARRIAGES (CRIMSON + CREAM)
    // ============================================================
    interface CarRig {
      leftDoor: THREE.Mesh;
      rightDoor: THREE.Mesh;
      cabinLight: THREE.PointLight;
    }

    const carRigs: CarRig[] = [];

    const lowerWallGeo = new THREE.BoxGeometry(8.8, 1.55, 0.18);
    const upperWallGeo = new THREE.BoxGeometry(8.8, 1.8, 0.18);
    const backWallGeo = new THREE.BoxGeometry(22.0, 3.35, 0.18);
    const floorGeo = new THREE.BoxGeometry(22.0, 0.28, 3.5);
    const archedRoofGeo = new THREE.CylinderGeometry(1.82, 1.82, 22.0, 16, 1, false, 0, Math.PI);
    const headerGeo = new THREE.BoxGeometry(4.4, 0.85, 0.22);
    const windowGeo = new THREE.BoxGeometry(2.8, 1.18, 0.22);
    const doorLowerGeo = new THREE.BoxGeometry(1.75, 1.25, 0.14);
    const doorUpperGeo = new THREE.BoxGeometry(1.75, 1.28, 0.14);
    const doorGlassGeo = new THREE.BoxGeometry(0.95, 0.95, 0.16);
    const signGeo = new THREE.PlaneGeometry(3.6, 0.9);
    const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.2, 16);
    const poleGeo = new THREE.CylinderGeometry(0.04, 0.04, 2.9, 8);
    const interiorDisplayGeo = new THREE.PlaneGeometry(6.8, 2.4);

    disposables.push(
      lowerWallGeo,
      upperWallGeo,
      backWallGeo,
      floorGeo,
      archedRoofGeo,
      headerGeo,
      windowGeo,
      doorLowerGeo,
      doorUpperGeo,
      doorGlassGeo,
      signGeo,
      wheelGeo,
      poleGeo,
      interiorDisplayGeo,
    );

    CAR_CENTERS.forEach((centerX, idx) => {
      const meta = CAR_META[idx];
      const car = new THREE.Group();
      car.position.set(centerX, 0, 0);

      const floor = new THREE.Mesh(floorGeo, inkMetalMat);
      floor.position.set(0, 0.85, 0);
      car.add(floor);

      const roof = new THREE.Mesh(archedRoofGeo, inkMetalMat);
      roof.rotation.z = Math.PI / 2;
      roof.rotation.x = Math.PI / 2;
      roof.scale.set(1.0, 1.0, 0.42);
      roof.position.set(0, 4.28, 0);
      car.add(roof);

      const backWall = new THREE.Mesh(backWallGeo, interiorMat);
      backWall.position.set(0, 2.6, -1.68);
      car.add(backWall);

      const interiorScreenMat = new THREE.MeshBasicMaterial({
        color: "#D9541E",
        transparent: true,
        opacity: 0.08,
      });
      const interiorScreen = new THREE.Mesh(interiorDisplayGeo, interiorScreenMat);
      interiorScreen.position.set(0, 2.5, -1.55);
      car.add(interiorScreen);
      disposables.push(interiorScreenMat);

      [-1.95, 1.95].forEach((px) => {
        const pole = new THREE.Mesh(poleGeo, brassMat);
        pole.position.set(px, 2.4, -0.4);
        car.add(pole);
      });

      [-6.6, 6.6].forEach((fx) => {
        const lower = new THREE.Mesh(lowerWallGeo, hogwartsRedMat);
        lower.position.set(fx, 1.72, 1.68);
        const upper = new THREE.Mesh(upperWallGeo, creamCoachMat);
        upper.position.set(fx, 3.38, 1.68);
        car.add(lower, upper);
      });

      const doorHeader = new THREE.Mesh(headerGeo, hogwartsRedMat);
      doorHeader.position.set(0, 3.85, 1.68);
      car.add(doorHeader);

      const stripeGeo = new THREE.BoxGeometry(8.8, 0.1, 0.22);
      const stripeL = new THREE.Mesh(stripeGeo, brassMat);
      stripeL.position.set(-6.6, 2.48, 1.68);
      const stripeR = new THREE.Mesh(stripeGeo, brassMat);
      stripeR.position.set(6.6, 2.48, 1.68);
      car.add(stripeL, stripeR);
      disposables.push(stripeGeo);

      [-8.2, -4.4, 4.4, 8.2].forEach((wx) => {
        const win = new THREE.Mesh(windowGeo, glassMat);
        win.position.set(wx, 3.36, 1.68);
        car.add(win);
      });

      const signTex = createLedBoardTexture(meta.code, meta.label, meta.accent);
      const signMat = new THREE.MeshBasicMaterial({ map: signTex });
      const signMesh = new THREE.Mesh(signGeo, signMat);
      signMesh.position.set(0, 3.85, 1.81);
      car.add(signMesh);
      disposables.push(signTex, signMat);

      const leftDoor = new THREE.Mesh(doorLowerGeo, hogwartsRedMat);
      leftDoor.position.set(-0.88, 1.58, 1.56);
      const leftDoorTop = new THREE.Mesh(doorUpperGeo, creamCoachMat);
      leftDoorTop.position.set(0, 1.26, 0);
      const leftDoorGlass = new THREE.Mesh(doorGlassGeo, glassMat);
      leftDoorGlass.position.set(0, 1.26, 0.02);
      leftDoor.add(leftDoorTop, leftDoorGlass);

      const rightDoor = new THREE.Mesh(doorLowerGeo, hogwartsRedMat);
      rightDoor.position.set(0.88, 1.58, 1.56);
      const rightDoorTop = new THREE.Mesh(doorUpperGeo, creamCoachMat);
      rightDoorTop.position.set(0, 1.26, 0);
      const rightDoorGlass = new THREE.Mesh(doorGlassGeo, glassMat);
      rightDoorGlass.position.set(0, 1.26, 0.02);
      rightDoor.add(rightDoorTop, rightDoorGlass);

      car.add(leftDoor, rightDoor);

      [-7.8, -5.8, 5.8, 7.8].forEach((wx) => {
        const wheel = new THREE.Mesh(wheelGeo, inkMetalMat);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(wx, 0.56, 1.15);
        car.add(wheel);
      });

      const cabinLight = new THREE.PointLight("#fff7e6", 1.2, 14, 1.2);
      cabinLight.position.set(0, 3.7, -0.3);
      car.add(cabinLight);

      trainGroup.add(car);
      carRigs.push({ leftDoor, rightDoor, cabinLight });
    });

    const gangwayGeo = new THREE.BoxGeometry(2.2, 3.0, 2.6);
    [-30, -54].forEach((gx) => {
      const gangway = new THREE.Mesh(gangwayGeo, inkMetalMat);
      gangway.position.set(gx, 2.5, 0);
      trainGroup.add(gangway);
    });
    disposables.push(gangwayGeo);

    // Camera splines
    const posCurve = new THREE.CatmullRomCurve3(
      CAMERA_KEYFRAMES.map((k) => new THREE.Vector3(...k.pos)),
      false,
      "centripetal",
    );
    const lookCurve = new THREE.CatmullRomCurve3(
      CAMERA_KEYFRAMES.map((k) => new THREE.Vector3(...k.look)),
      false,
      "centripetal",
    );

    const maxKeyframeIndex = CAMERA_KEYFRAMES.length - 1;
    let marks = measureAnchorScrollMarks();
    let targetU = scrollYToTimelineU(window.scrollY, marks);
    let currentU = targetU;
    const doorValues = [0, 0, 0];

    const onScrollOrResize = () => {
      marks = measureAnchorScrollMarks();
      targetU = scrollYToTimelineU(window.scrollY, marks);
    };

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(1, container.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
      onScrollOrResize();
    };

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onResize);

    const tmpPos = new THREE.Vector3();
    const tmpLook = new THREE.Vector3();
    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.08, (now - lastTime) / 1000);
      lastTime = now;

      const damp = prefersReducedMotion ? 1 : 1 - Math.exp(-6.5 * dt);
      currentU += (targetU - currentU) * damp;

      if (callbackRef.current) {
        callbackRef.current(currentU);
      }

      const elapsed = now * 0.001;
      if (!prefersReducedMotion) {
        trainGroup.position.y = Math.sin(elapsed * 2.1) * 0.01;

        // Levitate 3D Wizard Hats gently
        hatGroupList.forEach(({ group, baseY, phase }) => {
          group.position.y = baseY + Math.sin(elapsed * 1.4 + phase) * 0.45;
          group.rotation.y = elapsed * 0.35 + phase;
        });

        // Animate 2 Shrouded Dementors swooping & billowing in the Highland sky
        dementorRigs.forEach(({ group, tatters, baseX, baseY, baseZ, orbitR, speed, phase }) => {
          const a = elapsed * speed + phase;
          const nextX = baseX + Math.cos(a) * orbitR;
          const nextZ = baseZ + Math.sin(a) * (orbitR * 0.65);
          const nextY = baseY + Math.sin(elapsed * 1.2 + phase) * 0.85;
          group.position.set(nextX, nextY, nextZ);
          group.rotation.y = -a;
          group.rotation.x = Math.sin(elapsed * 1.5 + phase) * 0.14;
          tatters.forEach((t, ti) => {
            t.rotation.x = Math.sin(elapsed * 4.2 + phase + ti) * 0.34;
          });
        });

        // Animate Flying Ford Anglia hovering & banking beside the Hogwarts Express
        carGroup.position.set(
          4.5 + Math.sin(elapsed * 0.7) * 1.2,
          6.8 + Math.sin(elapsed * 1.5) * 0.42,
          5.2 + Math.cos(elapsed * 0.6) * 0.65,
        );
        carGroup.rotation.x = Math.sin(elapsed * 1.2) * 0.08;
        carGroup.rotation.z = Math.cos(elapsed * 0.9) * 0.07;

        // Animate full river ripples & Wizard Boats bobbing gently on the river
        riverRipples.forEach(({ mesh, baseX, baseZ, phase }) => {
          const drift = ((elapsed * 0.75 + phase) % 3) - 1.5;
          mesh.position.set(baseX, WATER_Y + 0.03, baseZ - drift);
        });

        boatRigs.forEach(({ group, oar, baseX, baseZ, phase }) => {
          const bob = Math.sin(elapsed * 1.8 + phase) * 0.09;
          const glide = Math.sin(elapsed * 0.22 + phase) * 1.8;
          group.position.set(baseX - glide * 0.22, WATER_Y + 0.18 + bob, baseZ - glide);
          group.rotation.x = Math.sin(elapsed * 1.5 + phase) * 0.04;
          group.rotation.z = Math.cos(elapsed * 1.3 + phase) * 0.03;
          oar.rotation.x = 0.25 + Math.sin(elapsed * 1.9 + phase) * 0.26;
        });

        // Animate puffing steam plumes from Hogwarts Express chimney
        steamPuffs.forEach(({ mesh, offset }) => {
          const life = (elapsed * 0.28 + offset) % 1;
          mesh.position.set(
            5.2 - life * 16.5,
            4.9 + life * 6.8,
            Math.sin(life * 5 + offset * 6) * 0.45,
          );
          const s = 0.55 + life * 2.4;
          mesh.scale.setScalar(s);
        });
      }

      for (let i = 0; i < 3; i++) {
        const targetDoor = computeDoorAmount(currentU, i as 0 | 1 | 2);
        const doorDamp = prefersReducedMotion ? 1 : 1 - Math.exp(-8 * dt);
        doorValues[i] += (targetDoor - doorValues[i]) * doorDamp;

        const slide = doorValues[i] * 1.65;
        carRigs[i].leftDoor.position.x = -0.88 - slide;
        carRigs[i].rightDoor.position.x = 0.88 + slide;
        carRigs[i].cabinLight.intensity = 1.0 + doorValues[i] * 3.5;
      }

      const clampedU = Math.max(0, Math.min(maxKeyframeIndex, currentU));
      const t = clampedU / maxKeyframeIndex;
      posCurve.getPoint(t, tmpPos);
      lookCurve.getPoint(t, tmpLook);

      const segIdx = Math.min(maxKeyframeIndex - 1, Math.floor(clampedU));
      const segFrac = clampedU - segIdx;
      const fovA = CAMERA_KEYFRAMES[segIdx].fov;
      const fovB = CAMERA_KEYFRAMES[segIdx + 1].fov;
      const nextFov = fovA + (fovB - fovA) * segFrac;

      const aspect = camera.aspect || 1.6;
      const responsiveFov = Math.min(
        74,
        aspect < 1.35 ? nextFov + (1.35 - aspect) * 16 : nextFov,
      );
      if (Math.abs(camera.fov - responsiveFov) > 0.05) {
        camera.fov = responsiveFov;
        camera.updateProjectionMatrix();
      }

      if (aspect < 1.0 && tmpPos.z > 4.5) {
        tmpPos.z += (1.0 - aspect) * (tmpPos.z - 4.5) * 0.42;
      }

      if (!prefersReducedMotion) {
        tmpPos.x += Math.sin(elapsed * 0.45) * 0.04;
        tmpPos.y += Math.sin(elapsed * 0.65 + 1.1) * 0.025;
      }

      camera.position.copy(tmpPos);
      camera.lookAt(tmpLook);
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
      }}
    />
  );
}
