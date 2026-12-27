import * as THREE from 'three';
import { AccessoryType, CharacterType } from '../types/game';

export interface CharacterModelRig {
  group: THREE.Group;
  leftArm?: THREE.Object3D;
  rightArm?: THREE.Object3D;
  leftLeg?: THREE.Object3D;
  rightLeg?: THREE.Object3D;
  wheels?: THREE.Object3D[];
  tail?: THREE.Object3D;
  cape?: THREE.Object3D;
  bodyGroup: THREE.Group;
  boostFlame: THREE.Group;
}

export interface CharacterAppearance {
  characterType: CharacterType;
  primaryColor: string;
  accentColor: string;
  accessory: AccessoryType;
}

export const CHARACTER_OPTIONS: {
  id: CharacterType;
  label: string;
  desc: string;
  emoji: string;
  defaultPrimary?: string;
  defaultAccent?: string;
}[] = [
  { id: 'girl', label: 'Perempuan', desc: 'Pelari ceria dengan pita & sepatu sport', emoji: '👧' },
  { id: 'boy', label: 'Laki-laki', desc: 'Pelari tangkas dengan gaya atletik', emoji: '👦' },
  { id: 'animal', label: 'Hewan (Rubah)', desc: 'Rubah pintar lincah berekor lebat', emoji: '🦊' },
  { id: 'car', label: 'Mobil Balap', desc: 'Mobil kartun turbo beroda cepat', emoji: '🏎️' },
  {
    id: 'tedjo',
    label: 'Tedjo',
    desc: 'Bocah ceria berkaos kuning & celana pendek biru',
    emoji: '👦',
    defaultPrimary: '#FACC15',
    defaultAccent: '#2563EB',
  },
  {
    id: 'tini',
    label: 'Tini',
    desc: 'Pelari sporty berkucir kuda, bando ungu & tank top',
    emoji: '👩',
    defaultPrimary: '#EC4899',
    defaultAccent: '#9333EA',
  },
  {
    id: 'wasmo',
    label: 'Wasmo',
    desc: 'Pelari atletik berikat kepala biru & celana jogger',
    emoji: '🏃',
    defaultPrimary: '#38BDF8',
    defaultAccent: '#2563EB',
  },
];

export const PRIMARY_COLORS = [
  { name: 'Biru Langit', hex: '#0EA5E9' },
  { name: 'Merah Juara', hex: '#EF4444' },
  { name: 'Hijau Zamrud', hex: '#10B981' },
  { name: 'Ungu Ceria', hex: '#8B5CF6' },
  { name: 'Oranye Surya', hex: '#F97316' },
  { name: 'Merah Muda', hex: '#EC4899' },
];

export const ACCENT_COLORS = [
  { name: 'Kuning Emas', hex: '#F59E0B' },
  { name: 'Putih Salju', hex: '#F8FAFC' },
  { name: 'Biru Tua', hex: '#1E3A8A' },
  { name: 'Hijau Neon', hex: '#84CC16' },
  { name: 'Abu Metalik', hex: '#475569' },
  { name: 'Sian Terang', hex: '#06B6D4' },
];

export const ACCESSORY_OPTIONS: {
  id: AccessoryType;
  label: string;
  emoji: string;
}[] = [
  { id: 'none', label: 'Polos', emoji: '✨' },
  { id: 'crown', label: 'Mahkota', emoji: '👑' },
  { id: 'cap', label: 'Topi Sport', emoji: '🧢' },
  { id: 'glasses', label: 'Kacamata', emoji: '🕶️' },
  { id: 'cape', label: 'Sayap Jubah', emoji: '🦸' },
];

function createToonStandard(
  color: string | number,
  roughness: number,
  metalness = 0.05
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
  });
}

function addEyes(
  headGroup: THREE.Group,
  y: number,
  z: number,
  spread = 0.14
): void {
  const whiteMat = createToonStandard(0xffffff, 0.25, 0.05);
  const pupilMat = createToonStandard(0x0f172a, 0.15, 0.1);
  const eyeGeo = new THREE.SphereGeometry(0.085, 16, 16);
  const pupilGeo = new THREE.SphereGeometry(0.048, 14, 14);

  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(eyeGeo, whiteMat);
    eye.position.set(side * spread, y, z);
    eye.scale.set(0.95, 1.15, 0.65);
    headGroup.add(eye);

    const pupil = new THREE.Mesh(pupilGeo, pupilMat);
    pupil.position.set(side * spread, y, z + 0.045);
    headGroup.add(pupil);
  });
}

