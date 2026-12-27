import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { AvatarConfig } from '../types/game';
import {
  animateCharacterRig,
  buildCharacterModel,
  CharacterModelRig,
  disposeObject3D,
} from './characterBuilder';

interface PreviewCanvasProps {
  avatar: AvatarConfig;
}

function detectSoftwareGl(): boolean {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.45)');
    grad.addColorStop(0.6, 'rgba(15, 23, 42, 0.16)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function PreviewCanvas({ avatar }: PreviewCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rigRef = useRef<CharacterModelRig | null>(null);
  const targetYawRef = useRef<number>(0.45);
  const draggingRef = useRef<boolean>(false);
  const lastXRef = useRef<number>(0);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || 360;
    const height = container.clientHeight || 320;

    const scene = new THREE.Scene();
    scene.background = null;
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(0, 1.55, 4.1);
    camera.lookAt(0, 0.9, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // 3-point lighting
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x94a3b8, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.65);
    keyLight.position.set(3.5, 6, 4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 20;
    const d = 3;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.7);
    rimLight.position.set(-3, 3, -3);
    scene.add(rimLight);

    // Gleaming golden podium turntable disk
    const podiumGeo = new THREE.CylinderGeometry(1.38, 1.54, 0.22, 40);
    const podiumMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      roughness: 0.28,
      metalness: 0.25,
    });
    const podium = new THREE.Mesh(podiumGeo, podiumMat);
    podium.position.y = -0.11;
    podium.receiveShadow = true;
    scene.add(podium);

    const ringGeo = new THREE.TorusGeometry(1.4, 0.055, 14, 48);
    ringGeo.rotateX(Math.PI / 2);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.22,
      metalness: 0.65,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.y = 0.005;
    scene.add(ring);

    // Contact shadow plane
    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.7, 1.7),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.015;
    scene.add(shadowPlane);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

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

    let currentYaw = targetYawRef.current;
    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      if (!draggingRef.current) {
        targetYawRef.current += delta * 0.45;
      }
      currentYaw = THREE.MathUtils.damp(currentYaw, targetYawRef.current, 8, delta);

      if (rigRef.current) {
        rigRef.current.group.rotation.y = currentYaw;
        animateCharacterRig(rigRef.current, elapsed, 0.55, false, false);
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 320;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const dom = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      draggingRef.current = true;
      lastXRef.current = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = e.clientX - lastXRef.current;
      lastXRef.current = e.clientX;
      targetYawRef.current += dx * 0.012;
    };
    const onPointerUp = () => {
      draggingRef.current = false;
    };
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      if (rigRef.current) {
        scene.remove(rigRef.current.group);
        disposeObject3D(rigRef.current.group);
      }
      podiumGeo.dispose();
      podiumMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      shadowTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  // Update customized character inside existing scene cleanly
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    if (rigRef.current) {
      scene.remove(rigRef.current.group);
      disposeObject3D(rigRef.current.group);
    }

    const newRig = buildCharacterModel({
      characterType: avatar.characterType,
      primaryColor: avatar.primaryColor,
      accentColor: avatar.accentColor,
      accessory: avatar.accessory,
    });
    scene.add(newRig.group);
    rigRef.current = newRig;
  }, [avatar.characterType, avatar.primaryColor, avatar.accentColor, avatar.accessory]);

  return (
    <div
      className="relative w-full h-72 sm:h-80 rounded-2xl overflow-hidden border-[3px] border-amber-300 shadow-[0_6px_18px_rgba(15,23,42,0.18),inset_0_0_24px_rgba(255,255,255,0.65)] select-none"
      style={{
        background:
          'radial-gradient(ellipse at 50% 25%, #fffbeb 0%, #bae6fd 42%, #86efac 82%, #e07a5f 100%)',
      }}
    >
      {/* Subtle spotlight rays */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          background:
            'conic-gradient(from 180deg at 50% 100%, transparent 0deg, rgba(254,243,199,0.75) 18deg, transparent 36deg, transparent 58deg, rgba(255,255,255,0.6) 72deg, transparent 88deg)',
        }}
      />
      <div ref={mountRef} className="relative z-10 w-full h-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none relative z-20 -mt-11 mx-3 flex items-center justify-between gap-2 text-xs font-bold text-slate-800 bg-white/90 px-3 py-1.5 rounded-xl border-2 border-amber-300 shadow-sm">
        <span className="truncate">Geser kiri / kanan untuk putar 3D</span>
        <span className="font-extrabold text-amber-800 shrink-0 max-w-[120px] truncate">
          {avatar.displayName || 'Pelari'}
        </span>
      </div>
    </div>
  );
}
