import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { BUILDINGS } from '../../data/seedData';
import type { AgentMessage, BuildingId, HealthColor, TruckEvent } from '../../types/lalanaar';

export type CameraMode = 'xarita' | 'uchish' | 'piyoda';

interface ShaharchaScene3DProps {
  dark: boolean;
  cameraMode: CameraMode;
  selectedBuilding: BuildingId | null;
  flyTarget: BuildingId | null;
  xray: boolean;
  showFlow: boolean;
  onlyProblems: boolean;
  buildingHealth: Record<BuildingId, HealthColor>;
  agentMessages: AgentMessage[];
  truckEvents: TruckEvent[];
  walkMoveRef: React.MutableRefObject<{ f: number; r: number }>;
  onSelectBuilding: (id: BuildingId) => void;
  onWebGLError: () => void;
}

const STATUS_HEX: Record<HealthColor, number> = {
  green: 0x16a34a,
  yellow: 0xd97706,
  red: 0xdc2626,
  gray: 0x64748b,
};

function makeLabelSprite(text: string, dark: boolean, sub?: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = sub ? 96 : 68;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = dark ? 'rgba(20, 20, 24, 0.88)' : 'rgba(255, 255, 255, 0.92)';
  ctx.strokeStyle = dark ? 'rgba(255,255,255,0.16)' : 'rgba(20,22,25,0.14)';
  ctx.lineWidth = 2;
  const r = 14;
  const w = canvas.width - 16;
  const h = canvas.height - 16;
  ctx.beginPath();
  ctx.roundRect(8, 8, w, h, r);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = dark ? '#F4F4F6' : '#141619';
  ctx.font = '600 26px Onest, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, sub ? 38 : canvas.height / 2 + 1);

  if (sub) {
    ctx.fillStyle = dark ? '#9B9BA6' : '#5D646E';
    ctx.font = '500 17px Onest, system-ui, sans-serif';
    ctx.fillText(sub, canvas.width / 2, 66);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(3.4, sub ? 1.0 : 0.72, 1);
  return sprite;
}

function makeZonePlate(label: string, colorHex: string, dark: boolean, w: number, d: number): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = dark ? 'rgba(30, 32, 38, 0.9)' : 'rgba(236, 238, 241, 0.95)';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = colorHex;
  ctx.globalAlpha = dark ? 0.45 : 0.35;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 492);
  ctx.globalAlpha = dark ? 0.65 : 0.55;
  ctx.fillStyle = colorHex;
  ctx.font = '700 32px Geologica, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, 28, 52);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92, metalness: 0.02 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), mat);
  mesh.receiveShadow = true;
  return mesh;
}

function createTruckMesh(): THREE.Group {
  const g = new THREE.Group();
  // Cargo box (Lal Anaar crimson accent)
  const cargo = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.52, 0.52),
    new THREE.MeshStandardMaterial({ color: 0x9b111e, roughness: 0.45, metalness: 0.15 })
  );
  cargo.position.set(-0.18, 0.42, 0);
  cargo.castShadow = true;
  g.add(cargo);

  // White stripe on cargo
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.97, 0.1, 0.54),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
  );
  stripe.position.set(-0.18, 0.42, 0);
  g.add(stripe);

  // Cab
  const cab = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.44, 0.48),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.2 })
  );
  cab.position.set(0.46, 0.36, 0);
  cab.castShadow = true;
  g.add(cab);

  // Windshield
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.18, 0.42),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.15, metalness: 0.6 })
  );
  glass.position.set(0.66, 0.42, 0);
  g.add(glass);

  // 4 Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.1, 10);
  wheelGeo.rotateX(Math.PI / 2);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 });
  const positions: [number, number][] = [
    [-0.42, 0.26],
    [-0.42, -0.26],
    [0.42, 0.26],
    [0.42, -0.26],
  ];
  for (const [wx, wz] of positions) {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.position.set(wx, 0.14, wz);
    g.add(w);
  }
  return g;
}

