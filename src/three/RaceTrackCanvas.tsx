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
  onHitTrap: (trapType: 'banana' | 'mousetrap' | 'log' | 'rock') => void;
}

interface RaceTrackCanvasProps {
  location: LocationId;
  splitScreen: boolean;
  isRacing: boolean;
  onlineFourPlayer?: boolean;
  mySlot?: number;
  p1Appearance: AvatarConfig;
  p1: PlayerSimControl;
  // In splitScreen=true, p2 drives full local 2nd player simulation;
  // In onlineFourPlayer=true, remoteOpponents renders up to 3 live online players beside you.
  p2Appearance?: AvatarConfig;
  p2?: PlayerSimControl;
  opponentPlayer?: RacePlayer | null;
  opponentProgress?: number;
  opponentBoosting?: boolean;
  remoteOpponents?: RacePlayer[];
}

const TRACK_LENGTH = 1080;
const GATE_POSITIONS = [-120, -240, -360, -480, -600, -720, -840, -960];
const FINISH_Z = -1075;

const LANE_P1_CENTER_X = -2.6;
const LANE_P2_CENTER_X = 2.6;
const LANE_4P_CENTERS = [-4.5, -1.5, 1.5, 4.5] as const;
const LANE_4P_COLORS = ['#0ea5e9', '#f59e0b', '#10b981', '#ec4899'] as const;
const SUB_LANE_WIDTH = 1.1;
const SUB_LANE_WIDTH_4P = 0.8;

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

function createTrackTexture(
  location: LocationId,
  maxAnisotropy: number,
  fourLanes: boolean
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const surfaceColors: Record<LocationId, string> = {
      track: '#c2410c',
      city: '#374151',
      beach: '#eab308',
      forest: '#c59656',
    };
    ctx.fillStyle = surfaceColors[location];
    ctx.fillRect(0, 0, 512, 512);

    // Subtle surface grain texture
    ctx.fillStyle =
      location === 'forest' ? 'rgba(92, 60, 24, 0.08)' : 'rgba(255,255,255,0.05)';
    for (let i = 0; i < 750; i++) {
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
    }

    // Outer edge lines
    ctx.fillStyle =
      location === 'beach' ? '#fef3c7' : location === 'forest' ? '#7c4a1d' : '#f8fafc';
    ctx.fillRect(8, 0, 12, 512);
    ctx.fillRect(492, 0, 12, 512);

    if (fourLanes) {
      // 3 crisp dividers separating 4 online player lanes
      const dividers = [128, 256, 384];
      dividers.forEach((x, idx) => {
        if (location === 'city' && idx === 1) {
          ctx.fillStyle = '#facc15';
          ctx.fillRect(x - 8, 0, 6, 512);
          ctx.fillRect(x + 2, 0, 6, 512);
        } else {
          ctx.fillStyle = location === 'city' ? '#f8fafc' : '#fde047';
          for (let y = 0; y < 512; y += 64) {
            ctx.fillRect(x - 4, y + 6, 8, 38);
          }
        }
      });
    } else {
      // Center divider between P1 & P2
      if (location === 'city') {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(244, 0, 9, 512);
        ctx.fillRect(259, 0, 9, 512);
      } else if (location === 'forest') {
        ctx.fillStyle = '#fefce8';
        for (let y = 0; y < 512; y += 72) {
          ctx.fillRect(251, y + 10, 10, 40);
        }
      } else {
        ctx.fillStyle = '#fde047';
        for (let y = 0; y < 512; y += 64) {
          ctx.fillRect(250, y + 6, 12, 40);
        }
      }

      // Sub-lane guide dashes (3 sub-lanes per half)
      ctx.fillStyle =
        location === 'city'
          ? 'rgba(255, 255, 255, 0.85)'
          : location === 'forest'
          ? 'rgba(255, 255, 255, 0.72)'
          : 'rgba(255, 255, 255, 0.42)';
      const subLines = [90, 170, 342, 422];
      subLines.forEach((x) => {
        for (let y = 0; y < 512; y += 64) {
          ctx.fillRect(x, y + 12, location === 'city' ? 6 : 5, 32);
        }
      });
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 138);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createNameSprite(name: string, badgeColor: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.82)';
    ctx.beginPath();
    ctx.roundRect(12, 8, 232, 48, 22);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = badgeColor;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const trimmed = name.length > 13 ? `${name.slice(0, 12)}…` : name;
    ctx.fillText(trimmed, 128, 33);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.1, 0.52, 1);
  sprite.position.set(0, 2.55, 0);
  sprite.renderOrder = 10;
  return sprite;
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

