'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { COLS, FILMS, ROWS } from '@/data/catalog';
import { getSeatPosition, parseSeatKey, seatKey } from '@/lib/seats';
import type { ViewMode } from '@/types/cinema';

interface CinemaScene3DProps {
  film: number | null;
  occupied: Set<string>;
  selected: string[];
  activeSeat: string | null;
  viewMode: ViewMode;
  isActive: boolean;
  onChangeViewMode: (mode: ViewMode) => void;
}

const VIEW_MODES: Array<[ViewMode, string]> = [
  ['seat', '👁 Do assento'],
  ['me', '🧍 Me ver'],
  ['room', '🏛 Sala inteira'],
];

function createPersonMesh(colorHex: number): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color: colorHex });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), mat);
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.5, 0.25), mat);
  head.position.set(0, 1.12, 0.05);
  torso.position.set(0, 0.78, 0.1);
  group.add(head, torso);
  return group;
}

export function CinemaScene3D({
  film,
  occupied,
  selected,
  activeSeat,
  viewMode,
  isActive,
  onChangeViewMode,
}: CinemaScene3DProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    viewMode,
    activeSeat,
    isActive,
    yaw: 0,
    pit: 0,
    orb: 0.5,
  });

  const sceneRefs = useRef<{
    mats: Record<string, THREE.MeshLambertMaterial>;
    figs: Record<string, THREE.Group>;
    me: THREE.Group;
    drawScreen: (filmIndex: number | null) => void;
    resize: () => void;
  } | null>(null);

  stateRef.current.viewMode = viewMode;
  stateRef.current.activeSeat = activeSeat;
  stateRef.current.isActive = isActive;

  useEffect(() => {
    stateRef.current.yaw = 0;
    stateRef.current.pit = 0;
  }, [activeSeat]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    host.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07060a);

    const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 80);
    camera.rotation.order = 'YXZ';

    scene.add(new THREE.AmbientLight(0x9a96b8, 0.85));
    const pointLight = new THREE.PointLight(0xffffff, 0.8, 45);
    pointLight.position.set(0, 5, 3);
    scene.add(pointLight);

    const walls = new THREE.Group();
    scene.add(walls);

    [
      [-8, 4.5, 8, 0.2, 10, 26],
      [8, 4.5, 8, 0.2, 10, 26],
      [0, 4.5, 17, 16, 10, 0.2],
      [0, 9.5, 8, 16, 0.2, 26],
    ].forEach(dims => {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(dims[3], dims[4], dims[5]),
        new THREE.MeshLambertMaterial({ color: 0x231d33 }),
      );
      mesh.position.set(dims[0], dims[1], dims[2]);
      walls.add(mesh);
    });

    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.2, 26),
      new THREE.MeshLambertMaterial({ color: 0x16121f }),
    );
    floor.position.set(0, -0.1, 8);
    scene.add(floor);

    const texCanvas = document.createElement('canvas');
    texCanvas.width = 512;
    texCanvas.height = 216;
    const screenTexture = new THREE.CanvasTexture(texCanvas);

    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(11, 4.6),
      new THREE.MeshBasicMaterial({ map: screenTexture }),
    );
    screenMesh.position.set(0, 3.3, 0);
    scene.add(screenMesh);

    const frameMesh = new THREE.Mesh(
      new THREE.BoxGeometry(11.4, 5, 0.1),
      new THREE.MeshLambertMaterial({ color: 0x050505 }),
    );
    frameMesh.position.set(0, 3.3, -0.08);
    scene.add(frameMesh);

    const drawScreen = (filmIndex: number | null) => {
      const f = FILMS[filmIndex ?? 0];
      const ctx = texCanvas.getContext('2d');
      if (!ctx || !f) return;
      const grad = ctx.createLinearGradient(0, 0, 512, 216);
      grad.addColorStop(0, f.c[0]);
      grad.addColorStop(1, f.c[1]);
      ctx.globalAlpha = 1;
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 216);
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'center';
      ctx.font = 'bold 40px sans-serif';
      ctx.fillText(f.t.toUpperCase(), 256, 115);
      ctx.font = '18px sans-serif';
      ctx.globalAlpha = 0.8;
      ctx.fillText(f.g, 256, 150);
      screenTexture.needsUpdate = true;
    };

    const mats: Record<string, THREE.MeshLambertMaterial> = {};
    const figs: Record<string, THREE.Group> = {};

    for (let r = 0; r < ROWS.length; r++) {
      const p0 = getSeatPosition(r, 0);
      const stepHeight = p0.y + 0.5;
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(15, stepHeight, 1.15),
        new THREE.MeshLambertMaterial({ color: 0x1d1829 }),
      );
      step.position.set(0, p0.y - stepHeight / 2, p0.z);
      scene.add(step);

      for (let c = 0; c < COLS; c++) {
        const p = getSeatPosition(r, c);
        const key = seatKey(r, c);
        const mat = new THREE.MeshLambertMaterial({ color: 0x8a2b3a });
        mats[key] = mat;

        const base = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.4, 0.7), mat);
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.8, 0.12), mat);
        base.position.set(p.x, p.y + 0.4, p.z);
        back.position.set(p.x, p.y + 0.9, p.z + 0.33);
        scene.add(base, back);

        const fig = createPersonMesh(0x6a6478);
        fig.position.set(p.x, p.y, p.z);
        scene.add(fig);
        figs[key] = fig;
      }
    }

    const me = createPersonMesh(0xf5c542);
    me.visible = false;
    scene.add(me);

    let drag: [number, number] | null = null;
    const canvas = renderer.domElement;

    const onPointerDown = (e: PointerEvent) => {
      drag = [e.clientX, e.clientY];
      canvas.setPointerCapture(e.pointerId);
    };
    const onPointerUp = () => {
      drag = null;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag[0];
      const dy = e.clientY - drag[1];
      drag = [e.clientX, e.clientY];
      if (stateRef.current.viewMode === 'seat') {
        stateRef.current.yaw = Math.max(-1.6, Math.min(1.6, stateRef.current.yaw - dx * 0.005));
        stateRef.current.pit = Math.max(-0.7, Math.min(0.9, stateRef.current.pit - dy * 0.004));
      } else {
        stateRef.current.orb -= dx * 0.006;
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('pointermove', onPointerMove);

    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };

    window.addEventListener('resize', resize);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    sceneRefs.current = { mats, figs, me, drawScreen, resize };

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const st = stateRef.current;
      if (!st.isActive) return;

      const parsed = st.activeSeat ? parseSeatKey(st.activeSeat) : null;
      walls.visible = st.viewMode !== 'room';

      if (st.viewMode === 'seat' && parsed) {
        const p = getSeatPosition(parsed[0], parsed[1]);
        camera.position.set(p.x, p.y + 1.15, p.z);
        camera.rotation.set(st.pit, st.yaw, 0);
        camera.fov = 70;
      } else if (st.viewMode === 'me' && parsed) {
        const p = getSeatPosition(parsed[0], parsed[1]);
        camera.fov = 60;
        camera.position.set(
          p.x + Math.sin(st.orb) * 3,
          p.y + 2.4,
          p.z + Math.cos(st.orb) * 3,
        );
        camera.lookAt(p.x, p.y + 1, p.z);
      } else {
        camera.fov = 55;
        camera.position.set(Math.sin(st.orb) * 17, 9, 8 + Math.cos(st.orb) * 17);
        camera.lookAt(0, 2.2, 6);
      }
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };

    resize();
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
      canvas.removeEventListener('pointermove', onPointerMove);
      screenTexture.dispose();
      renderer.dispose();
      canvas.remove();
      sceneRefs.current = null;
    };
  }, []);

  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;

    refs.drawScreen(film);

    for (const k in refs.mats) {
      const isOcc = occupied.has(k);
      refs.figs[k].visible = isOcc;
      refs.mats[k].color.set(
        isOcc
          ? 0x403b4c
          : k === activeSeat
            ? 0x4cd98a
            : selected.includes(k)
              ? 0xf5c542
              : 0x8a2b3a,
      );
    }

    refs.me.visible = viewMode === 'me' && !!activeSeat;
    if (activeSeat) {
      const parsed = parseSeatKey(activeSeat);
      const p = getSeatPosition(parsed[0], parsed[1]);
      refs.me.position.set(p.x, p.y, p.z);
    }

    if (isActive) {
      refs.resize();
    }
  }, [film, occupied, selected, activeSeat, viewMode, isActive]);

  return (
    <div className="host" ref={hostRef}>
      <div className="vm">
        {VIEW_MODES.map(([mode, label]) => (
          <button
            key={mode}
            type="button"
            className={viewMode === mode ? 'on' : ''}
            onClick={() => onChangeViewMode(mode)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="hint">
        {viewMode === 'seat' ? 'Arraste para olhar ao redor' : 'Arraste para girar a câmera'}
      </div>
    </div>
  );
}
