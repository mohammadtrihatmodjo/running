import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { AvatarConfig, LocationId, RacePlayer } from '../types/game';
import {
  animateCharacterRig,
  buildCharacterModel,
  CharacterModelRig,
  disposeObject3D,
} from './characterBuilder';

export interface PlayerSimControl {
  lane: -1 | 0 | 1;
  jumpTrigger: number;
  resetSignal: number;
  targetGateIndex: number;
  isAtGate: boolean;
  isFallen: boolean;
  boosting: boolean;
  stumbling: boolean;
  onProgressTick: (pct: number) => void;
  onEnterGate: (gateIdx: number) => void;
  onReachFinish: () => void;
  onCollectCoin: () => void;
  onCollectPointOrb: () => void;
  onCollectTrackBoost: () => void;
  onHitTrap: (trapType: 'banana' | 'mousetrap') => void;
}

interface RaceTrackCanvasProps {
  location: LocationId;
  splitScreen: boolean;
  isRacing: boolean;
  p1Appearance: AvatarConfig;
  p1: PlayerSimControl;
  // In splitScreen=true, p2 drives full local 2nd player simulation;
  // In splitScreen=false (online duel), opponentPlayer + opponentProgress drive remote P2 ghost.
  p2Appearance?: AvatarConfig;
  p2?: PlayerSimControl;
  opponentPlayer?: RacePlayer | null;
  opponentProgress?: number;
  opponentBoosting?: boolean;
}

const TRACK_LENGTH = 560;
const GATE_POSITIONS = [-62, -124, -186, -248, -310, -372, -434, -496];
const FINISH_Z = -558;

const LANE_P1_CENTER_X = -2.6;
const LANE_P2_CENTER_X = 2.6;
const SUB_LANE_WIDTH = 1.1;

const _camTarget = new THREE.Vector3();
const _camPos = new THREE.Vector3();
const _dummyMatrix = new THREE.Matrix4();
const _dummyPos = new THREE.Vector3();
const _dummyScale = new THREE.Vector3();
const _dummyQuat = new THREE.Quaternion();
const _colorTmp = new THREE.Color();

function detectSoftwareGl(): boolean {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

function createTrackTexture(location: LocationId, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const surfaceColors: Record<LocationId, string> = {
      track: '#c2410c',
      city: '#334155',
      beach: '#eab308',
      mountain: '#64748b',
    };
    ctx.fillStyle = surfaceColors[location];
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (let i = 0; i < 650; i++) {
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
    }

    // Outer borders
    ctx.fillStyle = location === 'beach' ? '#fef3c7' : '#f8fafc';
    ctx.fillRect(8, 0, 12, 512);
    ctx.fillRect(492, 0, 12, 512);

    // Center divider between P1 & P2
    ctx.fillStyle = '#fde047';
    for (let y = 0; y < 512; y += 64) {
      ctx.fillRect(250, y + 6, 12, 40);
    }

    // Sub-lane guide dashes (3 sub-lanes per half)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    const subLines = [90, 170, 342, 422];
    subLines.forEach((x) => {
      for (let y = 0; y < 512; y += 64) {
        ctx.fillRect(x, y + 12, 4, 32);
      }
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 72);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createCheckeredTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const size = 32;
    for (let y = 0; y < 64; y += size) {
      for (let x = 0; x < 256; x += size) {
        const isBlack = (x / size + y / size) % 2 === 0;
        ctx.fillStyle = isBlack ? '#0f172a' : '#f8fafc';
        ctx.fillRect(x, y, size, size);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createGateBadgeTexture(numberLabel: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(64, 64, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 58px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(numberLabel, 64, 68);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBananaPeelMesh(): THREE.Group {
  const group = new THREE.Group();
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42 });
  const tipMat = new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.8 });
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xef4444,
    transparent: true,
    opacity: 0.48,
    side: THREE.DoubleSide,
  });

  const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.56, 20), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  group.add(ring);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.18, 8), tipMat);
  stem.position.y = 0.24;
  group.add(stem);

  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + 0.35;
    const petalPivot = new THREE.Group();
    petalPivot.rotation.y = angle;
    petalPivot.position.y = 0.16;

    const petal = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.36, 4, 8), yellowMat);
    petal.rotation.z = 1.12;
    petal.position.set(0.2, -0.05, 0);
    petal.scale.set(0.65, 1, 1.35);
    petalPivot.add(petal);

    const brownTip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), tipMat);
    brownTip.position.set(0.39, -0.11, 0);
    petalPivot.add(brownTip);

    group.add(petalPivot);
  }

  return group;
}

