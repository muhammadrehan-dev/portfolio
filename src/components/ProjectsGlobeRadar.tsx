"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ProjectItem, ProjectSector } from "@/data/projects";
import { generateLandDotPositions } from "@/data/worldLandMask";
import { HudSide } from "./HudTelemetryCard";

export type ViewMode = "globe" | "radar";

interface ProjectsGlobeRadarProps {
  projects: ProjectItem[];
  mode: ViewMode;
  zoom: number;
  selectedProject: ProjectItem | null;
  onSelectProject: (project: ProjectItem | null, side?: HudSide) => void;
  onHoverProject?: (project: ProjectItem | null, side?: HudSide) => void;
}

const PLANET_RADIUS = 1.18;
const RADAR_MAX_RADIUS = 1.62;
const RADAR_PLANE_Y = -0.3;

interface OrbitConfig {
  radius: number;
  speed: number;
  phase: number;
  quaternion: THREE.Quaternion;
}

function createOrbitConfigs(count: number): OrbitConfig[] {
  const configs: OrbitConfig[] = [];
  for (let i = 0; i < count; i++) {
    const radius = 1.46 + (i % 4) * 0.1;
    const speed = (i % 2 === 0 ? 1 : -1) * (0.14 + (i % 5) * 0.025);
    const phase = (i / count) * Math.PI * 2;

    // Distribute orbital inclinations evenly across 3D shells
    const tiltX = ((i % 5) - 2) * 0.34 + (i % 2 === 0 ? 0.14 : -0.14);
    const tiltZ = (((i * 3) % 7) - 3) * 0.24;
    const euler = new THREE.Euler(tiltX, (i * 0.618) % (Math.PI * 2), tiltZ);
    const quaternion = new THREE.Quaternion().setFromEuler(euler);

    configs.push({ radius, speed, phase, quaternion });
  }
  return configs;
}

function computeOrbitPosition(
  orbit: OrbitConfig,
  elapsedSec: number,
  out: THREE.Vector3
): THREE.Vector3 {
  const angle = orbit.phase + elapsedSec * orbit.speed;
  out.set(Math.cos(angle) * orbit.radius, 0, Math.sin(angle) * orbit.radius);
  out.applyQuaternion(orbit.quaternion);
  return out;
}

function computeRadarPositions(items: ProjectItem[]): THREE.Vector3[] {
  const sectorOrder: ProjectSector[] = [
    "Cybersecurity",
    "Enterprise",
    "Desktop",
    "Web & Mobile",
  ];
  const grouped = new Map<ProjectSector, ProjectItem[]>();
  for (const sector of sectorOrder) grouped.set(sector, []);
  for (const item of items) grouped.get(item.sector)?.push(item);

  const ordered: ProjectItem[] = [];
  for (const sector of sectorOrder) {
    ordered.push(...(grouped.get(sector) ?? []));
  }

  const posById = new Map<string, THREE.Vector3>();
  const ringPattern = [0.5, 0.88, 1.26, 0.68, 1.1, 1.46];

  ordered.forEach((item, slotIdx) => {
    const angle = (slotIdx / ordered.length) * Math.PI * 2 + 0.25;
    const radius = ringPattern[slotIdx % ringPattern.length];
    const elevation = -0.02 + (slotIdx % 3) * 0.11;
    posById.set(
      item.id,
      new THREE.Vector3(Math.cos(angle) * radius, elevation, Math.sin(angle) * radius)
    );
  });

  return items.map((item) => posById.get(item.id)!.clone());
}

function createCircleDotTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, 32, 32);
  ctx.beginPath();
  ctx.arc(16, 16, 12, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createDottedPlanet(dotTexture: THREE.Texture | null): THREE.Group {
  const group = new THREE.Group();

  // 1. Dark ocean occlusion sphere (oceans stay empty dark space)
  const coreGeo = new THREE.SphereGeometry(PLANET_RADIUS * 0.99, 40, 32);
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0x050505,
    transparent: true,
    opacity: 0.78,
  });
  group.add(new THREE.Mesh(coreGeo, coreMat));

  // 2. Dotted continents (white dots on land, transparent space for sea)
  const landCoords = generateLandDotPositions(PLANET_RADIUS * 1.003, 5400);
  const dotsGeo = new THREE.BufferGeometry();
  dotsGeo.setAttribute("position", new THREE.BufferAttribute(landCoords, 3));
  const dotsMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.032,
    map: dotTexture ?? undefined,
    alphaTest: 0.2,
    transparent: true,
    opacity: 0.85,
    sizeAttenuation: true,
  });
  group.add(new THREE.Points(dotsGeo, dotsMat));

  // 3. Subtle latitude/longitude graticule wireframe
  const gridMat = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.08,
  });
  const equatorMat = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.18,
  });

  const latCount = 8;
  const lonCount = 12;
  const segments = 64;
  const r = PLANET_RADIUS * 1.005;

  for (let i = 1; i < latCount; i++) {
    const phi = (i / latCount) * Math.PI;
    const ringR = Math.sin(phi) * r;
    const y = Math.cos(phi) * r;
    const pts: THREE.Vector3[] = [];
    for (let j = 0; j <= segments; j++) {
      const theta = (j / segments) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(theta) * ringR, y, Math.sin(theta) * ringR));
    }
    group.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        i === latCount / 2 ? equatorMat : gridMat
      )
    );
  }

  for (let i = 0; i < lonCount; i++) {
    const theta = (i / lonCount) * Math.PI * 2;
    const pts: THREE.Vector3[] = [];
    for (let j = 0; j <= segments; j++) {
      const phi = (j / segments) * Math.PI;
      pts.push(
        new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * r,
          Math.cos(phi) * r,
          Math.sin(phi) * Math.sin(theta) * r
        )
      );
    }
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), gridMat));
  }

  return group;
}

function createOrbitRings(orbits: OrbitConfig[]): {
  group: THREE.Group;
  lines: THREE.LineLoop[];
} {
  const group = new THREE.Group();
  const lines: THREE.LineLoop[] = [];
  const segments = 72;

  orbits.forEach((orbit) => {
    const pts: THREE.Vector3[] = [];
    for (let j = 0; j < segments; j++) {
      const a = (j / segments) * Math.PI * 2;
      const v = new THREE.Vector3(Math.cos(a) * orbit.radius, 0, Math.sin(a) * orbit.radius);
      v.applyQuaternion(orbit.quaternion);
      pts.push(v);
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.08,
    });
    const loop = new THREE.LineLoop(geo, mat);
    group.add(loop);
    lines.push(loop);
  });

  return { group, lines };
}

function createSatelliteMesh(projectIndex: number, projectId: string): {
  satGroup: THREE.Group;
  hitMesh: THREE.Mesh;
  haloMesh: THREE.Mesh;
} {
  const satGroup = new THREE.Group();

  // Invisible generous hitbox for effortless clicking & hovering
  const hitGeo = new THREE.SphereGeometry(0.115, 12, 12);
  const hitMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const hitMesh = new THREE.Mesh(hitGeo, hitMat);
  hitMesh.userData = { projectIndex, projectId };
  satGroup.add(hitMesh);

  // Satellite core bus
  const coreGeo = new THREE.BoxGeometry(0.036, 0.036, 0.052);
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  satGroup.add(new THREE.Mesh(coreGeo, coreMat));

  // Two solar panel wings flanking the core
  const wingGeo = new THREE.BoxGeometry(0.056, 0.005, 0.026);
  const wingMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.75,
  });
  const leftWing = new THREE.Mesh(wingGeo, wingMat);
  leftWing.position.x = -0.054;
  const rightWing = new THREE.Mesh(wingGeo, wingMat);
  rightWing.position.x = 0.054;
  satGroup.add(leftWing, rightWing);

  // Selection / hover halo ring
  const haloGeo = new THREE.RingGeometry(0.082, 0.095, 24);
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
  });
  const haloMesh = new THREE.Mesh(haloGeo, haloMat);
  satGroup.add(haloMesh);

  return { satGroup, hitMesh, haloMesh };
}