export function ShaharchaScene3D({
  dark,
  cameraMode,
  selectedBuilding,
  flyTarget,
  xray,
  showFlow,
  onlyProblems,
  buildingHealth,
  agentMessages,
  truckEvents,
  walkMoveRef,
  onSelectBuilding,
  onWebGLError,
}: ShaharchaScene3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const propsRef = useRef({
    dark,
    cameraMode,
    selectedBuilding,
    flyTarget,
    xray,
    showFlow,
    onlyProblems,
    buildingHealth,
    agentMessages,
    truckEvents,
    onSelectBuilding,
  });
  propsRef.current = {
    dark,
    cameraMode,
    selectedBuilding,
    flyTarget,
    xray,
    showFlow,
    onlyProblems,
    buildingHealth,
    agentMessages,
    truckEvents,
    onSelectBuilding,
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
    } catch {
      onWebGLError();
      return;
    }

    const w = el.clientWidth || 800;
    const h = el.clientHeight || 520;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(w, h);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const bgHex = propsRef.current.dark ? 0x111113 : 0xe9ecf0;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.Fog(bgHex, 30, 68);

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.2, 120);
    camera.position.set(0, 22, 23);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2.15;
    controls.minDistance = 6;
    controls.maxDistance = 42;
    controls.target.set(0, 0.5, 0.5);

    // Lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0x94a3b8, propsRef.current.dark ? 0.55 : 0.95);
    scene.add(hemi);
    const dir = new THREE.DirectionalLight(0xffffff, propsRef.current.dark ? 0.85 : 1.1);
    dir.position.set(16, 28, 14);
    dir.castShadow = true;
    dir.shadow.mapSize.width = 1024;
    dir.shadow.mapSize.height = 1024;
    dir.shadow.camera.near = 5;
    dir.shadow.camera.far = 70;
    const dCam = 20;
    dir.shadow.camera.left = -dCam;
    dir.shadow.camera.right = dCam;
    dir.shadow.camera.top = dCam;
    dir.shadow.camera.bottom = -dCam;
    dir.shadow.bias = -0.0005;
    scene.add(dir);

    // Extended ground plane
    const groundMat = new THREE.MeshStandardMaterial({
      color: propsRef.current.dark ? 0x16171b : 0xdde1e7,
      roughness: 0.96,
      metalness: 0,
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.06;
    ground.receiveShadow = true;
    scene.add(ground);

    const grid = new THREE.GridHelper(
      80,
      40,
      propsRef.current.dark ? 0x262830 : 0xcbd0d8,
      propsRef.current.dark ? 0x1e2027 : 0xd5dae2
    );
    grid.position.y = -0.04;
    scene.add(grid);

    // 5 Neighborhood zones (v13)
    const zonesGroup = new THREE.Group();
    const zoneDefs: { label: string; color: string; x: number; z: number; w: number; d: number }[] = [
      { label: 'MARKAZ', color: '#9B111E', x: 2.0, z: -0.5, w: 9.2, d: 6.4 },
      { label: 'SAVDO', color: '#1D4ED8', x: -7.5, z: -4.2, w: 10.6, d: 11.4 },
      { label: 'SANOAT', color: '#9A5000', x: 8.7, z: -2.5, w: 6.8, d: 11.6 },
      { label: 'MOLIYA', color: '#15803D', x: -4.6, z: 6.8, w: 6.4, d: 5.2 },
      { label: 'TEXNIK', color: '#475569', x: 6.7, z: 7.1, w: 10.6, d: 5.2 },
    ];
    for (const z of zoneDefs) {
      const plate = makeZonePlate(z.label, z.color, propsRef.current.dark, z.w, z.d);
      plate.position.set(z.x, 0, z.z);
      zonesGroup.add(plate);
    }
    scene.add(zonesGroup);

    // Perimeter low-poly tree grove (InstancedMesh)
    const treePositions: [number, number, number][] = [];
    for (let i = 0; i < 44; i++) {
      const angle = (i / 44) * Math.PI * 2;
      const radius = 17.5 + (i % 4) * 2.2;
      const tx = Math.cos(angle) * radius * 1.15;
      const tz = Math.sin(angle) * radius * 0.88;
      const sc = 0.8 + ((i * 17) % 10) * 0.045;
      treePositions.push([tx, tz, sc]);
    }
    const trunkGeo = new THREE.CylinderGeometry(0.12, 0.16, 0.7, 6);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 });
    const crownGeo = new THREE.ConeGeometry(0.55, 1.5, 6);
    const crownMat = new THREE.MeshStandardMaterial({
      color: propsRef.current.dark ? 0x1f3a2c : 0x4b7a5d,
      roughness: 0.85,
    });
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);
    const crowns = new THREE.InstancedMesh(crownGeo, crownMat, treePositions.length);
    const dummy = new THREE.Object3D();
    treePositions.forEach(([tx, tz, sc], idx) => {
      dummy.position.set(tx, 0.35 * sc, tz);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      trunks.setMatrixAt(idx, dummy.matrix);
      dummy.position.set(tx, 1.35 * sc, tz);
      dummy.updateMatrix();
      crowns.setMatrixAt(idx, dummy.matrix);
    });
    scene.add(trunks, crowns);

    // Roads connecting neighborhoods
    const roadMat = new THREE.MeshStandardMaterial({
      color: propsRef.current.dark ? 0x25272e : 0xbec4ce,
      roughness: 0.95,
    });
    const addRoad = (x1: number, z1: number, x2: number, z2: number, width = 0.95) => {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, 0.05, width), roadMat);
      mesh.position.set((x1 + x2) / 2, 0.04, (z1 + z2) / 2);
      mesh.rotation.y = -Math.atan2(dz, dx);
      mesh.receiveShadow = true;
      scene.add(mesh);
    };
    addRoad(-8.5, -5.5, -4.2, -7.2);
    addRoad(-4.2, -7.2, 0, 0);
    addRoad(0, 0, 4.2, -1.2);
    addRoad(4.2, -1.2, 8.4, -5.8);
    addRoad(8.4, -5.8, 9.0, 0.8);
    addRoad(9.0, 0.8, 0, 0);
    addRoad(0, 0, -9.2, 0.2);
    addRoad(-9.2, 0.2, -4.6, 6.8);
    addRoad(-4.6, 6.8, 3.2, 7.2);
    addRoad(3.2, 7.2, 6.8, 7.2);
    addRoad(6.8, 7.2, 10.1, 6.8);

    // Buildings (composite multi-part groups with 4 distinct X-ray floors + single worst-case roof beacon + agent booth)
    const clickableMeshes: THREE.Object3D[] = [];
    const buildingRefs = new Map<
      BuildingId,
      {
        group: THREE.Group;
        shellMats: THREE.MeshStandardMaterial[];
        layerMeshes: THREE.Mesh[];
        beaconMat: THREE.MeshStandardMaterial;
        beaconMesh: THREE.Mesh;
        ringMat: THREE.MeshBasicMaterial;
        boothCapMat?: THREE.MeshStandardMaterial;
        label: THREE.Sprite;
      }
    >();

    for (const b of BUILDINGS) {
      const g = new THREE.Group();
      g.position.set(b.pos[0], 0.06, b.pos[1]);
      g.userData.buildingId = b.id;

      const [bw, bh, bd] = b.size;
      const shellMats: THREE.MeshStandardMaterial[] = [];
      const layerMeshes: THREE.Mesh[] = [];

      // Plinth
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(bw + 0.32, 0.22, bd + 0.32),
        new THREE.MeshStandardMaterial({
          color: propsRef.current.dark ? 0x2a2c35 : 0xcbd0d8,
          roughness: 0.85,
        })
      );
      plinth.position.y = 0.11;
      plinth.receiveShadow = true;
      plinth.userData.buildingId = b.id;
      g.add(plinth);
      clickableMeshes.push(plinth);

      // 4 internal layers (Server, Baza, Mantiq, Ko'rinish)
      const layerColors = [0x475569, 0x1d4ed8, 0x0f766e, 0x9b111e];
      const floorH = (bh - 0.35) / 4;
      for (let f = 0; f < 4; f++) {
        const lMat = new THREE.MeshStandardMaterial({
          color: layerColors[f],
          roughness: 0.5,
          metalness: 0.15,
          transparent: true,
          opacity: 0.9,
        });
        const lMesh = new THREE.Mesh(
          new THREE.BoxGeometry(bw * 0.84, floorH * 0.62, bd * 0.84),
          lMat
        );
        lMesh.position.y = 0.25 + f * floorH + floorH * 0.45;
        lMesh.visible = false;
        g.add(lMesh);
        layerMeshes.push(lMesh);
      }

      // Outer architectural shell (stepped for central tower)
      const bodyMat = new THREE.MeshStandardMaterial({
        color: b.id === 'minora' ? (propsRef.current.dark ? 0x262024 : 0xf7f2f2) : propsRef.current.dark ? 0x272a33 : 0xffffff,
        roughness: 0.62,
        metalness: 0.08,
        transparent: true,
        opacity: 1,
      });
      shellMats.push(bodyMat);

      const body = new THREE.Mesh(new THREE.BoxGeometry(bw, bh - 0.25, bd), bodyMat);
      body.position.y = 0.22 + (bh - 0.25) / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      body.userData.buildingId = b.id;
      g.add(body);
      clickableMeshes.push(body);

      // Subtle glass ribbon bands
      const bandMat = new THREE.MeshStandardMaterial({
        color: propsRef.current.dark ? 0x3b4252 : 0xd5dce6,
        roughness: 0.22,
        metalness: 0.45,
        transparent: true,
        opacity: 0.92,
      });
      shellMats.push(bandMat);
      const bandCount = b.id === 'minora' ? 4 : 2;
      for (let i = 0; i < bandCount; i++) {
        const band = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.04, 0.18, bd + 0.04), bandMat);
        band.position.y = 0.75 + i * ((bh - 1.1) / Math.max(1, bandCount - 0.3));
        band.userData.buildingId = b.id;
        g.add(band);
      }

      // Roof parapet crown with brand/zone accent
      const crownMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(b.accent),
        roughness: 0.42,
        metalness: 0.2,
        transparent: true,
        opacity: 1,
      });
      shellMats.push(crownMat);
      const crown = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.1, 0.22, bd + 0.1), crownMat);
      crown.position.y = bh + 0.06;
      crown.castShadow = true;
      crown.userData.buildingId = b.id;
      g.add(crown);
      clickableMeshes.push(crown);

      // Central tower upper spire
      if (b.id === 'minora') {
        const spire = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 1.5), crownMat);
        spire.position.y = bh + 0.72;
        spire.castShadow = true;
        spire.userData.buildingId = b.id;
        g.add(spire);
        clickableMeshes.push(spire);
      }

      // Single worst-case roof beacon (v13 rule!)
      const health = propsRef.current.buildingHealth[b.id] || 'green';
      const beaconMat = new THREE.MeshStandardMaterial({
        color: STATUS_HEX[health],
        emissive: STATUS_HEX[health],
        emissiveIntensity: 0.65,
        roughness: 0.25,
      });
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 0.6, 8),
        new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.5 })
      );
      const beaconBaseY = b.id === 'minora' ? bh + 1.3 : bh + 0.2;
      pole.position.y = beaconBaseY + 0.28;
      g.add(pole);

      const beaconMesh = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), beaconMat);
      beaconMesh.position.y = beaconBaseY + 0.68;
      beaconMesh.userData.buildingId = b.id;
      g.add(beaconMesh);
      clickableMeshes.push(beaconMesh);

      // Selection ground ring
      const ringGeo = new THREE.RingGeometry(Math.max(bw, bd) * 0.68, Math.max(bw, bd) * 0.78, 32);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x9b111e,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.y = 0.08;
      g.add(ring);

      // Navbatchi agent sentry booth in front of building
      let boothCapMat: THREE.MeshStandardMaterial | undefined;
      if (b.agentId && b.id !== 'minora') {
        const booth = new THREE.Group();
        booth.position.set(0, 0, bd / 2 + 0.65);
        const stand = new THREE.Mesh(
          new THREE.CylinderGeometry(0.22, 0.26, 0.35, 10),
          new THREE.MeshStandardMaterial({ color: propsRef.current.dark ? 0x334155 : 0xe2e8f0, roughness: 0.7 })
        );
        stand.position.y = 0.175;
        booth.add(stand);

        const bodyFig = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.18, 0.42, 10),
          new THREE.MeshStandardMaterial({ color: new THREE.Color(b.accent), roughness: 0.5 })
        );
        bodyFig.position.y = 0.52;
        booth.add(bodyFig);

        const head = new THREE.Mesh(
          new THREE.SphereGeometry(0.13, 10, 8),
          new THREE.MeshStandardMaterial({ color: 0xf1d2b6, roughness: 0.6 })
        );
        head.position.y = 0.85;
        booth.add(head);

        boothCapMat = new THREE.MeshStandardMaterial({
          color: STATUS_HEX[health],
          emissive: STATUS_HEX[health],
          emissiveIntensity: 0.35,
        });
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 10), boothCapMat);
        cap.position.y = 0.97;
        booth.add(cap);

        g.add(booth);
      }

      // Building label sprite
      const label = makeLabelSprite(b.shortName, propsRef.current.dark);
      label.position.set(0, beaconBaseY + 1.45, 0);
      g.add(label);

      scene.add(g);
      buildingRefs.set(b.id, {
        group: g,
        shellMats,
        layerMeshes,
        beaconMat,
        beaconMesh,
        ringMat,
        boothCapMat,
        label,
      });
    }

    // Inter-agent message pipes + envelope pulses
    const pipesGroup = new THREE.Group();
    const pipePulses: { curve: THREE.QuadraticBezierCurve3; mesh: THREE.Mesh; speed: number; offset: number; active: boolean }[] = [];
    const byId = new Map(BUILDINGS.map((b) => [b.id, b]));
    propsRef.current.agentMessages.forEach((msg, idx) => {
      const a = byId.get(msg.fromBuilding);
      const c = byId.get(msg.toBuilding);
      if (!a || !c) return;
      const p1 = new THREE.Vector3(a.pos[0], a.size[1] * 0.65, a.pos[1]);
      const p3 = new THREE.Vector3(c.pos[0], c.size[1] * 0.65, c.pos[1]);
      const mid = p1.clone().add(p3).multiplyScalar(0.5);
      mid.y = Math.max(p1.y, p3.y) + 2.2;
      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p3);
      const tubeGeo = new THREE.TubeGeometry(curve, 18, msg.active ? 0.055 : 0.03, 6, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: msg.active ? 0xd97706 : 0x64748b,
        transparent: true,
        opacity: msg.active ? 0.65 : 0.22,
      });
      pipesGroup.add(new THREE.Mesh(tubeGeo, tubeMat));

      const env = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.18, 0.08),
        new THREE.MeshBasicMaterial({ color: msg.active ? 0xfbbf24 : 0x94a3b8 })
      );
      env.visible = msg.active;
      pipesGroup.add(env);
      pipePulses.push({ curve, mesh: env, speed: 0.22 + (idx % 3) * 0.05, offset: idx * 0.23, active: msg.active });
    });
    scene.add(pipesGroup);

    // Order flow guide line (Bot → Operator → Ombor → Garaj → Do'konlar → Kassa)
    const flowPoints = (['bot', 'operator', 'ombor', 'garaj', 'dokonlar', 'kassa'] as BuildingId[]).map((id) => {
      const b = byId.get(id)!;
      return new THREE.Vector3(b.pos[0], 0.28, b.pos[1]);
    });
    const flowCurve = new THREE.CatmullRomCurve3(flowPoints);
    const flowTube = new THREE.Mesh(
      new THREE.TubeGeometry(flowCurve, 64, 0.11, 8, false),
      new THREE.MeshBasicMaterial({ color: 0x9b111e, transparent: true, opacity: 0.72 })
    );
    flowTube.visible = propsRef.current.showFlow;
    scene.add(flowTube);

    // Event-driven delivery trucks
    const truckMap = new Map<string, { mesh: THREE.Group; curve: THREE.CatmullRomCurve3; start: number }>();

    // Raycaster for clicking buildings
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const id = hits[0].object.userData.buildingId as BuildingId | undefined;
        if (id) propsRef.current.onSelectBuilding(id);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // WASD keyboard for Piyoda mode
    const keys = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      if (propsRef.current.cameraMode !== 'piyoda') return;
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        keys.add(k);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Resize observer
    const ro = new ResizeObserver(() => {
      if (!el) return;
      const nw = el.clientWidth || 800;
      const nh = el.clientHeight || 520;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(el);

    let lastCamMode: CameraMode = propsRef.current.cameraMode;
    let lastFly: BuildingId | null = null;
    let lerpGoalPos: THREE.Vector3 | null = null;
    let lerpGoalTarget: THREE.Vector3 | null = null;
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (document.hidden) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const p = propsRef.current;

      // Sync theme background smoothly
      const targetBg = p.dark ? 0x111113 : 0xe9ecf0;
      (scene.background as THREE.Color).setHex(targetBg);
      if (scene.fog instanceof THREE.Fog) scene.fog.color.setHex(targetBg);

      // Handle camera mode switch
      if (p.cameraMode !== lastCamMode) {
        lastCamMode = p.cameraMode;
        if (p.cameraMode === 'xarita') {
          lerpGoalPos = new THREE.Vector3(0, 22, 23);
          lerpGoalTarget = new THREE.Vector3(0, 0.5, 0.5);
        } else if (p.cameraMode === 'piyoda') {
          lerpGoalPos = new THREE.Vector3(0, 2.2, 11.5);
          lerpGoalTarget = new THREE.Vector3(0, 1.8, 0);
        }
      }

      if (p.flyTarget && p.flyTarget !== lastFly) {
        lastFly = p.flyTarget;
        const b = byId.get(p.flyTarget);
        if (b) {
          lerpGoalTarget = new THREE.Vector3(b.pos[0], b.size[1] * 0.45, b.pos[1]);
          lerpGoalPos = new THREE.Vector3(b.pos[0] + 6.5, b.size[1] + 5.8, b.pos[1] + 7.8);
        }
      } else if (!p.flyTarget) {
        lastFly = null;
      }

      if (lerpGoalPos && lerpGoalTarget) {
        camera.position.lerp(lerpGoalPos, 0.09);
        controls.target.lerp(lerpGoalTarget, 0.09);
        if (camera.position.distanceTo(lerpGoalPos) < 0.15) {
          lerpGoalPos = null;
          lerpGoalTarget = null;
        }
      }

      // Piyoda walking (WASD + mobile buttons)
      if (p.cameraMode === 'piyoda' && !lerpGoalPos) {
        const fwd =
          (keys.has('w') || keys.has('arrowup') ? 1 : 0) -
          (keys.has('s') || keys.has('arrowdown') ? 1 : 0) +
          walkMoveRef.current.f;
        const right =
          (keys.has('d') || keys.has('arrowright') ? 1 : 0) -
          (keys.has('a') || keys.has('arrowleft') ? 1 : 0) +
          walkMoveRef.current.r;
        if (fwd !== 0 || right !== 0) {
          const dirVec = new THREE.Vector3();
          camera.getWorldDirection(dirVec);
          dirVec.y = 0;
          dirVec.normalize();
          const sideVec = new THREE.Vector3().crossVectors(dirVec, new THREE.Vector3(0, 1, 0)).normalize();
          const step = dirVec.multiplyScalar(fwd * dt * 8).add(sideVec.multiplyScalar(right * dt * 8));
          const nextX = THREE.MathUtils.clamp(camera.position.x + step.x, -15, 15);
          const nextZ = THREE.MathUtils.clamp(camera.position.z + step.z, -12, 13);
          const dx = nextX - camera.position.x;
          const dz = nextZ - camera.position.z;
          camera.position.x = nextX;
          camera.position.z = nextZ;
          camera.position.y = 2.2;
          controls.target.x += dx;
          controls.target.z += dz;
        }
      }

      // Update buildings state (beacon color, X-ray layers, onlyProblems dimming, selection ring)
      for (const b of BUILDINGS) {
        const ref = buildingRefs.get(b.id);
        if (!ref) continue;
        const hColor = p.buildingHealth[b.id] || 'green';
        const hex = STATUS_HEX[hColor];
        ref.beaconMat.color.setHex(hex);
        ref.beaconMat.emissive.setHex(hex);
        if (ref.boothCapMat) {
          ref.boothCapMat.color.setHex(hex);
          ref.boothCapMat.emissive.setHex(hex);
        }

        const isProblem = hColor === 'red' || hColor === 'yellow';
        const dim = p.onlyProblems && !isProblem && b.id !== 'minora';
        const targetOpacity = p.xray ? 0.2 : dim ? 0.22 : 1;
        for (const m of ref.shellMats) {
          m.opacity = targetOpacity;
          m.depthWrite = targetOpacity > 0.5;
        }
        for (const lm of ref.layerMeshes) {
          lm.visible = p.xray;
        }
        ref.label.material.opacity = dim ? 0.32 : 1;
        ref.ringMat.opacity = p.selectedBuilding === b.id ? 0.9 : 0;

        if (hColor === 'red') {
          const s = 1 + Math.sin(elapsed * 4.5) * 0.18;
          ref.beaconMesh.scale.set(s, s, s);
        } else {
          ref.beaconMesh.scale.set(1, 1, 1);
        }
      }

      // Animate message pulses
      for (const pp of pipePulses) {
        if (!pp.active) continue;
        const t = (elapsed * pp.speed + pp.offset) % 1;
        pp.mesh.position.copy(pp.curve.getPointAt(t));
        pp.mesh.rotation.y = elapsed * 2;
      }

      // Toggle flow line
      flowTube.visible = p.showFlow;

      // Sync real event-driven trucks
      const activeIds = new Set(p.truckEvents.map((e) => e.id));
      for (const ev of p.truckEvents) {
        if (!truckMap.has(ev.id)) {
          const pts = ev.route.map((rid) => {
            const b = byId.get(rid)!;
            return new THREE.Vector3(b.pos[0], 0.08, b.pos[1]);
          });
          const curve = new THREE.CatmullRomCurve3(pts);
          const mesh = createTruckMesh();
          scene.add(mesh);
          truckMap.set(ev.id, { mesh, curve, start: elapsed });
        }
      }
      for (const [id, tr] of truckMap.entries()) {
        if (!activeIds.has(id)) {
          scene.remove(tr.mesh);
          truckMap.delete(id);
          continue;
        }
        const progress = ((elapsed - tr.start) * 0.075) % 1;
        const pos = tr.curve.getPointAt(progress);
        const tangent = tr.curve.getTangentAt(progress);
        tr.mesh.position.copy(pos);
        tr.mesh.rotation.y = -Math.atan2(tangent.z, tangent.x);
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      controls.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => m.dispose());
        } else if (obj instanceof THREE.Sprite) {
          obj.material.map?.dispose();
          obj.material.dispose();
        }
      });
      renderer.dispose();
    };
    // Rebuild only on theme change so labels/plates update cleanly
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dark]);

  return <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing select-none" />;
}