function createMouseTrapMesh(): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.88 });
  const cheeseMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.45 });
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xdc2626,
    transparent: true,
    opacity: 0.52,
    side: THREE.DoubleSide,
  });

  const ring = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.6, 20), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  group.add(ring);

  // Wooden base
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.1, 0.9), woodMat);
  board.position.y = 0.05;
  board.castShadow = true;
  group.add(board);

  // Steel snap bar raised slightly
  const bar = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 8, 16, Math.PI), steelMat);
  bar.position.set(0, 0.16, -0.05);
  bar.rotation.x = -0.5;
  group.add(bar);

  // Spring coil
  const spring = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.48, 10), steelMat);
  spring.rotation.z = Math.PI / 2;
  spring.position.set(0, 0.12, -0.02);
  group.add(spring);

  // Cheese wedge bait
  const cheese = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.14, 3), cheeseMat);
  cheese.position.set(0, 0.17, 0.22);
  group.add(cheese);

  return group;
}

function buildLocationEnvironment(
  scene: THREE.Scene,
  location: LocationId,
  isSoftwareGl: boolean
): void {
  const skyColors: Record<LocationId, number> = {
    track: 0xbae6fd,
    city: 0xdbeafe,
    beach: 0x7dd3fc,
    mountain: 0xcffafe,
  };
  const skyColor = skyColors[location];
  scene.background = new THREE.Color(skyColor);
  scene.fog = new THREE.FogExp2(skyColor, location === 'mountain' ? 0.0055 : 0.0048);

  const groundColors: Record<LocationId, number> = {
    track: 0x22c55e,
    city: 0x94a3b8,
    beach: 0xfde68a,
    mountain: 0x15803d,
  };
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(700, 760),
    new THREE.MeshStandardMaterial({ color: groundColors[location], roughness: 0.92 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.02, -280);
  ground.receiveShadow = true;
  scene.add(ground);

  if (location === 'beach') {
    // Sparkling turquoise ocean right alongside the beach track
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 760),
      new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        roughness: 0.18,
        metalness: 0.2,
      })
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(132, 0.01, -280);
    scene.add(water);

    // Palm trees along the sand
    const count = 90;
    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.28, 3.8, 8);
    trunkGeo.translate(0, 1.9, 0);
    const trunks = new THREE.InstancedMesh(
      trunkGeo,
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.9 }),
      count
    );
    const frondGeo = new THREE.ConeGeometry(1.7, 0.85, 7);
    frondGeo.translate(0, 3.9, 0);
    const fronds = new THREE.InstancedMesh(
      frondGeo,
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 }),
      count
    );

    for (let i = 0; i < count; i++) {
      const side = i % 3 === 0 ? 1 : -1;
      const z = 14 - Math.floor(i / 2) * 13;
      const x = side * (9.5 + (i % 4) * 3.0);
      const s = 0.85 + ((i * 13) % 30) / 100;
      _dummyPos.set(x, 0, z);
      _dummyScale.set(s, s, s);
      _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
      trunks.setMatrixAt(i, _dummyMatrix);
      fronds.setMatrixAt(i, _dummyMatrix);
    }
    trunks.instanceMatrix.needsUpdate = true;
    fronds.instanceMatrix.needsUpdate = true;
    trunks.computeBoundingSphere();
    fronds.computeBoundingSphere();
    scene.add(trunks);
    scene.add(fronds);
    return;
  }

  if (location === 'city') {
    // Colorful urban skyscrapers flanking the road
    const count = 110;
    const bldgGeo = new THREE.BoxGeometry(5.5, 14, 6.5);
    bldgGeo.translate(0, 7, 0);
    const bldgMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5, metalness: 0.25 });
    const buildings = new THREE.InstancedMesh(bldgGeo, bldgMat, count);
    buildings.castShadow = !isSoftwareGl;

    const palette = [0x38bdf8, 0xfbbf24, 0xf87171, 0x818cf8, 0x34d399, 0xe2e8f0];
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = 12 - Math.floor(i / 2) * 11.5;
      const x = side * (11.5 + (i % 3) * 5.2);
      const hScale = 0.7 + ((i * 23) % 120) / 100;
      _dummyPos.set(x, 0, z);
      _dummyScale.set(1, hScale, 1);
      _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
      buildings.setMatrixAt(i, _dummyMatrix);
      _colorTmp.setHex(palette[i % palette.length]);
      buildings.setColorAt(i, _colorTmp);
    }
    buildings.instanceMatrix.needsUpdate = true;
    if (buildings.instanceColor) buildings.instanceColor.needsUpdate = true;
    buildings.computeBoundingSphere();
    scene.add(buildings);
    return;
  }

  if (location === 'mountain') {
    // Towering snow-capped mountain peaks + pine trees
    const peakCount = 46;
    const peakGeo = new THREE.ConeGeometry(16, 30, 6);
    peakGeo.translate(0, 15, 0);
    const peaks = new THREE.InstancedMesh(
      peakGeo,
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88 }),
      peakCount
    );
    const capGeo = new THREE.ConeGeometry(5.8, 10.5, 6);
    capGeo.translate(0, 25, 0);
    const caps = new THREE.InstancedMesh(
      capGeo,
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 }),
      peakCount
    );

    for (let i = 0; i < peakCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = 10 - Math.floor(i / 2) * 26;
      const x = side * (24 + (i % 3) * 7);
      const s = 0.85 + ((i * 19) % 45) / 100;
      _dummyPos.set(x, 0, z);
      _dummyScale.set(s, s, s);
      _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
      peaks.setMatrixAt(i, _dummyMatrix);
      caps.setMatrixAt(i, _dummyMatrix);
    }
    peaks.instanceMatrix.needsUpdate = true;
    caps.instanceMatrix.needsUpdate = true;
    peaks.computeBoundingSphere();
    caps.computeBoundingSphere();
    scene.add(peaks);
    scene.add(caps);
  }

  // Track Lari & Mountain pine/stadium trees
  const treeCount = 120;
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.3, 1.8, 8);
  trunkGeo.translate(0, 0.9, 0);
  const trunks = new THREE.InstancedMesh(
    trunkGeo,
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 }),
    treeCount
  );
  const crownGeo = new THREE.ConeGeometry(1.35, 3.0, 10);
  crownGeo.translate(0, 2.9, 0);
  const crowns = new THREE.InstancedMesh(
    crownGeo,
    new THREE.MeshStandardMaterial({ color: location === 'mountain' ? 0x065f46 : 0x16a34a, roughness: 0.75 }),
    treeCount
  );

  for (let i = 0; i < treeCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = 12 - Math.floor(i / 2) * 10;
    const x = side * (9.2 + (i % 3) * 2.6);
    const s = 0.85 + ((i * 17) % 35) / 100;
    _dummyPos.set(x, 0, z);
    _dummyScale.set(s, s, s);
    _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
    trunks.setMatrixAt(i, _dummyMatrix);
    crowns.setMatrixAt(i, _dummyMatrix);
    _colorTmp.setHSL(0.36 + ((i % 5) - 2) * 0.015, 0.68, location === 'mountain' ? 0.32 : 0.42);
    crowns.setColorAt(i, _colorTmp);
  }
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
  if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
  trunks.computeBoundingSphere();
  crowns.computeBoundingSphere();
  scene.add(trunks);
  scene.add(crowns);
}