function addAccessory(
  headTarget: THREE.Group,
  bodyTarget: THREE.Group,
  accessory: AccessoryType,
  accentColor: string,
  isCar: boolean
): THREE.Object3D | undefined {
  if (accessory === 'none') return undefined;

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.22,
    metalness: 0.85,
  });
  const accMat = createToonStandard(accentColor, 0.35, 0.2);

  if (accessory === 'crown') {
    const crownGroup = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.2, 0.14, 16),
      goldMat
    );
    base.castShadow = true;
    crownGroup.add(base);

    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 8), goldMat);
      spike.position.set(Math.cos(angle) * 0.19, 0.12, Math.sin(angle) * 0.19);
      crownGroup.add(spike);
    }

    crownGroup.position.set(0, isCar ? 0.88 : 0.42, isCar ? -0.05 : 0);
    headTarget.add(crownGroup);
    return undefined;
  }

  if (accessory === 'cap') {
    const capGroup = new THREE.Group();
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.37, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
      accMat
    );
    dome.castShadow = true;
    capGroup.add(dome);

    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.38, 0.04, 18, 1, false, -0.9, 1.8),
      createToonStandard(0x1e293b, 0.55)
    );
    brim.position.set(0, 0.02, 0.14);
    capGroup.add(brim);

    if (isCar) {
      capGroup.scale.setScalar(0.85);
      capGroup.position.set(0, 0.82, -0.05);
    } else {
      capGroup.position.set(0, 0.14, 0);
    }
    headTarget.add(capGroup);
    return undefined;
  }

  if (accessory === 'glasses') {
    const glassGroup = new THREE.Group();
    const frameMat = createToonStandard(0x0f172a, 0.25, 0.6);
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      roughness: 0.1,
      metalness: 0.2,
      clearcoat: 1.0,
    });

    [-0.14, 0.14].forEach((x) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.022, 10, 20), frameMat);
      rim.position.set(x, 0, 0);
      glassGroup.add(rim);

      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.09, 16), lensMat);
      lens.position.set(x, 0, 0.005);
      glassGroup.add(lens);
    });

    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.024, 0.025), frameMat);
    glassGroup.add(bridge);

    if (isCar) {
      glassGroup.scale.setScalar(1.3);
      glassGroup.position.set(0, 0.52, 0.72);
    } else {
      glassGroup.position.set(0, 0.04, 0.36);
    }
    headTarget.add(glassGroup);
    return undefined;
  }

  if (accessory === 'cape') {
    const capeShape = new THREE.Shape();
    capeShape.moveTo(-0.26, 0);
    capeShape.lineTo(0.26, 0);
    capeShape.lineTo(0.42, -0.82);
    capeShape.lineTo(-0.42, -0.82);
    capeShape.closePath();

    const capeGeo = new THREE.ExtrudeGeometry(capeShape, {
      depth: 0.03,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    const capeMesh = new THREE.Mesh(capeGeo, accMat);
    capeMesh.castShadow = true;

    const capePivot = new THREE.Group();
    capePivot.add(capeMesh);
    if (isCar) {
      capePivot.position.set(0, 0.62, -0.78);
      capePivot.rotation.x = 0.85;
      capePivot.scale.set(0.9, 0.75, 1);
    } else {
      capePivot.position.set(0, 1.32, -0.24);
      capePivot.rotation.x = 0.28;
    }
    bodyTarget.add(capePivot);
    return capePivot;
  }

  return undefined;
}

function createBoostFlame(): THREE.Group {
  const flameGroup = new THREE.Group();
  const outerMat = new THREE.MeshBasicMaterial({
    color: 0x06b6d4,
    transparent: true,
    opacity: 0.85,
  });
  const innerMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.95,
  });

  [-0.18, 0.18].forEach((x) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.65, 12), outerMat);
    cone.rotation.x = -Math.PI / 2;
    cone.position.set(x, 0.35, -0.65);
    flameGroup.add(cone);

    const core = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.42, 10), innerMat);
    core.rotation.x = -Math.PI / 2;
    core.position.set(x, 0.35, -0.58);
    flameGroup.add(core);
  });

  flameGroup.visible = false;
  return flameGroup;
}

