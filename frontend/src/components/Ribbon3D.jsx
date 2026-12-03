import React, { useRef, useMemo, useEffect, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { useReducedMotion } from "../hooks/useReducedMotion";

// Define the 3D spline control points matching the continuous flowing AniWall reference.
// The ribbon begins outside the top-left corner, flows smoothly across all sections,
// sweeps past the contact bar, and extends all the way down to connect directly with the bottom/end of the screen.
function createRibbonCurve() {
  const points = [
    // 0: Enters from top-left outside screen
    new THREE.Vector3(-7.5, 5.5, -1.0),
    // 1: Hero top-left entrance
    new THREE.Vector3(-4.5, 3.8, 0.2),
    // 2: Hero sweeping across upper-middle
    new THREE.Vector3(-1.2, 2.2, 1.0),
    // 3: Hero center arch
    new THREE.Vector3(2.2, 0.8, 1.0),
    // 4: Hero exit right
    new THREE.Vector3(4.8, -1.0, 0.2),

    // 5: Benefits - sweeps smoothly across behind cards
    new THREE.Vector3(4.5, -3.4, -0.6),
    new THREE.Vector3(2.2, -5.6, -0.2),
    new THREE.Vector3(-0.5, -7.5, 0.5),
    new THREE.Vector3(-3.2, -9.5, 0.2),

    // 6: Workspace - wide horizontal wave behind dashboard
    new THREE.Vector3(-2.8, -11.8, -0.3),
    new THREE.Vector3(-0.2, -13.8, 0.2),
    new THREE.Vector3(2.5, -15.8, 0.6),
    new THREE.Vector3(4.2, -17.8, 0.2),

    // 7: Features - cascading down right flank
    new THREE.Vector3(4.5, -20.0, -0.2),
    new THREE.Vector3(3.0, -22.4, 0.3),
    new THREE.Vector3(0.8, -24.6, 0.5),

    // 8: Adoption - sweeping center arch
    new THREE.Vector3(-1.5, -26.8, 0.2),
    new THREE.Vector3(-2.2, -29.0, -0.2),
    new THREE.Vector3(-0.8, -31.2, 0.3),

    // 9: Pricing - gentle diagonal flow
    new THREE.Vector3(1.5, -33.4, 0.5),
    new THREE.Vector3(3.0, -35.6, 0.2),

    // 10: Testimonials & FAQ - smooth flowing wave
    new THREE.Vector3(2.5, -37.8, -0.2),
    new THREE.Vector3(0.8, -40.0, 0.3),

    // 11: CTA - sweeps across towards the right
    new THREE.Vector3(-0.5, -42.2, 0.2),
    new THREE.Vector3(1.8, -44.2, 0.5),

    // 12: Contact Bar - sweeps behind "Ask us a question"
    new THREE.Vector3(3.6, -46.2, 0.3),
    new THREE.Vector3(5.0, -48.2, 0.0),

    // 13: Footer - flows down to connect directly with the bottom edge of the screen
    new THREE.Vector3(6.2, -50.4, -0.2),
    new THREE.Vector3(7.2, -52.6, -0.5),

    // 14: Terminal Point - extends completely through the bottom/end of the screen!
    new THREE.Vector3(8.0, -55.0, -0.8),
  ];

  return new THREE.CatmullRomCurve3(points, false, "centripetal", 0.5);
}

// Bishop Frame / Parallel Transport Frame algorithm:
// Prevents any flipping, gimbal lock, or twisting anomalies along 3D splines
function computeSmoothFrames(curve, segments) {
  const tangents = [];
  const normals = [];
  const binormals = [];

  for (let i = 0; i < segments; i++) {
    const t = i / (segments - 1);
    tangents.push(curve.getTangentAt(t).normalize());
  }

  // Initial normal perpendicular to tangent[0]
  const initialTangent = tangents[0];
  let initialNormal = new THREE.Vector3(0, 1, 0);
  if (Math.abs(initialTangent.dot(initialNormal)) > 0.9) {
    initialNormal = new THREE.Vector3(1, 0, 0);
  }
  const initialBinormal = new THREE.Vector3()
    .crossVectors(initialTangent, initialNormal)
    .normalize();
  initialNormal.crossVectors(initialBinormal, initialTangent).normalize();

  normals.push(initialNormal);
  binormals.push(initialBinormal);

  // Parallel transport along the spline
  for (let i = 0; i < segments - 1; i++) {
    const t1 = tangents[i];
    const t2 = tangents[i + 1];
    const n1 = normals[i];

    const axis = new THREE.Vector3().crossVectors(t1, t2);
    if (axis.lengthSq() > 1e-7) {
      axis.normalize();
      const dot = THREE.MathUtils.clamp(t1.dot(t2), -1, 1);
      const angle = Math.acos(dot);
      const q = new THREE.Quaternion().setFromAxisAngle(axis, angle);
      const n2 = n1.clone().applyQuaternion(q).normalize();
      const b2 = new THREE.Vector3().crossVectors(t2, n2).normalize();
      normals.push(n2);
      binormals.push(b2);
    } else {
      normals.push(n1.clone());
      binormals.push(binormals[i].clone());
    }
  }

  return { tangents, normals, binormals };
}

// Section-specific ribbon poses mapped to page scroll progress.
// Final pose guides the ribbon to connect directly with the bottom edge of the screen.
const SECTION_POSES = [
  // 0.00: Hero - enters top-left, sweeps across upper-middle
  {
    progress: 0.0,
    x: 0.2,
    y: 0.0,
    z: 0.0,
    rotX: 0.04,
    rotY: -0.1,
    rotZ: 0.02,
    cameraZ: 10.8,
  },
  // 0.14: Benefits - sweeps behind the 3 glass cards
  {
    progress: 0.14,
    x: -0.2,
    y: 6.5,
    z: -0.2,
    rotX: -0.03,
    rotY: 0.12,
    rotZ: -0.04,
    cameraZ: 11.0,
  },
  // 0.30: Workspace - horizontal wave behind dashboard
  {
    progress: 0.3,
    x: 0.3,
    y: 13.5,
    z: 0.1,
    rotX: 0.08,
    rotY: -0.08,
    rotZ: 0.08,
    cameraZ: 11.0,
  },
  // 0.48: Features - cascading down the right flank
  {
    progress: 0.48,
    x: 0.5,
    y: 20.5,
    z: -0.2,
    rotX: 0.02,
    rotY: 0.14,
    rotZ: -0.03,
    cameraZ: 11.2,
  },
  // 0.64: Adoption - gentle arch across the center
  {
    progress: 0.64,
    x: -0.3,
    y: 27.5,
    z: 0.1,
    rotX: -0.05,
    rotY: -0.1,
    rotZ: 0.05,
    cameraZ: 11.0,
  },
  // 0.78: Pricing - wide curve framing the 3 cards
  {
    progress: 0.78,
    x: 0.2,
    y: 34.0,
    z: -0.1,
    rotX: 0.07,
    rotY: 0.1,
    rotZ: -0.04,
    cameraZ: 11.1,
  },
  // 0.88: Testimonials & FAQ - undulating wave
  {
    progress: 0.88,
    x: -0.1,
    y: 40.0,
    z: 0.1,
    rotX: -0.04,
    rotY: -0.08,
    rotZ: 0.03,
    cameraZ: 10.9,
  },
  // 1.00: Connected with the bottom/end of the screen!
  {
    progress: 1.0,
    x: 0.25,
    y: 47.5,
    z: -0.2,
    rotX: 0.05,
    rotY: 0.12,
    rotZ: -0.05,
    cameraZ: 11.0,
  },
];

// Smooth Hermite interpolation between section poses
function interpolatePose(p) {
  const clamped = THREE.MathUtils.clamp(p, 0, 1);
  const n = SECTION_POSES.length;

  for (let i = 0; i < n - 1; i++) {
    const p0 = SECTION_POSES[i];
    const p1 = SECTION_POSES[i + 1];

    if (clamped >= p0.progress && clamped <= p1.progress) {
      const u = (clamped - p0.progress) / (p1.progress - p0.progress || 1);
      const s = u * u * (3 - 2 * u); // Smoothstep easing

      return {
        x: THREE.MathUtils.lerp(p0.x, p1.x, s),
        y: THREE.MathUtils.lerp(p0.y, p1.y, s),
        z: THREE.MathUtils.lerp(p0.z, p1.z, s),
        rotX: THREE.MathUtils.lerp(p0.rotX, p1.rotX, s),
        rotY: THREE.MathUtils.lerp(p0.rotY, p1.rotY, s),
        rotZ: THREE.MathUtils.lerp(p0.rotZ, p1.rotZ, s),
        cameraZ: THREE.MathUtils.lerp(p0.cameraZ, p1.cameraZ, s),
      };
    }
  }

  return SECTION_POSES[n - 1];
}

// Procedural Ribbon Mesh Component
function RibbonMesh({ scrollProgressRef }) {
  const meshRef = useRef();
  const groupRef = useRef();

  // 480 plates along the spline for smooth continuous coverage
  const count = 480;

  // Generate curve, parallel transport frames, and colors
  const { curve, frames, baseColors } = useMemo(() => {
    const c = createRibbonCurve();
    const f = computeSmoothFrames(c, count);

    // Multi-stop pastel color palette matching AniWall reference
    const colorStops = [
      { t: 0.0, color: new THREE.Color("#90DCF4") }, // Ice cyan
      { t: 0.14, color: new THREE.Color("#A6D2F8") }, // Soft cornflower blue
      { t: 0.28, color: new THREE.Color("#D2C4FA") }, // Pastel lavender
      { t: 0.42, color: new THREE.Color("#9678F6") }, // Royal periwinkle
      { t: 0.56, color: new THREE.Color("#92DCF4") }, // Cyan reflection
      { t: 0.7, color: new THREE.Color("#C0AEFA") }, // Delicate lilac
      { t: 0.84, color: new THREE.Color("#D6C4FA") }, // Pale lavender
      { t: 1.0, color: new THREE.Color("#784EF8") }, // Radiant violet
    ];

    const colors = [];
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      let c1 = colorStops[0];
      let c2 = colorStops[colorStops.length - 1];

      for (let s = 0; s < colorStops.length - 1; s++) {
        if (t >= colorStops[s].t && t <= colorStops[s + 1].t) {
          c1 = colorStops[s];
          c2 = colorStops[s + 1];
          break;
        }
      }

      const factor = (t - c1.t) / (c2.t - c1.t || 1);
      const col = new THREE.Color().lerpColors(c1.color, c2.color, factor);
      colors.push(col);
    }

    return { curve: c, frames: f, baseColors: colors };
  }, [count]);

  // Wide, beveled rounded plate geometry:
  // Width = 3.0 across ribbon, chord = 0.104 along curve
  const plateGeometry = useMemo(() => {
    const width = 3.0; // Lateral ribbon width
    const chord = 0.104; // Chord length along curve
    const radius = 0.02; // Rounded corner radius
    const shape = new THREE.Shape();
    const x = -width / 2;
    const y = -chord / 2;

    shape.moveTo(x + radius, y);
    shape.lineTo(x + width - radius, y);
    shape.quadraticCurveTo(x + width, y, x + width, y + radius);
    shape.lineTo(x + width, y + chord - radius);
    shape.quadraticCurveTo(x + width, y + chord, x + width - radius, y + chord);
    shape.lineTo(x + radius, y + chord);
    shape.quadraticCurveTo(x, y + chord, x, y + chord - radius);
    shape.lineTo(x, y + radius);
    shape.quadraticCurveTo(x, y + radius, x + radius, y);

    const extrudeSettings = {
      depth: 0.025, // Thin plate thickness
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.007,
      bevelThickness: 0.007,
    };

    const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geom.center();
    return geom;
  }, []);

  // Pearlescent physical material with specular clearcoat
  const plateMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.16,
      metalness: 0.08,
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
      reflectivity: 0.95,
      side: THREE.DoubleSide,
    });
  }, []);

  // Precompute instance matrices once into GPU memory
  useEffect(() => {
    if (!meshRef.current) return;
    const mesh = meshRef.current;
    const position = new THREE.Vector3();
    const matrix = new THREE.Matrix4();

    // Natural helical twist across the entire page (2.1 turns total)
    const totalTurns = 2.1;
    const initialOffset = 0.35; // Flat face angled toward viewer at start

    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      curve.getPointAt(t, position);

      const tangent = frames.tangents[i];
      const normal = frames.normals[i];
      const binormal = frames.binormals[i];

      const twistAngle = t * totalTurns * Math.PI * 2 + initialOffset;
      const cos = Math.cos(twistAngle);
      const sin = Math.sin(twistAngle);

      // Rotate binormal & normal around tangent
      const ribbonWidthVec = new THREE.Vector3()
        .addScaledVector(binormal, cos)
        .addScaledVector(normal, sin)
        .normalize();

      const ribbonNormalVec = new THREE.Vector3()
        .addScaledVector(binormal, -sin)
        .addScaledVector(normal, cos)
        .normalize();

      // Matrix basis:
      // Column 0: ribbonWidthVec (3.0 width across ribbon band)
      // Column 1: tangent (0.104 chord along curve)
      // Column 2: ribbonNormalVec (0.025 plate thickness)
      // Column 3: position along curve
      matrix.set(
        ribbonWidthVec.x,
        tangent.x,
        ribbonNormalVec.x,
        position.x,
        ribbonWidthVec.y,
        tangent.y,
        ribbonNormalVec.y,
        position.y,
        ribbonWidthVec.z,
        tangent.z,
        ribbonNormalVec.z,
        position.z,
        0,
        0,
        0,
        1,
      );

      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, baseColors[i]);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [curve, frames, baseColors, count]);

  // Smooth critically damped progress filter
  const smoothProgress = useRef(0);

  // Animation frame loop: updates group transform smoothly based on scroll
  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const targetProgress = scrollProgressRef?.current ?? 0;
    // Frame-rate-independent exponential smoothing filter
    const factor = 1.0 - Math.exp(-6.5 * Math.min(delta, 0.05));
    smoothProgress.current +=
      (targetProgress - smoothProgress.current) * factor;

    // Interpolate section poses
    const pose = interpolatePose(smoothProgress.current);

    // Subtle gentle floating wave
    const time = state.clock.getElapsedTime();
    const floatY = Math.sin(time * 0.7) * 0.05;
    const floatRot = Math.cos(time * 0.5) * 0.01;

    groupRef.current.position.set(pose.x, pose.y + floatY, pose.z);
    groupRef.current.rotation.set(pose.rotX, pose.rotY + floatRot, pose.rotZ);

    if (state.camera) {
      state.camera.position.z = pose.cameraZ;
    }
  });

  return (
    <group ref={groupRef}>
      <instancedMesh
        ref={meshRef}
        args={[plateGeometry, plateMaterial, count]}
        frustumCulled={false}
      />
    </group>
  );
}