function createRadarGrid(radarPositions: THREE.Vector3[]): {
  group: THREE.Group;
  sweepGroup: THREE.Group;
} {
  const group = new THREE.Group();
  const ringMat = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.22,
  });
  const outerRingMat = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.45,
  });

  const ringRadii = [0.42, 0.82, 1.22, RADAR_MAX_RADIUS];
  const segments = 72;
  ringRadii.forEach((radius, idx) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, RADAR_PLANE_Y, Math.sin(a) * radius));
    }
    group.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        idx === ringRadii.length - 1 ? outerRingMat : ringMat
      )
    );
  });

  const spokePts: THREE.Vector3[] = [];
  const spokeCount = 12;
  for (let i = 0; i < spokeCount; i++) {
    const a = (i / spokeCount) * Math.PI * 2;
    spokePts.push(new THREE.Vector3(0, RADAR_PLANE_Y, 0));
    spokePts.push(
      new THREE.Vector3(
        Math.cos(a) * RADAR_MAX_RADIUS,
        RADAR_PLANE_Y,
        Math.sin(a) * RADAR_MAX_RADIUS
      )
    );
  }
  group.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(spokePts),
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.14 })
    )
  );

  const meshPts: THREE.Vector3[] = [];
  for (let i = 0; i < radarPositions.length; i++) {
    const p = radarPositions[i];
    meshPts.push(p.clone(), new THREE.Vector3(p.x, RADAR_PLANE_Y, p.z));
    const next = radarPositions[(i + 1) % radarPositions.length];
    meshPts.push(p.clone(), next.clone());
  }
  group.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(meshPts),
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16 })
    )
  );

  const sweepGroup = new THREE.Group();
  sweepGroup.position.y = RADAR_PLANE_Y + 0.004;

  const armGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(RADAR_MAX_RADIUS, 0, 0),
  ]);
  sweepGroup.add(
    new THREE.Line(
      armGeo,
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })
    )
  );

  const wedgeGeo = new THREE.CircleGeometry(RADAR_MAX_RADIUS, 32, 0, Math.PI / 5);
  wedgeGeo.rotateX(-Math.PI / 2);
  sweepGroup.add(
    new THREE.Mesh(
      wedgeGeo,
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    )
  );

  group.add(sweepGroup);
  return { group, sweepGroup };
}