function buildHumanoidCharacter(
  type: 'girl' | 'boy',
  appearance: CharacterAppearance
): CharacterModelRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const skinMat = createToonStandard(0xfad3b4, 0.72, 0.02);
  const primaryMat = createToonStandard(appearance.primaryColor, 0.42, 0.12);
  const accentMat = createToonStandard(appearance.accentColor, 0.35, 0.25);
  const pantsMat = createToonStandard(0x1e293b, 0.78, 0.05);
  const hairMat = createToonStandard(type === 'girl' ? 0x3b2314 : 0x1e1b18, 0.65, 0.05);

  // Torso (primary silhouette)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.68, 18), primaryMat);
  torso.position.y = 1.02;
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Chest racing stripe (accent detail)
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.56, 0.5), accentMat);
  stripe.position.set(0, 1.02, 0.03);
  bodyGroup.add(stripe);

  // Head group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.66, 0);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 24, 20), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  addEyes(headGroup, 0.03, 0.31);

  // Hair styling
  if (type === 'girl') {
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.37, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    hairCap.rotation.x = -0.22;
    hairCap.position.y = 0.03;
    headGroup.add(hairCap);

    // Twin buns + ribbons
    [-0.3, 0.3].forEach((x) => {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), hairMat);
      bun.position.set(x, 0.24, -0.14);
      bun.castShadow = true;
      headGroup.add(bun);

      const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.028, 8, 14), accentMat);
      ribbon.position.set(x * 0.85, 0.19, -0.1);
      ribbon.rotation.y = Math.PI / 2;
      headGroup.add(ribbon);
    });
  } else {
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.365, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52),
      hairMat
    );
    hairCap.rotation.x = -0.25;
    hairCap.position.y = 0.04;
    headGroup.add(hairCap);

    // Spiky front tuft
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.2, 8), hairMat);
    tuft.position.set(0, 0.34, 0.18);
    tuft.rotation.x = 0.55;
    headGroup.add(tuft);
  }

  // Arms
  const makeArm = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.37, 1.3, 0);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.36, 8, 12), primaryMat);
    upper.position.y = -0.2;
    upper.castShadow = true;
    pivot.add(upper);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), skinMat);
    hand.position.y = -0.45;
    pivot.add(hand);

    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.07, 12), accentMat);
    band.position.y = -0.35;
    pivot.add(band);

    bodyGroup.add(pivot);
    return pivot;
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Legs + Sneakers grounded at y = 0
  const makeLeg = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.14, 0.68, 0);

    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.36, 8, 12), pantsMat);
    leg.position.y = -0.26;
    leg.castShadow = true;
    pivot.add(leg);

    // Sneaker (bottom at y = -0.68 -> world y = 0)
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.34), accentMat);
    shoe.position.set(0, -0.6, 0.06);
    shoe.castShadow = true;
    pivot.add(shoe);

    const sole = new THREE.Mesh(
      new THREE.BoxGeometry(0.21, 0.05, 0.35),
      createToonStandard(0xf8fafc, 0.6)
    );
    sole.position.set(0, -0.655, 0.06);
    pivot.add(sole);

    bodyGroup.add(pivot);
    return pivot;
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  const cape = addAccessory(headGroup, bodyGroup, appearance.accessory, appearance.accentColor, false);
  const boostFlame = createBoostFlame();
  bodyGroup.add(boostFlame);

  return {
    group: root,
    bodyGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    cape,
    boostFlame,
  };
}