// Fallback component if WebGL is unavailable
function RibbonFallback() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-40">
      <svg
        className="w-full h-full text-indigo-200/50"
        viewBox="0 0 1440 3200"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d="M -100 200 C 400 100, 1100 500, 1500 300 C 1200 800, 300 900, 100 1200 C -100 1500, 1300 1600, 1400 2000 C 1500 2400, 200 2600, 100 3000"
          stroke="url(#fallbackGrad)"
          strokeWidth="140"
          strokeLinecap="round"
          strokeDasharray="18 12"
          className="blur-[1px]"
        />
        <defs>
          <linearGradient id="fallbackGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A9DFF0" />
            <stop offset="50%" stopColor="#D9C7FA" />
            <stop offset="100%" stopColor="#6249FF" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

export default function Ribbon3D({ scrollProgressRef }) {
  const [hasWebGL, setHasWebGL] = useState(true);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
      if (!gl) setHasWebGL(false);
    } catch {
      setHasWebGL(false);
    }
  }, []);

  if (!hasWebGL) {
    return <RibbonFallback />;
  }

  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
      style={{
        width: "100vw",
        height: "100vh",
      }}
      aria-hidden="true"
    >
      <Canvas
        camera={{ position: [0, 0, 10.8], fov: 46 }}
        dpr={Math.min(
          typeof window !== "undefined" ? window.devicePixelRatio : 1,
          2,
        )}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
        frameloop={prefersReducedMotion ? "demand" : "always"}
      >
        {/* Balanced studio lighting tailored to AniWall aesthetic */}
        <ambientLight intensity={2.0} color="#F4F0FF" />

        {/* Main top-left key light */}
        <directionalLight
          position={[-7, 10, 8]}
          intensity={2.8}
          color="#FFFFFF"
        />

        {/* Bottom-right fill light with soft lavender hue */}
        <directionalLight
          position={[8, -5, 6]}
          intensity={2.0}
          color="#D8C8FA"
        />

        {/* Specular rim light with sky blue tint */}
        <pointLight
          position={[0, 5, -4]}
          intensity={2.4}
          color="#90DCF5"
          distance={26}
        />

        {/* Back accent light */}
        <pointLight
          position={[-4, 6, 2]}
          intensity={1.5}
          color="#EDE9FE"
          distance={22}
        />

        <RibbonMesh scrollProgressRef={scrollProgressRef} />
      </Canvas>
    </div>
  );
}
