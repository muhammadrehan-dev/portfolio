"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { SecurityMilestone } from "@/data/security";
import { HudSide } from "./HudTelemetryCard";

interface SecurityGyroscopeProps {
  milestones: SecurityMilestone[];
  zoom: number;
  selectedMilestone: SecurityMilestone | null;
  onSelectMilestone: (milestone: SecurityMilestone | null, side?: HudSide) => void;
  onHoverMilestone?: (milestone: SecurityMilestone | null, side?: HudSide) => void;
}

const RING_RADII = [0.78, 1.08, 1.38, 1.68];
const RING_TILTS: Array<[number, number, number]> = [
  [0.45, 0.2, 0.15],
  [-0.55, 0.75, -0.3],
  [0.82, -0.45, 0.52],
  [-0.3, -0.85, -0.62],
];
const RING_SPEEDS = [0.32, -0.24, 0.19, -0.15];

function createCipherRing(
  radius: number,
  tickCount: number
): {
  ringGroup: THREE.Group;
  primaryMat: THREE.LineBasicMaterial;
} {
  const ringGroup = new THREE.Group();
  const segments = 96;

  // Main ring
  const mainPts: THREE.Vector3[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    mainPts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
  }
  const primaryMat = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.32,
  });
  ringGroup.add(
    new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(mainPts), primaryMat)
  );

  // Inner subtle track
  const innerR = radius - 0.045;
  const innerPts: THREE.Vector3[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    innerPts.push(new THREE.Vector3(Math.cos(a) * innerR, Math.sin(a) * innerR, 0));
  }
  ringGroup.add(
    new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(innerPts),
      new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.11,
      })
    )
  );

  // Cipher tick marks around perimeter
  const tickPts: THREE.Vector3[] = [];
  for (let i = 0; i < tickCount; i++) {
    const a = (i / tickCount) * Math.PI * 2;
    const tickLen = i % 4 === 0 ? 0.055 : 0.025;
    tickPts.push(
      new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0),
      new THREE.Vector3(
        Math.cos(a) * (radius + tickLen),
        Math.sin(a) * (radius + tickLen),
        0
      )
    );
  }
  ringGroup.add(
    new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(tickPts),
      new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.24,
      })
    )
  );

  return { ringGroup, primaryMat };
}