function buildAnimalCharacter(appearance: CharacterAppearance): CharacterModelRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const furMat = createToonStandard(appearance.primaryColor, 0.72, 0.04);
  const bellyMat = createToonStandard(0xfef3c7, 0.78, 0.02);
  const accentMat = createToonStandard(appearance.accentColor, 0.35, 0.25);
  const noseMat = createToonStandard(0x0f172a, 0.2, 0.15);

  // Athletic torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.26, 0.66, 18), furMat);
  torso.position.y = 1.0;
  torso.castShadow = true;
  bodyGroup.add(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), bellyMat);
  belly.position.set(0, 0.98, 0.14);
  belly.scale.set(0.85, 1.25, 0.55);
  bodyGroup.add(belly);

  // Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.62, 0);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 22, 18), furMat);
  head.scale.set(1.08, 0.96, 1.0);
  head.castShadow = true;
  headGroup.add(head);

  // Snout + nose
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.28, 14), bellyMat);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, -0.06, 0.36);
  headGroup.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), noseMat);
  nose.position.set(0, -0.04, 0.49);
  headGroup.add(nose);

  addEyes(headGroup, 0.06, 0.31, 0.15);

  // Fox Ears
  [-0.22, 0.22].forEach((x, idx) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 10), furMat);
    ear.position.set(x, 0.38, -0.02);
    ear.rotation.z = idx === 0 ? 0.25 : -0.25;
    ear.castShadow = true;
    headGroup.add(ear);

    const innerEar = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 8), accentMat);
    innerEar.position.set(x, 0.36, 0.04);
    innerEar.rotation.z = idx === 0 ? 0.25 : -0.25;
    headGroup.add(innerEar);
  });

  // Bushy wagging tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.78, -0.26);
  const tailMesh = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.65, 14), furMat);
  tailMesh.rotation.x = -Math.PI * 0.65;
  tailMesh.position.set(0, 0.14, -0.26);
  tailMesh.castShadow = true;
  tailPivot.add(tailMesh);

  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), bellyMat);
  tailTip.position.set(0, 0.26, -0.5);
  tailPivot.add(tailTip);
  bodyGroup.add(tailPivot);

  // Arms & Legs
  const makeLimb = (x: number, y: number, isLeg: boolean) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    const mesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(isLeg ? 0.095 : 0.085, 0.34, 8, 12),
      furMat
    );
    mesh.position.y = -0.24;
    mesh.castShadow = true;
    pivot.add(mesh);

    if (isLeg) {
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.15, 0.32), accentMat);
      shoe.position.set(0, -0.58, 0.05);
      shoe.castShadow = true;
      pivot.add(shoe);
    }
    bodyGroup.add(pivot);
    return pivot;
  };

  const leftArm = makeLimb(-0.37, 1.28, false);
  const rightArm = makeLimb(0.37, 1.28, false);
  const leftLeg = makeLimb(-0.14, 0.66, true);
  const rightLeg = makeLimb(0.14, 0.66, true);

  const cape = addAccessory(headGroup, bodyGroup, appearance.accessory, appearance.accentColor, false);
  const boostFlame = createBoostFlame();
  bodyGroup.add(boostFlame);

  return {
    group: root,
    bodyGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    tail: tailPivot,
    cape,
    boostFlame,
  };
}