function createLogObstacleMesh(): THREE.Group {
  const group = new THREE.Group();
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x5c3419, roughness: 0.92 });
  const endMat = new THREE.MeshStandardMaterial({ color: 0xb68a56, roughness: 0.8 });
  const mossMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.78 });
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    transparent: true,
    opacity: 0.48,
    side: THREE.DoubleSide,
  });

  const ring = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.62, 20), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  group.add(ring);

  // Horizontal wooden log across lane
  const logGeo = new THREE.CylinderGeometry(0.28, 0.3, 1.05, 10);
  logGeo.rotateZ(Math.PI / 2);
  const log = new THREE.Mesh(logGeo, barkMat);
  log.position.y = 0.28;
  log.castShadow = true;
  group.add(log);

  // Light wood cut ends
  const endGeo = new THREE.CircleGeometry(0.26, 10);
  [-0.53, 0.53].forEach((x, idx) => {
    const cap = new THREE.Mesh(endGeo, endMat);
    cap.position.set(x, 0.28, 0);
    cap.rotation.y = idx === 0 ? -Math.PI / 2 : Math.PI / 2;
    group.add(cap);
  });

  // Small green leaf moss tuft on top (matches forest log style)
  const moss = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.2), mossMat);
  moss.position.set(0, 0.56, 0);
  group.add(moss);

  return group;
}

function createRockObstacleMesh(): THREE.Group {
  const group = new THREE.Group();
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x6b7280,
    roughness: 0.9,
    flatShading: true,
  });
  const subRockMat = new THREE.MeshStandardMaterial({
    color: 0x9ca3af,
    roughness: 0.88,
    flatShading: true,
  });
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xef4444,
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
  });

  const ring = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.62, 20), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  group.add(ring);

  // Low-poly main boulder
  const mainRock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.44, 0), rockMat);
  mainRock.position.set(-0.04, 0.34, 0);
  mainRock.scale.set(1.1, 0.92, 0.9);
  mainRock.castShadow = true;
  group.add(mainRock);

  // Side pebble chunk
  const sideRock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), subRockMat);
  sideRock.position.set(0.32, 0.18, 0.14);
  sideRock.castShadow = true;
  group.add(sideRock);

  return group;
}