export function SecurityGyroscope({
  milestones,
  zoom,
  selectedMilestone,
  onSelectMilestone,
  onHoverMilestone,
}: SecurityGyroscopeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const sideByIdRef = useRef<Record<string, HudSide>>({});
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const zoomRef = useRef<number>(zoom);
  const hoveredIdRef = useRef<string | null>(null);
  const selectedIdRef = useRef<string | null>(selectedMilestone?.id ?? null);
  const onSelectRef = useRef(onSelectMilestone);
  const onHoverRef = useRef(onHoverMilestone);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  useEffect(() => {
    hoveredIdRef.current = hoveredId;
  }, [hoveredId]);

  useEffect(() => {
    selectedIdRef.current = selectedMilestone?.id ?? null;
  }, [selectedMilestone]);

  useEffect(() => {
    onSelectRef.current = onSelectMilestone;
  }, [onSelectMilestone]);

  useEffect(() => {
    onHoverRef.current = onHoverMilestone;
  }, [onHoverMilestone]);

  const setHoveredMilestone = (milestone: SecurityMilestone | null) => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }

    if (milestone) {
      setHoveredId(milestone.id);
      const side = sideByIdRef.current[milestone.id] ?? "right";
      onHoverRef.current?.(milestone, side);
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
    let baseCameraZ = initW < 520 ? 5.8 : 5.0;
    const camera = new THREE.PerspectiveCamera(42, initW / initH, 0.1, 100);
    camera.position.set(0, 0, baseCameraZ / zoomRef.current);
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

    // Central Cryptographic Core (outer icosahedron + inner octahedron crystal)
    const outerCoreGeo = new THREE.IcosahedronGeometry(0.36, 0);
    const outerCoreWire = new THREE.WireframeGeometry(outerCoreGeo);
    outerCoreGeo.dispose();
    const outerCoreMesh = new THREE.LineSegments(
      outerCoreWire,
      new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.72,
      })
    );
    rootGroup.add(outerCoreMesh);

    const innerCoreGeo = new THREE.OctahedronGeometry(0.16, 0);
    const innerCoreMesh = new THREE.Mesh(
      innerCoreGeo,
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.9,
      })
    );
    rootGroup.add(innerCoreMesh);

    // 4 Counter-Rotating Gyroscope Rings + Milestone Nodes
    const nodeGeo = new THREE.SphereGeometry(0.052, 16, 16);
    const haloGeo = new THREE.RingGeometry(0.082, 0.098, 24);
    const hitGeo = new THREE.SphereGeometry(0.14, 12, 12);
    const hitMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    const gimbalGroups: THREE.Group[] = [];
    const spinRings: THREE.Group[] = [];
    const ringMaterials: THREE.LineBasicMaterial[] = [];
    const nodeMeshes: THREE.Mesh[] = [];
    const haloMeshes: THREE.Mesh[] = [];
    const hitMeshes: THREE.Mesh[] = [];

    milestones.forEach((m, i) => {
      const radius = RING_RADII[i % RING_RADII.length];
      const tilt = RING_TILTS[i % RING_TILTS.length];

      const gimbal = new THREE.Group();
      gimbal.rotation.set(tilt[0], tilt[1], tilt[2]);
      rootGroup.add(gimbal);
      gimbalGroups.push(gimbal);

      const { ringGroup, primaryMat } = createCipherRing(radius, 24 + i * 8);
      gimbal.add(ringGroup);
      spinRings.push(ringGroup);
      ringMaterials.push(primaryMat);

      // Mount milestone node at angle on the ring
      const startAngle = (i / milestones.length) * Math.PI * 2 + 0.6;
      const nx = Math.cos(startAngle) * radius;
      const ny = Math.sin(startAngle) * radius;

      const node = new THREE.Mesh(
        nodeGeo,
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      node.position.set(nx, ny, 0);
      ringGroup.add(node);
      nodeMeshes.push(node);

      const halo = new THREE.Mesh(
        haloGeo,
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.45,
          side: THREE.DoubleSide,
        })
      );
      halo.position.set(nx, ny, 0);
      ringGroup.add(halo);
      haloMeshes.push(halo);

      const hit = new THREE.Mesh(hitGeo, hitMat);
      hit.position.set(nx, ny, 0);
      hit.userData = { milestoneIndex: i, milestoneId: m.id };
      ringGroup.add(hit);
      hitMeshes.push(hit);
    });

    let rotX = 0.25;
    let rotY = 0.35;
    let velX = 0;
    let velY = 0;
    let isDragging = false;
    let dragDistance = 0;
    let lastPointerX = 0;
    let lastPointerY = 0;

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const projVec = new THREE.Vector3();
    const worldPos = new THREE.Vector3();
    const worldQuat = new THREE.Quaternion();
    const invParentQuat = new THREE.Quaternion();
    const scaleVec = new THREE.Vector3();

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
        // ignore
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
          const hitIdx = hits[0].object.userData.milestoneIndex as number;
          const hitMilestone = milestones[hitIdx];
          if (hoveredIdRef.current !== hitMilestone.id) {
            if (hoverTimeoutRef.current) {
              clearTimeout(hoverTimeoutRef.current);
              hoverTimeoutRef.current = null;
            }
            setHoveredId(hitMilestone.id);
            onHoverRef.current?.(
              hitMilestone,
              sideByIdRef.current[hitMilestone.id] ?? "right"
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
          const idx = hits[0].object.userData.milestoneIndex as number;
          const m = milestones[idx];
          onSelectRef.current(m, sideByIdRef.current[m.id] ?? "right");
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
      baseCameraZ = w < 520 ? 5.8 : 5.0;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let rafId = 0;
    let lastNow = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = lastNow === 0 ? 0.016 : Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      const targetZ = baseCameraZ / Math.max(0.7, Math.min(1.4, zoomRef.current));
      camera.position.z += (targetZ - camera.position.z) * 0.14;

      const isInspecting = Boolean(
        hoveredIdRef.current || selectedIdRef.current || isDragging
      );
      const speedFactor = isInspecting ? 0.12 : 1.0;

      // Counter-rotate core & cipher rings
      outerCoreMesh.rotation.y += dt * 0.45 * speedFactor;
      outerCoreMesh.rotation.x += dt * 0.22 * speedFactor;
      innerCoreMesh.rotation.y -= dt * 0.65 * speedFactor;

      if (!isDragging) {
        rotY += velY;
        rotX += velX;
        velX *= 0.92;
        velY *= 0.92;
        if (!hoveredIdRef.current && !selectedIdRef.current) {
          rotY += 0.0012;
        }
      }

      rotX = Math.max(-1.15, Math.min(1.15, rotX));
      rootGroup.rotation.x = rotX;
      rootGroup.rotation.y = rotY;

      const w = container.clientWidth;
      const h = container.clientHeight;

      for (let i = 0; i < milestones.length; i++) {
        const m = milestones[i];
        const ringSpeed = RING_SPEEDS[i % RING_SPEEDS.length];
        spinRings[i].rotation.z += dt * ringSpeed * speedFactor;
        gimbalGroups[i].rotation.y += dt * (ringSpeed * 0.28) * speedFactor;

        const isActive =
          hoveredIdRef.current === m.id || selectedIdRef.current === m.id;

        ringMaterials[i].opacity = isActive ? 0.88 : 0.32;
        (haloMeshes[i].material as THREE.MeshBasicMaterial).opacity = isActive
          ? 0.95
          : 0.42;

        const s = isActive ? 1.45 : 1.0;
        scaleVec.set(s, s, s);
        nodeMeshes[i].scale.lerp(scaleVec, 0.18);
        haloMeshes[i].scale.lerp(scaleVec, 0.18);

        // Keep halo facing camera
        spinRings[i].getWorldQuaternion(worldQuat);
        invParentQuat.copy(worldQuat).invert();
        haloMeshes[i].quaternion.copy(camera.quaternion).premultiply(invParentQuat);

        // Project milestone node to 2D label coordinates
        nodeMeshes[i].getWorldPosition(worldPos);
        projVec.copy(worldPos).project(camera);

        const labelEl = labelRefs.current[i];
        if (labelEl) {
          const sx = (projVec.x * 0.5 + 0.5) * w;
          const sy = (-projVec.y * 0.5 + 0.5) * h;
          sideByIdRef.current[m.id] = sx < w * 0.5 ? "left" : "right";
          const frontness = Math.max(0, Math.min(1, (worldPos.z + 1.7) / 3.4));
          const opacity = isActive ? 1 : 0.38 + frontness * 0.62;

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
          obj instanceof THREE.LineSegments
        ) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [milestones]);

  return (
    <div
      ref={containerRef}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
      className="relative w-full h-[380px] sm:h-[450px] md:h-[520px] select-none touch-none overflow-visible"
    >
      {milestones.map((m, i) => {
        const isActive =
          hoveredId === m.id || selectedMilestone?.id === m.id;
        return (
          <button
            key={m.id}
            type="button"
            ref={(el) => {
              labelRefs.current[i] = el;
            }}
            onMouseEnter={() => setHoveredMilestone(m)}
            onMouseLeave={() => setHoveredMilestone(null)}
            onClick={(e) => {
              e.stopPropagation();
              onSelectMilestone(m, sideByIdRef.current[m.id] ?? "right");
            }}
            className={`absolute top-0 left-0 px-2 py-0.5 text-[9px] sm:text-[10px] md:text-[11px] font-bold uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
              isActive
                ? "bg-white text-black shadow-[0_0_14px_rgba(255,255,255,0.45)]"
                : "bg-black/65 text-white/90 hover:bg-white hover:text-black"
            }`}
          >
            {m.ringLabel}
          </button>
        );
      })}
    </div>
  );
}