function buildCarCharacter(appearance: CharacterAppearance): CharacterModelRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: appearance.primaryColor,
    roughness: 0.22,
    metalness: 0.35,
    clearcoat: 1.0,
    clearcoatRoughness: 0.12,
  });
  const accentMat = createToonStandard(appearance.accentColor, 0.3, 0.5);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    roughness: 0.1,
    metalness: 0.2,
    clearcoat: 1.0,
  });
  const rubberMat = createToonStandard(0x18181b, 0.85, 0.05);
  const rimMat = createToonStandard(0xe2e8f0, 0.2, 0.85);
  const lightMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfde047,
    emissiveIntensity: 0.6,
    roughness: 0.2,
  });

  // Lower curved chassis via ExtrudeGeometry
  const chassisShape = new THREE.Shape();
  chassisShape.moveTo(-0.82, 0.18);
  chassisShape.lineTo(0.84, 0.18);
  chassisShape.quadraticCurveTo(0.96, 0.22, 0.92, 0.42);
  chassisShape.lineTo(0.45, 0.56);
  chassisShape.lineTo(0.2, 0.84);
  chassisShape.lineTo(-0.38, 0.84);
  chassisShape.lineTo(-0.62, 0.54);
  chassisShape.lineTo(-0.88, 0.52);
  chassisShape.quadraticCurveTo(-0.94, 0.3, -0.82, 0.18);

  const chassisGeo = new THREE.ExtrudeGeometry(chassisShape, {
    depth: 0.96,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 3,
  });
  chassisGeo.center();

  const chassis = new THREE.Mesh(chassisGeo, paintMat);
  // Rotate so +Z is forward along track
  chassis.rotation.y = -Math.PI / 2;
  chassis.position.y = 0.54;
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  bodyGroup.add(chassis);

  // Racing stripe down the hood/roof
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 1.48), accentMat);
  stripe.position.set(0, 0.62, 0.06);
  bodyGroup.add(stripe);

  // Windshield & side windows
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.24, 0.52), glassMat);
  windshield.position.set(0, 0.72, 0.18);
  windshield.rotation.x = -0.35;
  bodyGroup.add(windshield);

  // Cute cartoon eyes on front windshield
  const headAnchor = new THREE.Group();
  bodyGroup.add(headAnchor);
  addEyes(headAnchor, 0.72, 0.44, 0.18);

  // Rear Spoiler
  const spoilerWing = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.07, 0.24), accentMat);
  spoilerWing.position.set(0, 0.84, -0.78);
  spoilerWing.castShadow = true;
  bodyGroup.add(spoilerWing);

  [-0.32, 0.32].forEach((x) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.12), accentMat);
    strut.position.set(x, 0.72, -0.76);
    bodyGroup.add(strut);
  });

  // Headlights
  [-0.34, 0.34].forEach((x) => {
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 14), lightMat);
    lamp.rotation.x = Math.PI / 2;
    lamp.position.set(x, 0.42, 0.96);
    bodyGroup.add(lamp);
  });

  // 4 Wheels grounded at y = 0 (radius = 0.24 -> center y = 0.24)
  const wheels: THREE.Object3D[] = [];
  const wheelGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.18, 20);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.195, 12);
  rimGeo.rotateZ(Math.PI / 2);

  const wheelPositions: [number, number, number][] = [
    [-0.58, 0.24, 0.56],
    [0.58, 0.24, 0.56],
    [-0.58, 0.24, -0.54],
    [0.58, 0.24, -0.54],
  ];

  wheelPositions.forEach(([x, y, z]) => {
    const wheelGroup = new THREE.Group();
    wheelGroup.position.set(x, y, z);
    const tire = new THREE.Mesh(wheelGeo, rubberMat);
    tire.castShadow = true;
    wheelGroup.add(tire);

    const rim = new THREE.Mesh(rimGeo, rimMat);
    wheelGroup.add(rim);

    // Hubcap spoke detail
    const hub = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.05, 0.18), accentMat);
    wheelGroup.add(hub);

    bodyGroup.add(wheelGroup);
    wheels.push(wheelGroup);
  });

  const cape = addAccessory(headAnchor, bodyGroup, appearance.accessory, appearance.accentColor, true);
  const boostFlame = createBoostFlame();
  boostFlame.position.z = -0.35;
  bodyGroup.add(boostFlame);

  return {
    group: root,
    bodyGroup,
    wheels,
    cape,
    boostFlame,
  };
}