function buildLocationEnvironment(
  scene: THREE.Scene,
  location: LocationId,
  isSoftwareGl: boolean,
  edgeOffset = 0
): void {
  const skyColors: Record<LocationId, number> = {
    track: 0xbae6fd,
    city: 0x60a5fa,
    beach: 0x7dd3fc,
    forest: 0x93c5fd,
  };
  const skyColor = skyColors[location];
  scene.background = new THREE.Color(skyColor);
  scene.fog = new THREE.FogExp2(skyColor, location === 'forest' ? 0.0052 : 0.0046);

  const groundColors: Record<LocationId, number> = {
    track: 0x22c55e,
    city: 0x94a3b8,
    beach: 0xfde68a,
    forest: 0x4ea83b,
  };
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(760, 1320),
    new THREE.MeshStandardMaterial({ color: groundColors[location], roughness: 0.92 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.02, -540);
  ground.receiveShadow = true;
  scene.add(ground);

  if (location === 'beach') {
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(260, 1320),
      new THREE.MeshStandardMaterial({
        color: 0x06b6d4,
        roughness: 0.18,
        metalness: 0.2,
      })
    );
    water.rotation.x = -Math.PI / 2;
    water.position.set(142, 0.01, -540);
    scene.add(water);

    const count = 176;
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
    const sideX = 5.85 + edgeOffset;
    // Concrete sidewalks along both sides
    const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.85 });
    [-(8.6 + edgeOffset), 8.6 + edgeOffset].forEach((sx) => {
      const walk = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.2, TRACK_LENGTH + 40), sidewalkMat);
      walk.position.set(sx, 0.08, -TRACK_LENGTH / 2 + 2);
      walk.receiveShadow = true;
      scene.add(walk);
    });

    // Red-and-white safety bollards along road edge
    const bollardCount = 186;
    const bollardGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.9, 8);
    bollardGeo.translate(0, 0.45, 0);
    const bollardRed = new THREE.InstancedMesh(
      bollardGeo,
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 }),
      bollardCount
    );
    const bollardStripeGeo = new THREE.CylinderGeometry(0.116, 0.12, 0.24, 8);
    bollardStripeGeo.translate(0, 0.62, 0);
    const bollardWhite = new THREE.InstancedMesh(
      bollardStripeGeo,
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }),
      bollardCount
    );
    for (let i = 0; i < bollardCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = 8 - Math.floor(i / 2) * 12;
      _dummyPos.set(side * sideX, 0, z);
      _dummyScale.set(1, 1, 1);
      _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
      bollardRed.setMatrixAt(i, _dummyMatrix);
      bollardWhite.setMatrixAt(i, _dummyMatrix);
    }
    bollardRed.instanceMatrix.needsUpdate = true;
    bollardWhite.instanceMatrix.needsUpdate = true;
    scene.add(bollardRed);
    scene.add(bollardWhite);

    // Black modern streetlamps + potted green trees flanking the highway
    const lampMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35, metalness: 0.65 });
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3 });
    const potMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.85 });
    const cityTreeTrunkMat = new THREE.MeshStandardMaterial({ color: 0x713f12, roughness: 0.9 });
    const cityTreeCrownMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.72, flatShading: true });

    const lampCount = 74;
    const poleGeo = new THREE.CylinderGeometry(0.08, 0.11, 5.2, 8);
    poleGeo.translate(0, 2.6, 0);
    const poles = new THREE.InstancedMesh(poleGeo, lampMat, lampCount);
    const armGeo = new THREE.BoxGeometry(1.5, 0.1, 0.14);
    const arms = new THREE.InstancedMesh(armGeo, lampMat, lampCount);
    const bulbGeo = new THREE.BoxGeometry(0.8, 0.08, 0.22);
    const bulbs = new THREE.InstancedMesh(bulbGeo, glowMat, lampCount);

    for (let i = 0; i < lampCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = 4 - Math.floor(i / 2) * 30;
      _dummyPos.set(side * (6.5 + edgeOffset), 0, z);
      _dummyScale.set(1, 1, 1);
      _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
      poles.setMatrixAt(i, _dummyMatrix);

      _dummyPos.set(side * (5.8 + edgeOffset), 5.15, z);
      _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
      arms.setMatrixAt(i, _dummyMatrix);

      _dummyPos.set(side * (5.5 + edgeOffset), 5.08, z);
      _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
      bulbs.setMatrixAt(i, _dummyMatrix);

      // Potted tree halfway between lamps
      const treeZ = z - 15;
      const pot = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.7, 1.3), potMat);
      pot.position.set(side * (8.2 + edgeOffset), 0.45, treeZ);
      scene.add(pot);
      const tTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.5, 7), cityTreeTrunkMat);
      tTrunk.position.set(side * (8.2 + edgeOffset), 1.5, treeZ);
      scene.add(tTrunk);
      const tCrown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.25, 0), cityTreeCrownMat);
      tCrown.position.set(side * (8.2 + edgeOffset), 2.9, treeZ);
      scene.add(tCrown);
    }
    poles.instanceMatrix.needsUpdate = true;
    arms.instanceMatrix.needsUpdate = true;
    bulbs.instanceMatrix.needsUpdate = true;
    scene.add(poles);
    scene.add(arms);
    scene.add(bulbs);

    // Concrete Highway Overpass Bridges spanning high over the full 1080m highway
    const bridgeMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.7 });
    const bridgeDarkMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.8 });
    [-150, -280, -410, -540, -670, -800, -930, -1030].forEach((bz) => {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(36, 1.4, 5.2), bridgeMat);
      deck.position.set(0, 8.2, bz);
      deck.castShadow = !isSoftwareGl;
      scene.add(deck);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(36, 0.7, 0.35), bridgeDarkMat);
      rail.position.set(0, 9.2, bz + 2.4);
      scene.add(rail);
      [-11.5 - edgeOffset, 11.5 + edgeOffset].forEach((px) => {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(1.8, 8.2, 3.2), bridgeDarkMat);
        pier.position.set(px, 4.1, bz);
        scene.add(pier);
      });
    });

    // Tall modern metropolis skyscrapers flanking both sides
    const bldgCount = 210;
    const bldgGeo = new THREE.BoxGeometry(6.8, 22, 7.6);
    bldgGeo.translate(0, 11, 0);
    const bldgMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35, metalness: 0.4 });
    const buildings = new THREE.InstancedMesh(bldgGeo, bldgMat, bldgCount);
    buildings.castShadow = !isSoftwareGl;

    const palette = [0x93c5fd, 0x60a5fa, 0x38bdf8, 0xe2e8f0, 0xcbd5e1, 0x64748b];
    for (let i = 0; i < bldgCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = 12 - Math.floor(i / 2) * 11.0;
      const x = side * (15.5 + edgeOffset + (i % 3) * 6.5);
      const hScale = 0.75 + ((i * 29) % 140) / 100;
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

  if (location === 'forest') {
    // Wooden post-and-rail fences along both edges of the dirt road
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c4a1d, roughness: 0.88 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0x9a602a, roughness: 0.85 });
    const fenceX = 5.85 + edgeOffset;

    [-fenceX, fenceX].forEach((fx) => {
      [0.42, 0.84].forEach((ry) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.11, TRACK_LENGTH + 36), railMat);
        rail.position.set(fx, ry, -TRACK_LENGTH / 2 + 2);
        scene.add(rail);
      });
    });

    const postCount = 296;
    const postGeo = new THREE.BoxGeometry(0.18, 1.05, 0.18);
    postGeo.translate(0, 0.525, 0);
    const posts = new THREE.InstancedMesh(postGeo, woodMat, postCount);
    for (let i = 0; i < postCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = 14 - Math.floor(i / 2) * 7.6;
      _dummyPos.set(side * fenceX, 0, z);
      _dummyScale.set(1, 1, 1);
      _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
      posts.setMatrixAt(i, _dummyMatrix);
    }
    posts.instanceMatrix.needsUpdate = true;
    scene.add(posts);

    // Low-poly leafy rounded bushes flanking the fence
    const bushCount = 156;
    const bushGeo = new THREE.DodecahedronGeometry(0.75, 0);
    bushGeo.translate(0, 0.55, 0);
    const bushes = new THREE.InstancedMesh(
      bushGeo,
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.82, flatShading: true }),
      bushCount
    );
    for (let i = 0; i < bushCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = 10 - Math.floor(i / 2) * 14.5;
      const x = side * (7.2 + edgeOffset + (i % 3) * 1.4);
      const s = 0.78 + ((i * 11) % 35) / 100;
      _dummyPos.set(x, 0, z);
      _dummyScale.set(s * 1.25, s * 0.85, s * 1.1);
      _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
      bushes.setMatrixAt(i, _dummyMatrix);
    }
    bushes.instanceMatrix.needsUpdate = true;
    scene.add(bushes);

    // Lush low-poly forest trees (leafy broad crowns + tall trunks)
    const treeCount = 246;
    const trunkGeo = new THREE.CylinderGeometry(0.24, 0.34, 2.7, 7);
    trunkGeo.translate(0, 1.35, 0);
    const trunks = new THREE.InstancedMesh(
      trunkGeo,
      new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.92 }),
      treeCount
    );
    const crownGeo = new THREE.DodecahedronGeometry(1.75, 0);
    crownGeo.translate(0, 3.85, 0);
    const crowns = new THREE.InstancedMesh(
      crownGeo,
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.75, flatShading: true }),
      treeCount
    );
    const topGeo = new THREE.DodecahedronGeometry(1.15, 0);
    topGeo.translate(0, 5.1, 0);
    const tops = new THREE.InstancedMesh(
      topGeo,
      new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.72, flatShading: true }),
      treeCount
    );

    for (let i = 0; i < treeCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = 12 - Math.floor(i / 2) * 9.2;
      const x = side * (10.2 + edgeOffset + (i % 4) * 3.1);
      const s = 0.85 + ((i * 19) % 45) / 100;
      _dummyPos.set(x, 0, z);
      _dummyScale.set(s, s, s);
      _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
      trunks.setMatrixAt(i, _dummyMatrix);
      crowns.setMatrixAt(i, _dummyMatrix);
      tops.setMatrixAt(i, _dummyMatrix);
      _colorTmp.setHSL(0.31 + ((i % 5) - 2) * 0.02, 0.56, 0.34 + (i % 3) * 0.05);
      crowns.setColorAt(i, _colorTmp);
    }
    trunks.instanceMatrix.needsUpdate = true;
    crowns.instanceMatrix.needsUpdate = true;
    tops.instanceMatrix.needsUpdate = true;
    if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
    trunks.computeBoundingSphere();
    crowns.computeBoundingSphere();
    scene.add(trunks);
    scene.add(crowns);
    scene.add(tops);
    return;
  }

  // Default Track Lari stadium trees
  const treeCount = 224;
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
    new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.75 }),
    treeCount
  );

  for (let i = 0; i < treeCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = 12 - Math.floor(i / 2) * 10;
    const x = side * (9.2 + edgeOffset + (i % 3) * 2.6);
    const s = 0.85 + ((i * 17) % 35) / 100;
    _dummyPos.set(x, 0, z);
    _dummyScale.set(s, s, s);
    _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
    trunks.setMatrixAt(i, _dummyMatrix);
    crowns.setMatrixAt(i, _dummyMatrix);
    _colorTmp.setHSL(0.36 + ((i % 5) - 2) * 0.015, 0.68, 0.42);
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
  type: 'coin' | 'point' | 'boost' | 'banana' | 'mousetrap' | 'log' | 'rock';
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

interface RemoteRigEntry {
  rig: CharacterModelRig;
  label: THREE.Sprite;
  z: number;
  slot: number;
  sig: string;
}

export default function RaceTrackCanvas({
  location,
  splitScreen,
  isRacing,
  onlineFourPlayer = false,
  mySlot = 0,
  p1Appearance,
  p1,
  p2Appearance,
  p2,
  opponentPlayer,
  opponentProgress = 0,
  opponentBoosting = false,
  remoteOpponents = [],
}: RaceTrackCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const clampedMySlot = Math.max(0, Math.min(3, mySlot));
  const p1CenterX = onlineFourPlayer ? LANE_4P_CENTERS[clampedMySlot] : LANE_P1_CENTER_X;
  const activeSubLaneW = onlineFourPlayer ? SUB_LANE_WIDTH_4P : SUB_LANE_WIDTH;

  const stateRef = useRef({
    splitScreen,
    onlineFourPlayer,
    mySlot: clampedMySlot,
    isRacing,
    p1,
    p2,
    opponentProgress,
    opponentBoosting,
    remoteOpponents,
  });
  stateRef.current = {
    splitScreen,
    onlineFourPlayer,
    mySlot: clampedMySlot,
    isRacing,
    p1,
    p2,
    opponentProgress,
    opponentBoosting,
    remoteOpponents,
  };

  const sceneRef = useRef<THREE.Scene | null>(null);
  const p1RigRef = useRef<CharacterModelRig | null>(null);
  const p2RigRef = useRef<CharacterModelRig | null>(null);
  const remoteRigsRef = useRef<Map<string, RemoteRigEntry>>(new Map());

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

    // Build selected 3D Location (widen edge clearance slightly for 4-lane online races)
    const edgeOffset = onlineFourPlayer ? 1.0 : 0;
    const trackWidth = onlineFourPlayer ? 12.8 : 10.8;
    buildLocationEnvironment(scene, location, isSoftwareGl, edgeOffset);

    // Main track (2 wide lanes or 4 online lanes)
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const trackTex = createTrackTexture(location, maxAniso, onlineFourPlayer);
    const track = new THREE.Mesh(
      new THREE.BoxGeometry(trackWidth, 0.12, TRACK_LENGTH + 36),
      new THREE.MeshStandardMaterial({ map: trackTex, roughness: 0.78, metalness: 0.05 })
    );
    track.position.set(0, -0.06, -TRACK_LENGTH / 2 + 2);
    track.receiveShadow = true;
    scene.add(track);

    if (location !== 'forest') {
      const curbMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
      const curbX = trackWidth / 2 + 0.2;
      [-curbX, curbX].forEach((x) => {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.25, TRACK_LENGTH + 36), curbMat);
        curb.position.set(x, 0.06, -TRACK_LENGTH / 2 + 2);
        curb.receiveShadow = true;
        scene.add(curb);
      });
    }

    // 8 Checkpoint Gates
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35, metalness: 0.2 });
    const beamMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.15 });
    const badgeTextures: THREE.CanvasTexture[] = [];
    const gateHalf = trackWidth / 2 - 0.1;

    GATE_POSITIONS.forEach((z, idx) => {
      const gate = new THREE.Group();
      gate.position.set(0, 0, z);

      [-gateHalf, gateHalf].forEach((x) => {
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 4.2, 12), pillarMat);
        pillar.position.set(x, 2.1, 0);
        gate.add(pillar);
      });

      const beam = new THREE.Mesh(new THREE.BoxGeometry(trackWidth + 0.2, 0.38, 0.3), beamMat);
      beam.position.set(0, 4.2, 0);
      gate.add(beam);

      const floorLine = new THREE.Mesh(
        new THREE.PlaneGeometry(trackWidth - 0.2, 0.65),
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
      new THREE.PlaneGeometry(trackWidth, 2.4),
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
      new THREE.BoxGeometry(trackWidth + 0.6, 1.0, 0.34),
      new THREE.MeshStandardMaterial({ map: checkTex, roughness: 0.4 })
    );
    finishBanner.position.set(0, 4.6, FINISH_Z);
    scene.add(finishBanner);

    [-(trackWidth / 2 + 0.1), trackWidth / 2 + 0.1].forEach((x) => {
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

    // Decorative colorful festival flag poles along the final sprint (last 115 units!)
    const flagColors = [0xf59e0b, 0xef4444, 0x0ea5e9, 0x10b981, 0xec4899];
    const poleMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.6 });
    for (let i = 0; i < 6; i++) {
      const fz = -975 - i * 18;
      [-(trackWidth / 2 + 0.8), trackWidth / 2 + 0.8].forEach((fx, sideIdx) => {
        const fPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.6, 8), poleMat);
        fPole.position.set(fx, 1.8, fz);
        scene.add(fPole);
        const pennant = new THREE.Mesh(
          new THREE.BoxGeometry(0.9, 0.55, 0.08),
          new THREE.MeshStandardMaterial({ color: flagColors[(i + sideIdx) % flagColors.length], roughness: 0.45 })
        );
        pennant.position.set(fx + (sideIdx === 0 ? 0.45 : -0.45), 3.3, fz);
        scene.add(pennant);
      });
    }

    const populateLaneItems = (owner: 'p1' | 'p2', laneCenterX: number) => {
      stretchStarts.forEach((zStart, sIdx) => {
        const zEnd = stretchEnds[sIdx];
        const span = zEnd - zStart; // negative (~ -120)

        // Fun Coin Streaks (2 trails of 3 coins each = 6 coins per stretch!)
        [0.10, 0.52].forEach((startRatio, trailIdx) => {
          const sub = subLanes[(sIdx + trailIdx * 2 + (owner === 'p2' ? 1 : 0)) % 3];
          for (let c = 0; c < 3; c++) {
            const z = zStart + span * (startRatio + c * 0.032);
            const m = new THREE.Group();
            const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.1, 20), coinMat);
            disc.rotation.x = Math.PI / 2;
            m.add(disc);
            m.position.set(laneCenterX + sub * activeSubLaneW, 0.85, z);
            scene.add(m);
            trackItems.push({ owner, type: 'coin', subLane: sub, zPos: z, mesh: m, triggered: false });
          }
        });

        // 3 Bonus Point Gems per stretch for extra reward feeling
        [0.29, 0.67, 0.89].forEach((ratio, idx) => {
          const sub = subLanes[(sIdx * 2 + idx + 1) % 3];
          const z = zStart + span * ratio;
          const m = new THREE.Group();
          const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.38, 0), pointMat);
          m.add(gem);
          m.position.set(laneCenterX + sub * activeSubLaneW, 0.95, z);
          scene.add(m);
          trackItems.push({ owner, type: 'point', subLane: sub, zPos: z, mesh: m, triggered: false });
        });

        // Speed Booster Ring every stretch (+ extra mid-boost on late stretches!)
        const boostRatios = sIdx >= 4 ? [0.42, 0.78] : [0.42];
        boostRatios.forEach((bRatio, bIdx) => {
          const bSub = subLanes[(sIdx + bIdx + 1) % 3];
          const bZ = zStart + span * bRatio;
          const bGroup = new THREE.Group();
          bGroup.add(new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.095, 10, 20), boostMat));
          bGroup.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), boostMat));
          bGroup.position.set(laneCenterX + bSub * activeSubLaneW, 0.9, bZ);
          scene.add(bGroup);
          trackItems.push({ owner, type: 'boost', subLane: bSub, zPos: bZ, mesh: bGroup, triggered: false });
        });

        // Escalating Obstacles across the longer 120m stretches (Warmup -> Challenging -> Final Sprint!)
        const trapCount = sIdx < 2 ? 2 : sIdx < 5 ? 4 : sIdx < 7 ? 5 : 6;
        const trapRatios = [0.21, 0.35, 0.49, 0.63, 0.75, 0.85];
        for (let t = 0; t < trapCount; t++) {
          const trapSub = subLanes[(sIdx + t * 2 + (owner === 'p2' ? 1 : 0)) % 3];
          const trapZ = zStart + span * trapRatios[t];
          let trapType: 'banana' | 'mousetrap' | 'log' | 'rock';
          if (location === 'forest') {
            const cycle: ('log' | 'rock' | 'banana' | 'mousetrap')[] = [
              'log',
              'rock',
              'banana',
              'mousetrap',
            ];
            trapType = cycle[(sIdx + t) % 4];
          } else {
            trapType = (sIdx + t) % 2 === 1 ? 'mousetrap' : 'banana';
          }
          const trapMesh =
            trapType === 'log'
              ? createLogObstacleMesh()
              : trapType === 'rock'
              ? createRockObstacleMesh()
              : trapType === 'mousetrap'
              ? createMouseTrapMesh()
              : createBananaPeelMesh();
          trapMesh.position.set(laneCenterX + trapSub * activeSubLaneW, 0, trapZ);
          scene.add(trapMesh);
          trackItems.push({
            owner,
            type: trapType,
            subLane: trapSub,
            zPos: trapZ,
            mesh: trapMesh,
            triggered: false,
          });
        }
      });
    };

    populateLaneItems('p1', p1CenterX);
    if (splitScreen) {
      populateLaneItems('p2', LANE_P2_CENTER_X);
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, cameraP1);
    }

    const simP1: SimRunnerState = {
      z: 0,
      x: p1CenterX,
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
        const speed = ctrl.boosting ? 16.4 : 9.4;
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

      const targetX = laneCenterX + ctrl.lane * activeSubLaneW;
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

          const itemX = laneCenterX + item.subLane * activeSubLaneW;
          const dx = Math.abs(sim.x - itemX);
          const dz = Math.abs(sim.z - item.zPos);

          if (
            item.type === 'banana' ||
            item.type === 'mousetrap' ||
            item.type === 'log' ||
            item.type === 'rock'
          ) {
            const hitHeight = item.type === 'log' || item.type === 'rock' ? 0.72 : 0.55;
            if (dx < 0.68 && dz < 0.78 && sim.jumpY < hitHeight) {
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
        } else if (item.type === 'log' || item.type === 'rock') {
          // Grounded static forest obstacles stay planted firmly on the dirt road
        } else {
          item.mesh.rotation.y = elapsed * 2.8;
          item.mesh.position.y = 0.85 + Math.sin(elapsed * 3.5 + i) * 0.12;
        }
      }

      const p1Running = stepRunner(
        'p1',
        p1CenterX,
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
      } else if (st.onlineFourPlayer) {
        // Animate up to 3 remote online opponents in their dedicated lanes
        st.remoteOpponents.forEach((opp, idx) => {
          const entry = remoteRigsRef.current.get(opp.uid);
          if (!entry) return;
          const laneX = LANE_4P_CENTERS[Math.max(0, Math.min(3, entry.slot))];
          const targetZ = (Math.min(100, Math.max(0, opp.trackProgress)) / 100) * FINISH_Z;
          entry.z = THREE.MathUtils.damp(entry.z, targetZ, opp.boostActive ? 8.5 : 5.2, delta);
          entry.rig.group.position.set(laneX, 0, entry.z);
          entry.rig.group.rotation.y = Math.PI;
          const oppMoving = st.isRacing && opp.trackProgress < 100 && opp.lastAction !== 'finished';
          animateCharacterRig(
            entry.rig,
            elapsed + 0.9 * (idx + 1),
            oppMoving ? (opp.boostActive ? 1.6 : 0.95) : 0,
            opp.boostActive,
            false,
            opp.lastAction === 'slipped'
          );
        });
      } else {
        // Single legacy remote ghost fallback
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
      const targetFov1 = st.p1.boosting && p1Running ? 66 : st.onlineFourPlayer ? 62 : 56;
      fovP1 = THREE.MathUtils.damp(fovP1, targetFov1, 5, delta);
      if (Math.abs(cameraP1.fov - fovP1) > 0.05) {
        cameraP1.fov = fovP1;
        cameraP1.updateProjectionMatrix();
      }
      _camPos.set(
        st.splitScreen
          ? simP1.x
          : st.onlineFourPlayer
          ? simP1.x * 0.35
          : simP1.x * 0.55 + p1CenterX * 0.45,
        st.onlineFourPlayer ? 4.8 : 3.9,
        simP1.z + (st.onlineFourPlayer ? 9.2 : 7.4)
      );
      cameraP1.position.lerp(_camPos, 1 - Math.exp(-7 * delta));
      _camTarget.set(
        st.splitScreen ? simP1.x : st.onlineFourPlayer ? simP1.x * 0.25 : simP1.x * 0.5,
        1.35,
        simP1.z - 7.5
      );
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
      remoteRigsRef.current.forEach((entry) => {
        scene.remove(entry.rig.group);
        entry.label.material.map?.dispose();
        entry.label.material.dispose();
        disposeObject3D(entry.rig.group);
      });
      remoteRigsRef.current.clear();
      badgeTextures.forEach((t) => t.dispose());
      trackTex.dispose();
      checkTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [location, splitScreen, onlineFourPlayer, p1CenterX]);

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
    rig.group.position.set(p1CenterX, 0, 0);
    rig.group.rotation.y = Math.PI;
    scene.add(rig.group);
    p1RigRef.current = rig;
  }, [
    location,
    splitScreen,
    onlineFourPlayer,
    p1CenterX,
    p1Appearance.characterType,
    p1Appearance.primaryColor,
    p1Appearance.accentColor,
    p1Appearance.accessory,
  ]);

  // Build / rebuild P2 rig (local splitScreen P2 only; online4P uses remoteOpponents)
  const effectiveP2 = splitScreen ? p2Appearance : onlineFourPlayer ? null : opponentPlayer;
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
    onlineFourPlayer,
    effectiveP2?.characterType,
    effectiveP2?.primaryColor,
    effectiveP2?.accentColor,
    effectiveP2?.accessory,
    opponentPlayer?.uid,
  ]);

  // Build / update up to 3 remote online opponent rigs with floating name labels
  const remoteSig = remoteOpponents
    .map(
      (o, idx) =>
        `${o.uid}:${o.slot ?? idx}:${o.characterType}:${o.primaryColor}:${o.accentColor}:${o.accessory}:${o.displayName}`
    )
    .join('|');
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || !onlineFourPlayer) return;

    const activeUids = new Set(remoteOpponents.map((o) => o.uid));
    remoteRigsRef.current.forEach((entry, uid) => {
      if (!activeUids.has(uid)) {
        scene.remove(entry.rig.group);
        entry.label.material.map?.dispose();
        entry.label.material.dispose();
        disposeObject3D(entry.rig.group);
        remoteRigsRef.current.delete(uid);
      }
    });

    const usedSlots = new Set<number>([clampedMySlot]);
    remoteOpponents.forEach((opp) => {
      let slot = typeof opp.slot === 'number' ? opp.slot : 0;
      if (usedSlots.has(slot)) {
        slot = [0, 1, 2, 3].find((s) => !usedSlots.has(s)) ?? slot;
      }
      usedSlots.add(slot);

      const sig = `${slot}:${opp.characterType}:${opp.primaryColor}:${opp.accentColor}:${opp.accessory}:${opp.displayName}`;
      const existing = remoteRigsRef.current.get(opp.uid);
      if (existing && existing.sig === sig) {
        existing.slot = slot;
        return;
      }

      if (existing) {
        scene.remove(existing.rig.group);
        existing.label.material.map?.dispose();
        existing.label.material.dispose();
        disposeObject3D(existing.rig.group);
      }

      const rig = buildCharacterModel({
        characterType: opp.characterType,
        primaryColor: opp.primaryColor,
        accentColor: opp.accentColor,
        accessory: opp.accessory,
      });
      const label = createNameSprite(opp.displayName, LANE_4P_COLORS[slot % 4]);
      rig.group.add(label);
      const startZ = (Math.min(100, Math.max(0, opp.trackProgress)) / 100) * FINISH_Z;
      rig.group.position.set(LANE_4P_CENTERS[slot % 4], 0, startZ);
      rig.group.rotation.y = Math.PI;
      scene.add(rig.group);
      remoteRigsRef.current.set(opp.uid, { rig, label, z: startZ, slot, sig });
    });
  }, [location, onlineFourPlayer, clampedMySlot, remoteSig, remoteOpponents]);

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