interface TrackItem {
  owner: 'p1' | 'p2';
  type: 'coin' | 'point' | 'boost' | 'banana' | 'mousetrap';
  subLane: -1 | 0 | 1;
  zPos: number;
  mesh: THREE.Group;
  triggered: boolean;
}

interface SimRunnerState {
  z: number;
  x: number;
  jumpY: number;
  jumpVy: number;
  finishReported: boolean;
  lastProgressTick: number;
}

export default function RaceTrackCanvas({
  location,
  splitScreen,
  isRacing,
  p1Appearance,
  p1,
  p2Appearance,
  p2,
  opponentPlayer,
  opponentProgress = 0,
  opponentBoosting = false,
}: RaceTrackCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const stateRef = useRef({
    splitScreen,
    isRacing,
    p1,
    p2,
    opponentProgress,
    opponentBoosting,
  });
  stateRef.current = {
    splitScreen,
    isRacing,
    p1,
    p2,
    opponentProgress,
    opponentBoosting,
  };

  const sceneRef = useRef<THREE.Scene | null>(null);
  const p1RigRef = useRef<CharacterModelRig | null>(null);
  const p2RigRef = useRef<CharacterModelRig | null>(null);

  const p1JumpQueuedRef = useRef(false);
  const p1ResetQueuedRef = useRef(false);
  const p2JumpQueuedRef = useRef(false);
  const p2ResetQueuedRef = useRef(false);

  useEffect(() => {
    if (p1.jumpTrigger > 0) p1JumpQueuedRef.current = true;
  }, [p1.jumpTrigger]);

  useEffect(() => {
    if (p1.resetSignal > 0) p1ResetQueuedRef.current = true;
  }, [p1.resetSignal]);

  useEffect(() => {
    if (p2 && p2.jumpTrigger > 0) p2JumpQueuedRef.current = true;
  }, [p2?.jumpTrigger]);

  useEffect(() => {
    if (p2 && p2.resetSignal > 0) p2ResetQueuedRef.current = true;
  }, [p2?.resetSignal]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const cameraP1 = new THREE.PerspectiveCamera(
      56,
      splitScreen ? (width / 2) / height : width / height,
      0.1,
      340
    );
    const cameraP2 = new THREE.PerspectiveCamera(
      56,
      splitScreen ? (width / 2) / height : width / height,
      0.1,
      340
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.9);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfffbeb, 1.55);
    sun.position.set(16, 26, 12);
    sun.castShadow = !isSoftwareGl;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 90;
    const d = 22;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.02;
    scene.add(sun);
    scene.add(sun.target);

    const rim = new THREE.DirectionalLight(0x38bdf8, 0.55);
    rim.position.set(-14, 10, -24);
    scene.add(rim);

    // Build selected 3D Location
    buildLocationEnvironment(scene, location, isSoftwareGl);

    // Main 2-player wide track
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const trackTex = createTrackTexture(location, maxAniso);
    const track = new THREE.Mesh(
      new THREE.BoxGeometry(10.8, 0.12, TRACK_LENGTH + 36),
      new THREE.MeshStandardMaterial({ map: trackTex, roughness: 0.78, metalness: 0.05 })
    );
    track.position.set(0, -0.06, -TRACK_LENGTH / 2 + 2);
    track.receiveShadow = true;
    scene.add(track);

    const curbMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
    [-5.6, 5.6].forEach((x) => {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.25, TRACK_LENGTH + 36), curbMat);
      curb.position.set(x, 0.06, -TRACK_LENGTH / 2 + 2);
      curb.receiveShadow = true;
      scene.add(curb);
    });

    // 8 Checkpoint Gates
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.2 });
    const beamMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.15 });
    const badgeTextures: THREE.CanvasTexture[] = [];

    GATE_POSITIONS.forEach((z, idx) => {
      const gate = new THREE.Group();
      gate.position.set(0, 0, z);

      [-5.3, 5.3].forEach((x) => {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 4.2, 12), pillarMat);
        pillar.position.set(x, 2.1, 0);
        gate.add(pillar);
      });

      const beam = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.38, 0.3), beamMat);
      beam.position.set(0, 4.2, 0);
      gate.add(beam);

      const floorLine = new THREE.Mesh(
        new THREE.PlaneGeometry(10.6, 0.65),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 })
      );
      floorLine.rotation.x = -Math.PI / 2;
      floorLine.position.y = 0.025;
      gate.add(floorLine);

      const badgeTex = createGateBadgeTexture(String(idx + 1));
      badgeTextures.push(badgeTex);
      const badge = new THREE.Mesh(
        new THREE.CircleGeometry(0.65, 24),
        new THREE.MeshBasicMaterial({ map: badgeTex, side: THREE.DoubleSide })
      );
      badge.position.set(0, 4.2, 0.18);
      gate.add(badge);

      scene.add(gate);
    });

    // Finish Arch
    const checkTex = createCheckeredTexture(maxAniso);
    const finishStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(10.8, 2.4),
      new THREE.MeshStandardMaterial({
        map: checkTex,
        roughness: 0.6,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    finishStrip.rotation.x = -Math.PI / 2;
    finishStrip.position.set(0, 0.02, FINISH_Z);
    scene.add(finishStrip);

    const finishBanner = new THREE.Mesh(
      new THREE.BoxGeometry(11.4, 1.0, 0.34),
      new THREE.MeshStandardMaterial({ map: checkTex, roughness: 0.4 })
    );
    finishBanner.position.set(0, 4.6, FINISH_Z);
    scene.add(finishBanner);

    [-5.5, 5.5].forEach((x) => {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.22, 4.9, 14),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.7 })
      );
      post.position.set(x, 2.45, FINISH_Z);
      scene.add(post);
    });

    // Dizzy stars for P1 and P2 when fallen
    const makeDizzyStars = () => {
      const g = new THREE.Group();
      const sMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.7,
      });
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), sMat);
        st.position.set(Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55);
        g.add(st);
      }
      g.visible = false;
      scene.add(g);
      return g;
    };
    const dizzyP1 = makeDizzyStars();
    const dizzyP2 = makeDizzyStars();

    // Populate coins, point orbs, speed boosters, banana peels, and mousetraps!
    const trackItems: TrackItem[] = [];
    const coinMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      roughness: 0.18,
      metalness: 0.85,
      emissive: 0xd97706,
      emissiveIntensity: 0.25,
    });
    const pointMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      roughness: 0.15,
      metalness: 0.35,
      emissive: 0x2563eb,
      emissiveIntensity: 0.45,
    });
    const boostMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      roughness: 0.2,
      metalness: 0.4,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.55,
    });

    const subLanes: (-1 | 0 | 1)[] = [-1, 0, 1];
    const stretchStarts = [0, ...GATE_POSITIONS];
    const stretchEnds = [...GATE_POSITIONS, FINISH_Z];

    const populateLaneItems = (owner: 'p1' | 'p2', laneCenterX: number) => {
      stretchStarts.forEach((zStart, sIdx) => {
        const zEnd = stretchEnds[sIdx];
        const span = zEnd - zStart; // negative (~ -62)

        // 2 Coins & 2 Point Gems per stretch (longer track = more fun pickups!)
        [0.18, 0.56].forEach((ratio, idx) => {
          const sub = subLanes[(sIdx + idx * 2 + (owner === 'p2' ? 1 : 0)) % 3];
          const z = zStart + span * ratio;
          const m = new THREE.Group();
          const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.1, 20), coinMat);
          disc.rotation.x = Math.PI / 2;
          m.add(disc);
          m.position.set(laneCenterX + sub * SUB_LANE_WIDTH, 0.85, z);
          scene.add(m);
          trackItems.push({ owner, type: 'coin', subLane: sub, zPos: z, mesh: m, triggered: false });
        });

        [0.36, 0.74].forEach((ratio, idx) => {
          const sub = subLanes[(sIdx * 2 + idx + 1) % 3];
          const z = zStart + span * ratio;
          const m = new THREE.Group();
          const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), pointMat);
          m.add(gem);
          m.position.set(laneCenterX + sub * SUB_LANE_WIDTH, 0.95, z);
          scene.add(m);
          trackItems.push({ owner, type: 'point', subLane: sub, zPos: z, mesh: m, triggered: false });
        });

        // Booster Pad
        if (sIdx % 2 === 1) {
          const bSub = subLanes[(sIdx + 1) % 3];
          const bZ = zStart + span * 0.86;
          const bGroup = new THREE.Group();
          bGroup.add(new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.09, 10, 20), boostMat));
          bGroup.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), boostMat));
          bGroup.position.set(laneCenterX + bSub * SUB_LANE_WIDTH, 0.9, bZ);
          scene.add(bGroup);
          trackItems.push({ owner, type: 'boost', subLane: bSub, zPos: bZ, mesh: bGroup, triggered: false });
        }

        // Progressive Traps: Banana Peels + Mousetraps!
        // Stretch 0..1: 1 trap; Stretch 2..4: 2 traps; Stretch 5..8: 3-4 traps!
        const trapCount = sIdx < 2 ? 1 : sIdx < 5 ? 2 : sIdx < 7 ? 3 : 4;
        const trapRatios = [0.28, 0.48, 0.66, 0.84];
        for (let t = 0; t < trapCount; t++) {
          const trapSub = subLanes[(sIdx + t * 2 + (owner === 'p2' ? 1 : 0)) % 3];
          const trapZ = zStart + span * trapRatios[t];
          const isMouseTrap = (sIdx + t) % 2 === 1;
          const trapMesh = isMouseTrap ? createMouseTrapMesh() : createBananaPeelMesh();
          trapMesh.position.set(laneCenterX + trapSub * SUB_LANE_WIDTH, 0, trapZ);
          scene.add(trapMesh);
          trackItems.push({
            owner,
            type: isMouseTrap ? 'mousetrap' : 'banana',
            subLane: trapSub,
            zPos: trapZ,
            mesh: trapMesh,
            triggered: false,
          });
        }
      });
    };

    populateLaneItems('p1', LANE_P1_CENTER_X);
    if (splitScreen) {
      populateLaneItems('p2', LANE_P2_CENTER_X);
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, cameraP1);
    }

    const simP1: SimRunnerState = {
      z: 0,
      x: LANE_P1_CENTER_X,
      jumpY: 0,
      jumpVy: 0,
      finishReported: false,
      lastProgressTick: 0,
    };
    const simP2: SimRunnerState = {
      z: 0,
      x: LANE_P2_CENTER_X,
      jumpY: 0,
      jumpVy: 0,
      finishReported: false,
      lastProgressTick: 0,
    };

    let fovP1 = 56;
    let fovP2 = 56;
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function stepRunner(
      owner: 'p1' | 'p2',
      laneCenterX: number,
      sim: SimRunnerState,
      ctrl: PlayerSimControl,
      rig: CharacterModelRig | null,
      dizzy: THREE.Group,
      jumpQueued: { current: boolean },
      resetQueued: { current: boolean },
      delta: number,
      elapsed: number,
      racing: boolean
    ): boolean {
      if (resetQueued.current) {
        resetQueued.current = false;
        sim.z = 0;
        sim.x = laneCenterX;
        sim.jumpY = 0;
        sim.jumpVy = 0;
        sim.finishReported = false;
        for (let i = 0; i < trackItems.length; i++) {
          if (trackItems[i].owner === owner) {
            trackItems[i].triggered = false;
            trackItems[i].mesh.visible = true;
          }
        }
        if (rig) rig.bodyGroup.rotation.x = 0;
      }

      if (jumpQueued.current) {
        jumpQueued.current = false;
        if (sim.jumpY <= 0.02 && racing && !ctrl.isAtGate && !ctrl.isFallen) {
          sim.jumpVy = 8.6;
        }
      }

      if (sim.jumpY > 0 || sim.jumpVy > 0) {
        sim.jumpY += sim.jumpVy * delta;
        sim.jumpVy -= 22.0 * delta;
        if (sim.jumpY <= 0) {
          sim.jumpY = 0;
          sim.jumpVy = 0;
        }
      }

      const activelyRunning = racing && !ctrl.isAtGate && !ctrl.isFallen && !sim.finishReported;
      if (activelyRunning) {
        const speed = ctrl.boosting ? 15.0 : 8.6;
        sim.z -= speed * delta;

        if (ctrl.targetGateIndex < GATE_POSITIONS.length) {
          const gateZ = GATE_POSITIONS[ctrl.targetGateIndex];
          if (sim.z <= gateZ + 0.65) {
            sim.z = gateZ + 0.65;
            ctrl.onEnterGate(ctrl.targetGateIndex);
          }
        } else if (sim.z <= FINISH_Z) {
          sim.z = FINISH_Z;
          sim.finishReported = true;
          ctrl.onReachFinish();
        }

        if (elapsed - sim.lastProgressTick >= 0.22) {
          sim.lastProgressTick = elapsed;
          const pct = Math.min(100, Math.max(0, (Math.abs(sim.z) / Math.abs(FINISH_Z)) * 100));
          ctrl.onProgressTick(pct);
        }
      }

      const targetX = laneCenterX + ctrl.lane * SUB_LANE_WIDTH;
      sim.x = THREE.MathUtils.damp(sim.x, targetX, 15, delta);

      if (rig) {
        rig.group.position.set(sim.x, sim.jumpY, sim.z);
        rig.group.rotation.y = Math.PI;
        animateCharacterRig(
          rig,
          elapsed + (owner === 'p2' ? 0.7 : 0),
          activelyRunning ? (ctrl.boosting ? 1.9 : 1.1) : 0,
          ctrl.boosting && activelyRunning,
          ctrl.stumbling,
          ctrl.isFallen
        );
      }

      dizzy.visible = ctrl.isFallen;
      if (ctrl.isFallen) {
        dizzy.position.set(sim.x, 1.35, sim.z);
        dizzy.rotation.y = elapsed * 5.5;
      }

      if (activelyRunning) {
        for (let i = 0; i < trackItems.length; i++) {
          const item = trackItems[i];
          if (item.owner !== owner || item.triggered) continue;

          const itemX = laneCenterX + item.subLane * SUB_LANE_WIDTH;
          const dx = Math.abs(sim.x - itemX);
          const dz = Math.abs(sim.z - item.zPos);

          if (item.type === 'banana' || item.type === 'mousetrap') {
            if (dx < 0.66 && dz < 0.75 && sim.jumpY < 0.55) {
              item.triggered = true;
              ctrl.onHitTrap(item.type);
            }
          } else if (dx < 0.85 && dz < 0.95) {
            item.triggered = true;
            item.mesh.visible = false;
            if (item.type === 'coin') ctrl.onCollectCoin();
            else if (item.type === 'point') ctrl.onCollectPointOrb();
            else ctrl.onCollectTrackBoost();
          }
        }
      }

      return activelyRunning;
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.getElapsedTime();
      const st = stateRef.current;

      // Animate all uncollected/untriggered track items
      for (let i = 0; i < trackItems.length; i++) {
        const item = trackItems[i];
        if (item.triggered) continue;
        if (item.type === 'banana' || item.type === 'mousetrap') {
          item.mesh.rotation.y = Math.sin(elapsed * 2.5 + i) * 0.14;
        } else {
          item.mesh.rotation.y = elapsed * 2.8;
          item.mesh.position.y = 0.85 + Math.sin(elapsed * 3.5 + i) * 0.12;
        }
      }

      const p1Running = stepRunner(
        'p1',
        LANE_P1_CENTER_X,
        simP1,
        st.p1,
        p1RigRef.current,
        dizzyP1,
        p1JumpQueuedRef,
        p1ResetQueuedRef,
        delta,
        elapsed,
        st.isRacing
      );

      let p2Running = false;
      if (st.splitScreen && st.p2) {
        p2Running = stepRunner(
          'p2',
          LANE_P2_CENTER_X,
          simP2,
          st.p2,
          p2RigRef.current,
          dizzyP2,
          p2JumpQueuedRef,
          p2ResetQueuedRef,
          delta,
          elapsed,
          st.isRacing
        );
      } else {
        // Remote online opponent ghost
        const targetOppZ = (st.opponentProgress / 100) * FINISH_Z;
        simP2.z = THREE.MathUtils.damp(simP2.z, targetOppZ, st.opponentBoosting ? 8.5 : 5.2, delta);
        if (p2RigRef.current) {
          p2RigRef.current.group.position.set(LANE_P2_CENTER_X, 0, simP2.z);
          p2RigRef.current.group.rotation.y = Math.PI;
          const oppMoving = st.isRacing && st.opponentProgress < 100;
          animateCharacterRig(
            p2RigRef.current,
            elapsed + 1.1,
            oppMoving ? 0.95 : 0,
            st.opponentBoosting,
            false,
            false
          );
        }
      }

      // Camera 1
      const targetFov1 = st.p1.boosting && p1Running ? 66 : 56;
      fovP1 = THREE.MathUtils.damp(fovP1, targetFov1, 5, delta);
      if (Math.abs(cameraP1.fov - fovP1) > 0.05) {
        cameraP1.fov = fovP1;
        cameraP1.updateProjectionMatrix();
      }
      _camPos.set(
        st.splitScreen ? simP1.x : simP1.x * 0.55 + LANE_P1_CENTER_X * 0.45,
        3.9,
        simP1.z + 7.4
      );
      cameraP1.position.lerp(_camPos, 1 - Math.exp(-7 * delta));
      _camTarget.set(st.splitScreen ? simP1.x : simP1.x * 0.5, 1.35, simP1.z - 7.5);
      cameraP1.lookAt(_camTarget);

      sun.position.set(14, 24, simP1.z + 8);
      sun.target.position.set(0, 0, simP1.z - 6);

      const cw = container?.clientWidth || window.innerWidth;
      const ch = container?.clientHeight || window.innerHeight;

      if (st.splitScreen) {
        const halfW = Math.floor(cw / 2);

        // Camera 2
        const targetFov2 = st.p2?.boosting && p2Running ? 66 : 56;
        fovP2 = THREE.MathUtils.damp(fovP2, targetFov2, 5, delta);
        if (Math.abs(cameraP2.fov - fovP2) > 0.05) {
          cameraP2.fov = fovP2;
          cameraP2.updateProjectionMatrix();
        }
        _camPos.set(simP2.x, 3.9, simP2.z + 7.4);
        cameraP2.position.lerp(_camPos, 1 - Math.exp(-7 * delta));
        _camTarget.set(simP2.x, 1.35, simP2.z - 7.5);
        cameraP2.lookAt(_camTarget);

        renderer.setScissorTest(true);

        // Render Left Viewport (Player 1)
        renderer.setViewport(0, 0, halfW, ch);
        renderer.setScissor(0, 0, halfW, ch);
        renderer.render(scene, cameraP1);

        // Render Right Viewport (Player 2)
        renderer.setViewport(halfW, 0, cw - halfW, ch);
        renderer.setScissor(halfW, 0, cw - halfW, ch);
        renderer.render(scene, cameraP2);

        renderer.setScissorTest(false);
      } else {
        renderer.setScissorTest(false);
        renderer.setViewport(0, 0, cw, ch);
        renderer.render(scene, cameraP1);
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const aspect = splitScreen ? Math.max(0.5, w / 2 / h) : w / h;
      cameraP1.aspect = aspect;
      cameraP1.updateProjectionMatrix();
      cameraP2.aspect = aspect;
      cameraP2.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      if (p1RigRef.current) {
        scene.remove(p1RigRef.current.group);
        disposeObject3D(p1RigRef.current.group);
      }
      if (p2RigRef.current) {
        scene.remove(p2RigRef.current.group);
        disposeObject3D(p2RigRef.current.group);
      }
      badgeTextures.forEach((t) => t.dispose());
      trackTex.dispose();
      checkTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [location, splitScreen]);

  // Build / rebuild P1 rig
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (p1RigRef.current) {
      scene.remove(p1RigRef.current.group);
      disposeObject3D(p1RigRef.current.group);
    }
    const rig = buildCharacterModel({
      characterType: p1Appearance.characterType,
      primaryColor: p1Appearance.primaryColor,
      accentColor: p1Appearance.accentColor,
      accessory: p1Appearance.accessory,
    });
    rig.group.position.set(LANE_P1_CENTER_X, 0, 0);
    rig.group.rotation.y = Math.PI;
    scene.add(rig.group);
    p1RigRef.current = rig;
  }, [
    location,
    splitScreen,
    p1Appearance.characterType,
    p1Appearance.primaryColor,
    p1Appearance.accentColor,
    p1Appearance.accessory,
  ]);

  // Build / rebuild P2 rig (either local splitScreen P2 or online opponent)
  const effectiveP2 = splitScreen ? p2Appearance : opponentPlayer;
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (p2RigRef.current) {
      scene.remove(p2RigRef.current.group);
      disposeObject3D(p2RigRef.current.group);
      p2RigRef.current = null;
    }
    if (!effectiveP2) return;

    const rig = buildCharacterModel({
      characterType: effectiveP2.characterType,
      primaryColor: effectiveP2.primaryColor,
      accentColor: effectiveP2.accentColor,
      accessory: effectiveP2.accessory,
    });
    rig.group.position.set(LANE_P2_CENTER_X, 0, 0);
    rig.group.rotation.y = Math.PI;
    scene.add(rig.group);
    p2RigRef.current = rig;
  }, [
    location,
    splitScreen,
    effectiveP2?.characterType,
    effectiveP2?.primaryColor,
    effectiveP2?.accentColor,
    effectiveP2?.accessory,
    opponentPlayer?.uid,
  ]);

  return (
    <div className="relative w-full h-full bg-sky-200 overflow-hidden">
      <div ref={mountRef} className="w-full h-full" />
      {splitScreen && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-1 bg-slate-950/75"
        />
      )}
      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-900/85 text-white p-6 text-center">
          <div>
            <p className="font-display text-xl font-bold mb-2">Grafis 3D Sedang Memulihkan...</p>
            <p className="text-sm text-slate-300">Mohon tunggu sebentar, lintasan lomba akan tampil kembali.</p>
          </div>
        </div>
      )}
    </div>
  );
}