function buildNamedRunnerCharacter(
  type: 'tedjo' | 'tini' | 'wasmo',
  appearance: CharacterAppearance
): CharacterModelRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const skinColor = type === 'tedjo' ? 0xf6c39c : type === 'tini' ? 0xf7cdb0 : 0xf2bf98;
  const skinMat = createToonStandard(skinColor, 0.68, 0.02);
  const primaryMat = createToonStandard(appearance.primaryColor, 0.44, 0.08);
  const accentMat = createToonStandard(appearance.accentColor, 0.36, 0.16);
  const whiteMat = createToonStandard(0xf8fafc, 0.55, 0.05);
  const darkPantsMat = createToonStandard(type === 'tini' ? 0x52657a : 0x334155, 0.72, 0.05);
  const hairMat = createToonStandard(
    type === 'tedjo' ? 0x5b3216 : type === 'tini' ? 0x694228 : 0x1f2937,
    0.6,
    0.06
  );
  const mouthMat = createToonStandard(0x7f1d1d, 0.5, 0.05);

  // Torso sculpted to match each character's sporty outfit
  const torsoTop = type === 'tini' ? 0.23 : 0.28;
  const torsoBot = type === 'tini' ? 0.22 : 0.25;
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(torsoTop, torsoBot, 0.68, 20),
    primaryMat
  );
  torso.position.y = 1.04;
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Waist / Shorts hip block
  const hipMat = type === 'tedjo' ? accentMat : darkPantsMat;
  const hips = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.275, 0.24, 18), hipMat);
  hips.position.y = 0.68;
  hips.castShadow = true;
  bodyGroup.add(hips);

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 0.16, 12), skinMat);
  neck.position.y = 1.41;
  bodyGroup.add(neck);

  // Head group
  const headGroup = new THREE.Group();
  headGroup.position.set(0, type === 'tedjo' ? 1.72 : 1.69, 0);
  bodyGroup.add(headGroup);

  const headRadius = type === 'tedjo' ? 0.37 : 0.33;
  const head = new THREE.Mesh(new THREE.SphereGeometry(headRadius, 24, 20), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  // Cute ears
  [-1, 1].forEach((s) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), skinMat);
    ear.position.set(s * (headRadius - 0.02), -0.02, 0.0);
    ear.scale.set(0.65, 1, 0.85);
    headGroup.add(ear);
  });

  // Eyes & eyebrows & smile
  const eyeZ = headRadius - 0.03;
  addEyes(headGroup, 0.03, eyeZ, type === 'tedjo' ? 0.145 : 0.125);

  const browMat = createToonStandard(
    type === 'tedjo' ? 0x45220c : type === 'tini' ? 0x5c3820 : 0x111827,
    0.7
  );
  [-1, 1].forEach((s) => {
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.026, 0.03), browMat);
    brow.position.set(s * (type === 'tedjo' ? 0.145 : 0.125), 0.15, eyeZ + 0.015);
    brow.rotation.z = s * -0.08;
    headGroup.add(brow);
  });

  // Cheerful smile
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.075, 0.018, 8, 16, Math.PI),
    mouthMat
  );
  smile.position.set(0, -0.1, eyeZ + 0.01);
  smile.rotation.z = Math.PI;
  headGroup.add(smile);

  if (type === 'tedjo') {
    // Wide joyful grin teeth highlight
    const grin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.03), whiteMat);
    grin.position.set(0, -0.11, eyeZ + 0.015);
    headGroup.add(grin);

    // Voluminous swept-back spiky brown hair
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.395, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
      hairMat
    );
    hairCap.rotation.x = -0.22;
    hairCap.position.y = 0.04;
    hairCap.castShadow = true;
    headGroup.add(hairCap);

    const spikes: [number, number, number, number, number][] = [
      [0, 0.39, 0.12, -0.55, 0],
      [-0.14, 0.37, 0.08, -0.45, 0.32],
      [0.14, 0.37, 0.08, -0.45, -0.32],
      [-0.22, 0.28, -0.05, -0.2, 0.72],
      [0.22, 0.28, -0.05, -0.2, -0.72],
      [0, 0.38, -0.14, -0.85, 0],
    ];
    spikes.forEach(([x, y, z, rx, rz]) => {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.135, 0.28, 9), hairMat);
      tuft.position.set(x, y, z);
      tuft.rotation.set(rx, 0, rz);
      tuft.castShadow = true;
      headGroup.add(tuft);
    });
  } else if (type === 'tini') {
    // Sleek hair cap + bouncy ponytail + sport headband
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.355, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    hairCap.rotation.x = -0.2;
    hairCap.position.y = 0.03;
    hairCap.castShadow = true;
    headGroup.add(hairCap);

    // Purple / customizable sport headband
    const headband = new THREE.Mesh(
      new THREE.TorusGeometry(0.34, 0.042, 10, 28),
      accentMat
    );
    headband.position.set(0, 0.14, 0.01);
    headband.rotation.x = Math.PI / 2 - 0.35;
    headGroup.add(headband);

    // Ponytail at back
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.025, 8, 14), accentMat);
    tie.position.set(0, 0.02, -0.36);
    headGroup.add(tie);

    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 12), hairMat);
    tail.position.set(0, -0.06, -0.52);
    tail.rotation.x = -Math.PI * 0.65;
    tail.castShadow = true;
    headGroup.add(tail);
  } else {
    // Wasmo: swept-back dark athletic hair + bold front headband
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.355, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
      hairMat
    );
    hairCap.rotation.x = -0.24;
    hairCap.position.y = 0.06;
    hairCap.castShadow = true;
    headGroup.add(hairCap);

    const wave = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), hairMat);
    wave.scale.set(1.25, 0.72, 1.35);
    wave.position.set(0, 0.31, -0.02);
    headGroup.add(wave);

    const headband = new THREE.Mesh(
      new THREE.CylinderGeometry(0.348, 0.348, 0.085, 26, 1, true),
      accentMat
    );
    headband.position.set(0, 0.15, 0.01);
    headband.rotation.x = -0.15;
    headGroup.add(headband);
  }

  // Arms (Tini has sleeveless skin arms; Tedjo & Wasmo have short sleeves)
  const makeArm = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * (type === 'tini' ? 0.31 : 0.36), 1.3, 0);

    if (type !== 'tini') {
      const sleeve = new THREE.Mesh(
        new THREE.CylinderGeometry(0.095, 0.088, 0.22, 12),
        primaryMat
      );
      sleeve.position.y = -0.08;
      sleeve.castShadow = true;
      pivot.add(sleeve);
    } else {
      const strap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.075, 0.075, 0.08, 10),
        primaryMat
      );
      strap.position.y = -0.02;
      pivot.add(strap);
    }

    const arm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.072, 0.34, 8, 12),
      skinMat
    );
    arm.position.y = -0.25;
    arm.castShadow = true;
    pivot.add(arm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 12), skinMat);
    hand.position.y = -0.46;
    pivot.add(hand);

    bodyGroup.add(pivot);
    return pivot;
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Legs + Socks + Sneakers grounded at y = 0
  const makeLeg = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.14, 0.66, 0);

    if (type === 'tedjo') {
      // Blue shorts leg with white side stripe + skin shin + white sock + blue sneaker
      const shortLeg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.125, 0.115, 0.26, 14),
        accentMat
      );
      shortLeg.position.y = -0.09;
      shortLeg.castShadow = true;
      pivot.add(shortLeg);

      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.24, 0.06), whiteMat);
      stripe.position.set(side * 0.115, -0.09, 0);
      pivot.add(stripe);

      const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.28, 8, 12), skinMat);
      shin.position.y = -0.34;
      shin.castShadow = true;
      pivot.add(shin);

      const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.08, 0.12, 12), whiteMat);
      sock.position.y = -0.5;
      pivot.add(sock);
    } else if (type === 'tini') {
      // Full slate athletic leggings
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.42, 8, 12), darkPantsMat);
      leg.position.y = -0.28;
      leg.castShadow = true;
      pivot.add(leg);
    } else {
      // Wasmo: cropped dark jogger pants + bare ankle + accent sock
      const cropPant = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.098, 0.3, 8, 12),
        darkPantsMat
      );
      cropPant.position.y = -0.2;
      cropPant.castShadow = true;
      pivot.add(cropPant);

      const ankle = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.072, 0.16, 12), skinMat);
      ankle.position.y = -0.43;
      pivot.add(ankle);

      const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.079, 0.078, 0.11, 12), accentMat);
      sock.position.y = -0.51;
      pivot.add(sock);
    }

    // Sport sneaker grounded at y = -0.66 -> world y = 0
    const shoeMat = type === 'wasmo' ? createToonStandard(0xe2e8f0, 0.35, 0.1) : accentMat;
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.15, 0.34), shoeMat);
    shoe.position.set(0, -0.585, 0.06);
    shoe.castShadow = true;
    pivot.add(shoe);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.205, 0.048, 0.355), whiteMat);
    sole.position.set(0, -0.636, 0.06);
    pivot.add(sole);

    bodyGroup.add(pivot);
    return pivot;
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  const cape = addAccessory(headGroup, bodyGroup, appearance.accessory, appearance.accentColor, false);
  const boostFlame = createBoostFlame();
  bodyGroup.add(boostFlame);

  return {
    group: root,
    bodyGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    cape,
    boostFlame,
  };
}