export function ProjectsGlobeRadar({
  projects,
  mode,
  zoom,
  selectedProject,
  onSelectProject,
  onHoverProject,
}: ProjectsGlobeRadarProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const sideByIdRef = useRef<Record<string, HudSide>>({});
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const modeRef = useRef<ViewMode>(mode);
  const zoomRef = useRef<number>(zoom);
  const hoveredIdRef = useRef<string | null>(null);
  const selectedIdRef = useRef<string | null>(selectedProject?.id ?? null);
  const onSelectRef = useRef(onSelectProject);
  const onHoverRef = useRef(onHoverProject);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  useEffect(() => {
    hoveredIdRef.current = hoveredId;
  }, [hoveredId]);

  useEffect(() => {
    selectedIdRef.current = selectedProject?.id ?? null;
  }, [selectedProject]);

  useEffect(() => {
    onSelectRef.current = onSelectProject;
  }, [onSelectProject]);

  useEffect(() => {
    onHoverRef.current = onHoverProject;
  }, [onHoverProject]);

  const setHoveredProject = (project: ProjectItem | null) => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }

    if (project) {
      setHoveredId(project.id);
      const side = sideByIdRef.current[project.id] ?? "right";
      onHoverRef.current?.(project, side);
    } else {
      hoverTimeoutRef.current = setTimeout(() => {
        setHoveredId(null);
        onHoverRef.current?.(null);
      }, 90);
    }
  };

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const initW = Math.max(container.clientWidth, 1);
    const initH = Math.max(container.clientHeight, 1);
    let baseCameraZ = initW < 520 ? 5.9 : 5.15;
    const camera = new THREE.PerspectiveCamera(42, initW / initH, 0.1, 100);
    camera.position.set(0, 0.05, baseCameraZ / zoomRef.current);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(initW, initH);
    container.appendChild(renderer.domElement);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const dotTexture = createCircleDotTexture();
    const planetGroup = createDottedPlanet(dotTexture);
    const orbitConfigs = createOrbitConfigs(projects.length);
    const { group: orbitRingsGroup, lines: orbitLines } = createOrbitRings(orbitConfigs);
    const radarPositions = computeRadarPositions(projects);
    const { group: radarGroup, sweepGroup } = createRadarGrid(radarPositions);

    rootGroup.add(planetGroup);
    rootGroup.add(orbitRingsGroup);
    rootGroup.add(radarGroup);

    planetGroup.visible = modeRef.current === "globe";
    orbitRingsGroup.visible = modeRef.current === "globe";
    radarGroup.visible = modeRef.current === "radar";

    const satGroups: THREE.Group[] = [];
    const hitMeshes: THREE.Mesh[] = [];
    const haloMeshes: THREE.Mesh[] = [];
    const currentPositions: THREE.Vector3[] = [];
    const tmpOrbitPos = new THREE.Vector3();

    projects.forEach((project, i) => {
      const { satGroup, hitMesh, haloMesh } = createSatelliteMesh(i, project.id);
      const startPos =
        modeRef.current === "globe"
          ? computeOrbitPosition(orbitConfigs[i], 0, new THREE.Vector3())
          : radarPositions[i].clone();

      satGroup.position.copy(startPos);
      rootGroup.add(satGroup);
      satGroups.push(satGroup);
      hitMeshes.push(hitMesh);
      haloMeshes.push(haloMesh);
      currentPositions.push(startPos);
    });

    let rotX = modeRef.current === "radar" ? 0.55 : 0.22;
    let rotY = 0.4;
    let velX = 0;
    let velY = 0;
    let isDragging = false;
    let dragDistance = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let lastMode = modeRef.current;

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const projVec = new THREE.Vector3();
    const worldPos = new THREE.Vector3();
    const invRootQuat = new THREE.Quaternion();
    const invSatQuat = new THREE.Quaternion();
    const satTargetScale = new THREE.Vector3();
    const originVec = new THREE.Vector3(0, 0, 0);

    const updatePointerNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragDistance = 0;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      velX = 0;
      velY = 0;
      try {
        renderer.domElement.setPointerCapture(e.pointerId);
      } catch {
        // ignore if unsupported
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - lastPointerX;
        const dy = e.clientY - lastPointerY;
        dragDistance += Math.hypot(dx, dy);
        velY = dx * 0.0055;
        velX = dy * 0.0055;
        rotY += velY;
        rotX += velX;
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
      } else {
        updatePointerNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(hitMeshes, false);
        if (hits.length > 0) {
          const hitIdx = hits[0].object.userData.projectIndex as number;
          const hitProject = projects[hitIdx];
          if (hoveredIdRef.current !== hitProject.id) {
            if (hoverTimeoutRef.current) {
              clearTimeout(hoverTimeoutRef.current);
              hoverTimeoutRef.current = null;
            }
            setHoveredId(hitProject.id);
            onHoverRef.current?.(
              hitProject,
              sideByIdRef.current[hitProject.id] ?? "right"
            );
          }
        } else if (hoveredIdRef.current !== null) {
          setHoveredId(null);
          onHoverRef.current?.(null);
        }
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      try {
        renderer.domElement.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }

      if (dragDistance < 6) {
        updatePointerNdc(e.clientX, e.clientY);
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(hitMeshes, false);
        if (hits.length > 0) {
          const idx = hits[0].object.userData.projectIndex as number;
          const p = projects[idx];
          onSelectRef.current(p, sideByIdRef.current[p.id] ?? "right");
        } else if (selectedIdRef.current) {
          onSelectRef.current(null);
        }
      }
    };

    renderer.domElement.addEventListener("pointerdown", handlePointerDown);
    renderer.domElement.addEventListener("pointermove", handlePointerMove);
    renderer.domElement.addEventListener("pointerup", handlePointerUp);
    renderer.domElement.addEventListener("pointercancel", handlePointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      baseCameraZ = w < 520 ? 5.9 : 5.15;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let orbitElapsed = 0;
    let lastTimestamp = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt =
        lastTimestamp === 0 ? 0.016 : Math.min(0.05, (now - lastTimestamp) / 1000);
      lastTimestamp = now;

      const targetZ = baseCameraZ / Math.max(0.5, Math.min(2.0, zoomRef.current));
      camera.position.z += (targetZ - camera.position.z) * 0.14;

      const currentMode = modeRef.current;
      if (currentMode !== lastMode) {
        planetGroup.visible = currentMode === "globe";
        orbitRingsGroup.visible = currentMode === "globe";
        radarGroup.visible = currentMode === "radar";
        if (currentMode === "radar" && rotX < 0.35) {
          rotX = 0.55;
        }
        lastMode = currentMode;
      }

      const isInteracting = Boolean(hoveredIdRef.current || selectedIdRef.current || isDragging);
      if (currentMode === "globe") {
        // Slow down satellite revolution when inspecting/hovering so clicking is easy
        orbitElapsed += dt * (isInteracting ? 0.12 : 1.0);
        // Slowly rotate Earth on its axis
        planetGroup.rotation.y += dt * (isInteracting ? 0.02 : 0.08);
      }

      if (!isDragging) {
        rotY += velY;
        rotX += velX;
        velX *= 0.92;
        velY *= 0.92;

        if (!hoveredIdRef.current && !selectedIdRef.current) {
          rotY += currentMode === "globe" ? 0.0012 : 0.0014;
        }
      }

      if (currentMode === "radar") {
        rotX = Math.max(0.18, Math.min(1.15, rotX));
      } else {
        rotX = Math.max(-1.15, Math.min(1.15, rotX));
      }

      rootGroup.rotation.x = rotX;
      rootGroup.rotation.y = rotY;

      if (currentMode === "radar") {
        sweepGroup.rotation.y -= 0.016;
      }

      const w = container.clientWidth;
      const h = container.clientHeight;
      invRootQuat.copy(rootGroup.quaternion).invert();

      for (let i = 0; i < projects.length; i++) {
        const target =
          currentMode === "globe"
            ? computeOrbitPosition(orbitConfigs[i], orbitElapsed, tmpOrbitPos)
            : radarPositions[i];

        currentPositions[i].lerp(target, currentMode === "globe" ? 0.25 : 0.12);
        satGroups[i].position.copy(currentPositions[i]);

        if (currentMode === "globe") {
          satGroups[i].lookAt(originVec);
        } else {
          satGroups[i].rotation.set(0, 0, 0);
        }

        // Keep halo facing the camera cleanly
        invSatQuat.copy(satGroups[i].quaternion).invert();
        haloMeshes[i].quaternion
          .copy(camera.quaternion)
          .premultiply(invRootQuat)
          .premultiply(invSatQuat);

        const isActive =
          hoveredIdRef.current === projects[i].id ||
          selectedIdRef.current === projects[i].id;

        const scaleVal = isActive ? 1.48 : 1.0;
        satTargetScale.set(scaleVal, scaleVal, scaleVal);
        satGroups[i].scale.lerp(satTargetScale, 0.18);

        (haloMeshes[i].material as THREE.MeshBasicMaterial).opacity = isActive ? 0.95 : 0.25;
        (orbitLines[i].material as THREE.LineBasicMaterial).opacity = isActive ? 0.45 : 0.08;

        satGroups[i].getWorldPosition(worldPos);
        projVec.copy(worldPos).project(camera);

        const labelEl = labelRefs.current[i];
        if (labelEl) {
          const sx = (projVec.x * 0.5 + 0.5) * w;
          const sy = (-projVec.y * 0.5 + 0.5) * h;
          sideByIdRef.current[projects[i].id] = sx < w * 0.5 ? "left" : "right";

          const frontness =
            currentMode === "globe"
              ? Math.max(0, Math.min(1, (worldPos.z + 1.8) / 3.6))
              : Math.max(0.25, Math.min(1, (worldPos.z + 1.8) / 3.2));

          const opacity = isActive
            ? 1
            : currentMode === "globe"
            ? 0.25 + frontness * 0.75
            : 0.4 + frontness * 0.6;

          labelEl.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -145%)`;
          labelEl.style.opacity = opacity.toFixed(2);
          labelEl.style.zIndex = String(Math.round((1 - projVec.z) * 100));
        }
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
      renderer.domElement.removeEventListener("pointermove", handlePointerMove);
      renderer.domElement.removeEventListener("pointerup", handlePointerUp);
      renderer.domElement.removeEventListener("pointercancel", handlePointerUp);

      scene.traverse((obj) => {
        if (
          obj instanceof THREE.Mesh ||
          obj instanceof THREE.Line ||
          obj instanceof THREE.LineSegments ||
          obj instanceof THREE.Points
        ) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });

      dotTexture?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [projects]);

  return (
    <div
      ref={containerRef}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
      className="relative w-full h-[400px] sm:h-[470px] md:h-[550px] select-none touch-none overflow-visible"
    >
      {projects.map((project, i) => {
        const isHighlighted =
          hoveredId === project.id || selectedProject?.id === project.id;
        return (
          <button
            key={project.id}
            type="button"
            ref={(el) => {
              labelRefs.current[i] = el;
            }}
            onMouseEnter={() => setHoveredProject(project)}
            onMouseLeave={() => setHoveredProject(null)}
            onClick={(e) => {
              e.stopPropagation();
              onSelectProject(project, sideByIdRef.current[project.id] ?? "right");
            }}
            className={`absolute top-0 left-0 px-1.5 py-0.5 text-[9px] sm:text-[10px] md:text-[11px] font-bold uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
              isHighlighted
                ? "bg-white text-black shadow-[0_0_14px_rgba(255,255,255,0.45)]"
                : "bg-black/60 text-white/85 hover:bg-white hover:text-black"
            }`}
          >
            {project.name}
          </button>
        );
      })}
    </div>
  );
}