export function buildCharacterModel(appearance: CharacterAppearance): CharacterModelRig {
  switch (appearance.characterType) {
    case 'girl':
      return buildHumanoidCharacter('girl', appearance);
    case 'boy':
      return buildHumanoidCharacter('boy', appearance);
    case 'animal':
      return buildAnimalCharacter(appearance);
    case 'car':
      return buildCarCharacter(appearance);
    case 'tedjo':
      return buildNamedRunnerCharacter('tedjo', appearance);
    case 'tini':
      return buildNamedRunnerCharacter('tini', appearance);
    case 'wasmo':
      return buildNamedRunnerCharacter('wasmo', appearance);
  }
}

export function animateCharacterRig(
  rig: CharacterModelRig,
  elapsed: number,
  speedFactor: number,
  isBoosting: boolean,
  isStumbling: boolean,
  isFallen = false
): void {
  const phase = elapsed * (7.5 + speedFactor * 4.5);

  if (isFallen) {
    // Comical banana-peel slip and flop onto back
    rig.bodyGroup.rotation.x = THREE.MathUtils.damp(rig.bodyGroup.rotation.x, -Math.PI * 0.48, 12, 0.016);
    rig.bodyGroup.rotation.z = Math.sin(elapsed * 22) * 0.18;
    rig.bodyGroup.position.y = 0.28;
    rig.boostFlame.visible = false;
    if (rig.leftArm && rig.rightArm) {
      rig.leftArm.rotation.x = -1.6 + Math.sin(elapsed * 18) * 0.4;
      rig.rightArm.rotation.x = -1.6 - Math.sin(elapsed * 18) * 0.4;
    }
    if (rig.leftLeg && rig.rightLeg) {
      rig.leftLeg.rotation.x = 0.5 + Math.sin(elapsed * 20) * 0.3;
      rig.rightLeg.rotation.x = -0.3 - Math.sin(elapsed * 20) * 0.3;
    }
    return;
  }

  if (isStumbling) {
    rig.bodyGroup.rotation.z = Math.sin(elapsed * 28) * 0.14;
    rig.bodyGroup.position.y = 0;
    rig.boostFlame.visible = false;
    return;
  }

  rig.bodyGroup.rotation.z = THREE.MathUtils.damp(rig.bodyGroup.rotation.z, 0, 10, 0.016);
  rig.boostFlame.visible = isBoosting;
  if (isBoosting) {
    const flicker = 0.85 + Math.sin(elapsed * 40) * 0.25;
    rig.boostFlame.scale.set(1, 1, flicker);
  }

  if (rig.wheels && rig.wheels.length > 0) {
    const spin = speedFactor > 0.05 ? elapsed * (10 + speedFactor * 10) : 0;
    rig.wheels.forEach((w) => {
      w.rotation.x = spin;
    });
    // Subtle engine vibration bounce
    rig.bodyGroup.position.y =
      speedFactor > 0.05 ? Math.abs(Math.sin(elapsed * 22)) * 0.025 : 0;
    rig.bodyGroup.rotation.x = isBoosting ? -0.05 : 0;
  } else {
    const stride = speedFactor > 0.05 ? 0.72 : 0.12;
    const bounce = speedFactor > 0.05 ? Math.abs(Math.sin(phase)) * 0.11 : Math.sin(elapsed * 3) * 0.02;
    rig.bodyGroup.position.y = bounce;
    rig.bodyGroup.rotation.x = isBoosting ? 0.18 : speedFactor > 0.05 ? 0.08 : 0;

    if (rig.leftLeg && rig.rightLeg) {
      rig.leftLeg.rotation.x = Math.sin(phase) * stride;
      rig.rightLeg.rotation.x = -Math.sin(phase) * stride;
    }
    if (rig.leftArm && rig.rightArm) {
      rig.leftArm.rotation.x = -Math.sin(phase) * stride * 0.9;
      rig.rightArm.rotation.x = Math.sin(phase) * stride * 0.9;
    }
  }

  if (rig.tail) {
    rig.tail.rotation.y = Math.sin(elapsed * 9) * 0.35;
  }

  if (rig.cape) {
    rig.cape.rotation.x = 0.28 + (isBoosting ? 0.55 : 0.15) + Math.sin(elapsed * 12) * 0.08;
  }
}

export function disposeObject3D(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
      if (Array.isArray(child.material)) {
        child.material.forEach((m) => m.dispose());
      } else {
        child.material.dispose();
      }
    }
  });
}
