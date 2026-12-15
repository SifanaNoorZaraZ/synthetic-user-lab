/**
 * Robot3D — Complete, Fully Articulated Pixar-Quality 3D AI Robot Mascot.
 * Features:
 * - Two large, clearly visible glowing cyan-blue eyes with clearly distinguishable pupils.
 * - Real-time window-wide cursor tracking (pupils and head follow cursor smoothly across the entire screen).
 * - Animated natural blinking and playful winking on click/timer.
 * - Full upper body: head, neck, sculpted shoulders extending naturally from clavicles.
 * - Complete, properly proportioned arms extending from shoulders down past the waist:
 *   upper arms, elbow joints, forearms, wrist bearings, and robotic hands with 5 articulated fingers.
 * - Dynamic waving animation with natural elbow and finger flexing.
 * - Complete chest, abdomen, and mechanical waist connection.
 */
import React, { useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

// ─── 1. Clearly Visible Expressive Cyan Eye with Moving Pupil ─────────────────

function ExpressiveEye({
  position,
  pupilOffset,
  blinkScale,
  isWinking,
}: {
  position: [number, number, number];
  pupilOffset: { x: number; y: number };
  blinkScale: number;
  isWinking: boolean;
}) {
  const pupilRef = useRef<THREE.Group>(null);
  const eyelidRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (pupilRef.current) {
      // Smooth interpolation of pupil inside eye boundary
      pupilRef.current.position.x = THREE.MathUtils.lerp(
        pupilRef.current.position.x,
        pupilOffset.x,
        0.18
      );
      pupilRef.current.position.y = THREE.MathUtils.lerp(
        pupilRef.current.position.y,
        pupilOffset.y,
        0.18
      );
    }
    if (eyelidRef.current) {
      const targetLid = isWinking ? 1 : blinkScale;
      eyelidRef.current.scale.y = THREE.MathUtils.lerp(
        eyelidRef.current.scale.y,
        targetLid,
        0.4
      );
    }
  });

  return (
    <group position={position}>
      {/* Outer Eye Socket Bezel - Dark Graphite Recessed Rim */}
      <mesh position={[0, 0, 0]}>
        <ringGeometry args={[0.075, 0.092, 32]} />
        <meshStandardMaterial color="#0c0d1c" roughness={0.2} metalness={0.8} />
      </mesh>

      {/* Outer Eye Glow Halo */}
      <mesh position={[0, 0, 0.002]}>
        <circleGeometry args={[0.076, 32]} />
        <meshBasicMaterial color="#00e5ff" transparent opacity={0.15} />
      </mesh>

      {/* Deep Blue Outer Sclera / Base Plate */}
      <mesh position={[0, 0, 0.004]}>
        <circleGeometry args={[0.074, 32]} />
        <meshPhysicalMaterial color="#021526" roughness={0.1} metalness={0.2} />
      </mesh>

      {/* Pupil & Iris Group (Tracks cursor in real time) */}
      <group ref={pupilRef} position={[0, 0, 0.008]}>
        {/* Glowing Vibrant Cyan Iris Ring */}
        <mesh position={[0, 0, 0]}>
          <circleGeometry args={[0.048, 28]} />
          <meshStandardMaterial
            color="#00e5ff"
            emissive="#00b4d8"
            emissiveIntensity={3.2}
          />
        </mesh>

        {/* Inner Cyan Gradient Ring */}
        <mesh position={[0, 0, 0.002]}>
          <ringGeometry args={[0.026, 0.042, 24]} />
          <meshStandardMaterial
            color="#90e0ef"
            emissive="#0077b6"
            emissiveIntensity={2.5}
          />
        </mesh>

        {/* Clearly Distinguishable Dark Center Pupil */}
        <mesh position={[0, 0, 0.004]}>
          <circleGeometry args={[0.022, 24]} />
          <meshStandardMaterial color="#01040f" roughness={0.1} />
        </mesh>

        {/* Primary Specular Light Highlight (Top-Right) */}
        <mesh position={[0.015, 0.015, 0.008]}>
          <circleGeometry args={[0.008, 12]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={3.5} />
        </mesh>

        {/* Secondary Catchlight Glint (Bottom-Left) */}
        <mesh position={[-0.012, -0.012, 0.008]}>
          <circleGeometry args={[0.004, 10]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={2.5} />
        </mesh>
      </group>

      {/* Animated Eyelid for Blinking / Winking */}
      <mesh ref={eyelidRef} position={[0, 0, 0.02]} scale={[1, 0, 1]}>
        <planeGeometry args={[0.18, 0.16]} />
        <meshStandardMaterial color="#080914" roughness={0.2} metalness={0.5} />
      </mesh>
    </group>
  );
}

// ─── 2. Articulated Robotic Hand with 5 Articulated Fingers ───────────────────

function FiveFingerHand({
  isRight,
  bodyMat,
  goldMat,
  jointMat,
  flexT = 0,
}: {
  isRight: boolean;
  bodyMat: THREE.Material;
  goldMat: THREE.Material;
  jointMat: THREE.Material;
  flexT?: number;
}) {
  const flip = isRight ? 1 : -1;

  return (
    <group>
      {/* Palm Core Housing */}
      <mesh position={[0, -0.05, 0]}>
        <boxGeometry args={[0.095, 0.085, 0.048]} />
        <primitive object={bodyMat} />
      </mesh>
      {/* Backhand Gold Armor Plate */}
      <mesh position={[0, -0.05, 0.026]}>
        <boxGeometry args={[0.075, 0.065, 0.008]} />
        <primitive object={goldMat} />
      </mesh>

      {/* Knuckle Connector Bar */}
      <mesh position={[0, -0.092, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, 0.08, 12]} />
        <primitive object={jointMat} />
      </mesh>

      {/* Finger 1: Thumb (Articulated at angle) */}
      <group
        position={[flip * -0.048, -0.042, 0.01]}
        rotation={[0.15, 0, flip * (0.35 + Math.sin(flexT) * 0.12)]}
      >
        <mesh position={[flip * -0.018, -0.022, 0]}>
          <capsuleGeometry args={[0.012, 0.04, 6, 8]} />
          <primitive object={bodyMat} />
        </mesh>
        <mesh position={[flip * -0.018, -0.022, 0.008]}>
          <cylinderGeometry args={[0.013, 0.013, 0.01, 8]} />
          <primitive object={goldMat} />
        </mesh>
      </group>

      {/* Finger 2: Index Finger */}
      <group
        position={[flip * -0.032, -0.098, 0]}
        rotation={[0.12 + Math.sin(flexT * 1.05) * 0.18, 0, flip * -0.04]}
      >
        <mesh position={[0, -0.028, 0]}>
          <capsuleGeometry args={[0.011, 0.044, 6, 8]} />
          <primitive object={bodyMat} />
        </mesh>
        <mesh position={[0, -0.028, 0.008]}>
          <cylinderGeometry args={[0.012, 0.012, 0.01, 8]} />
          <primitive object={goldMat} />
        </mesh>
      </group>

      {/* Finger 3: Middle Finger (Longest) */}
      <group
        position={[flip * -0.005, -0.1, 0]}
        rotation={[0.12 + Math.sin(flexT * 1.15) * 0.22, 0, 0]}
      >
        <mesh position={[0, -0.032, 0]}>
          <capsuleGeometry args={[0.011, 0.05, 6, 8]} />
          <primitive object={bodyMat} />
        </mesh>
        <mesh position={[0, -0.032, 0.008]}>
          <cylinderGeometry args={[0.012, 0.012, 0.01, 8]} />
          <primitive object={goldMat} />
        </mesh>
      </group>

      {/* Finger 4: Ring Finger */}
      <group
        position={[flip * 0.022, -0.098, 0]}
        rotation={[0.12 + Math.sin(flexT * 1.25) * 0.24, 0, flip * 0.03]}
      >
        <mesh position={[0, -0.029, 0]}>
          <capsuleGeometry args={[0.01, 0.046, 6, 8]} />
          <primitive object={bodyMat} />
        </mesh>
        <mesh position={[0, -0.029, 0.008]}>
          <cylinderGeometry args={[0.011, 0.011, 0.01, 8]} />
          <primitive object={goldMat} />
        </mesh>
      </group>

      {/* Finger 5: Pinky Finger */}
      <group
        position={[flip * 0.044, -0.092, 0]}
        rotation={[0.12 + Math.sin(flexT * 1.35) * 0.28, 0, flip * 0.08]}
      >
        <mesh position={[0, -0.024, 0]}>
          <capsuleGeometry args={[0.009, 0.038, 6, 8]} />
          <primitive object={bodyMat} />
        </mesh>
        <mesh position={[0, -0.024, 0.008]}>
          <cylinderGeometry args={[0.01, 0.01, 0.01, 8]} />
          <primitive object={goldMat} />
        </mesh>
      </group>
    </group>
  );
}

// ─── 3. Complete Upper Body Robotic Model Rig ────────────────────────────────

function CompleteRobotModel({
  waving,
  cursorPos,
  isUserInteracting,
  onClickRobot,
}: {
  waving: boolean;
  cursorPos: { x: number; y: number };
  isUserInteracting: boolean;
  onClickRobot: () => void;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const spineRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);

  // Arm Kinematic Joints
  const rightShoulderRef = useRef<THREE.Group>(null);
  const rightElbowRef = useRef<THREE.Group>(null);
  const rightWristRef = useRef<THREE.Group>(null);
  const leftShoulderRef = useRef<THREE.Group>(null);
  const leftElbowRef = useRef<THREE.Group>(null);

  // Eyes Blinking & Winking Machine
  const [blinkState, setBlinkState] = useState(0);
  const [isWinking, setIsWinking] = useState(false);
  const nextBlinkTime = useRef(performance.now() + 2200);
  const nextWinkTime = useRef(performance.now() + 6500);

  const animTime = useRef(0);

  // Smooth lerp eye pupils offset (in eye coordinate units)
  const [pupilOffset, setPupilOffset] = useState({ x: 0, y: 0 });

  // Luxury Editorial Robot Materials
  const bodyMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#fbf8f2',
        roughness: 0.08,
        metalness: 0.06,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        reflectivity: 0.96,
      }),
    []
  );

  const goldMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#d4af37',
        emissive: '#8c6f1a',
        emissiveIntensity: 0.35,
        roughness: 0.22,
        metalness: 0.88,
      }),
    []
  );

  const jointMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#161726',
        roughness: 0.35,
        metalness: 0.75,
      }),
    []
  );

  useFrame((_, delta) => {
    animTime.current += delta;
    const t = animTime.current;

    // ── 1. Calculate Real-Time Pupil Position (Visible Cursor Tracking) ──────
    // Map cursor (-1 to 1) into eye socket displacement (max ±0.032 units X, ±0.024 units Y)
    const targetPupilX = THREE.MathUtils.clamp(cursorPos.x * 0.034, -0.032, 0.032);
    const targetPupilY = THREE.MathUtils.clamp(-cursorPos.y * 0.026, -0.024, 0.024);

    setPupilOffset((prev) => ({
      x: THREE.MathUtils.lerp(prev.x, targetPupilX, 0.16),
      y: THREE.MathUtils.lerp(prev.y, targetPupilY, 0.16),
    }));

    // ── 2. Root Breathing Float & Interactive Hop ───────────────────────────
    if (rootRef.current) {
      const breathFloat = Math.sin(t * 1.3) * 0.03;
      const waveHop = waving ? Math.sin(t * 6) * 0.03 : 0;
      rootRef.current.position.y = breathFloat + waveHop;
    }

    // ── 3. Spine Leaning & Responsive Body Orientation ───────────────────────
    if (spineRef.current) {
      const greetingPitch = waving ? 0.08 : 0.02; // Leans forward toward visitor
      const mousePitch = THREE.MathUtils.clamp(-cursorPos.y * 0.08, -0.08, 0.08);
      const mouseYaw = THREE.MathUtils.clamp(cursorPos.x * 0.12, -0.14, 0.14);

      spineRef.current.rotation.x = THREE.MathUtils.lerp(
        spineRef.current.rotation.x,
        greetingPitch + mousePitch,
        0.06
      );
      spineRef.current.rotation.y = THREE.MathUtils.lerp(
        spineRef.current.rotation.y,
        mouseYaw,
        0.06
      );
    }

    // ── 4. Head Tracking Gaze & Responsive Quizzical Tilt ────────────────────
    if (headRef.current) {
      const targetHeadPitch = THREE.MathUtils.clamp(-cursorPos.y * 0.28, -0.22, 0.22);
      const targetHeadYaw = THREE.MathUtils.clamp(cursorPos.x * 0.42, -0.4, 0.4);
      const targetHeadRoll = Math.sin(t * 0.9) * 0.03 - cursorPos.x * 0.07; // Natural inquisitive tilt

      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, targetHeadPitch, 0.09);
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetHeadYaw, 0.09);
      headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, targetHeadRoll, 0.08);
    }

    // ── 5. Full Right Arm Kinematics (Proper Front-Facing Waving Motion) ─────
    if (rightShoulderRef.current && rightElbowRef.current) {
      if (waving) {
        // Shoulder raises arm OUTWARD to the right (+Z rotation) and FORWARD towards viewer (-X rotation)
        const targetZ = 0.95;
        const targetX = -0.35;
        const targetY = 0.15;

        rightShoulderRef.current.rotation.z = THREE.MathUtils.lerp(rightShoulderRef.current.rotation.z, targetZ, 0.12);
        rightShoulderRef.current.rotation.x = THREE.MathUtils.lerp(rightShoulderRef.current.rotation.x, targetX, 0.12);
        rightShoulderRef.current.rotation.y = THREE.MathUtils.lerp(rightShoulderRef.current.rotation.y, targetY, 0.12);

        // Elbow bends UPWARD so the forearm and hand are raised beside the head, facing the camera
        const prefersReducedMotion =
          typeof window !== 'undefined' &&
          window.matchMedia &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const waveAngle = prefersReducedMotion ? 0 : Math.sin(t * 7.5) * 0.32;
        rightElbowRef.current.rotation.z = THREE.MathUtils.lerp(
          rightElbowRef.current.rotation.z,
          1.55 + waveAngle,
          0.22
        );
        rightElbowRef.current.rotation.x = THREE.MathUtils.lerp(rightElbowRef.current.rotation.x, -0.22, 0.1);

        // Wrist tilts left/right to wave hello with palm facing the viewer
        if (rightWristRef.current) {
          rightWristRef.current.rotation.z = Math.sin(t * 7.5 + 0.5) * 0.35;
          rightWristRef.current.rotation.y = Math.cos(t * 7.5) * 0.18;
          rightWristRef.current.rotation.x = -0.15;
        }
      } else {
        // Natural resting posture: arm extends down naturally beside torso, outside the body
        const breathSway = Math.sin(t * 1.3) * 0.03;
        rightShoulderRef.current.rotation.z = THREE.MathUtils.lerp(rightShoulderRef.current.rotation.z, 0.14 + breathSway, 0.08);
        rightShoulderRef.current.rotation.x = THREE.MathUtils.lerp(rightShoulderRef.current.rotation.x, -0.04, 0.08);
        rightShoulderRef.current.rotation.y = THREE.MathUtils.lerp(rightShoulderRef.current.rotation.y, 0.0, 0.08);

        rightElbowRef.current.rotation.z = THREE.MathUtils.lerp(rightElbowRef.current.rotation.z, 0.12, 0.08);
        rightElbowRef.current.rotation.x = THREE.MathUtils.lerp(rightElbowRef.current.rotation.x, 0.08, 0.08);

        if (rightWristRef.current) {
          rightWristRef.current.rotation.z = THREE.MathUtils.lerp(rightWristRef.current.rotation.z, 0.0, 0.1);
          rightWristRef.current.rotation.y = THREE.MathUtils.lerp(rightWristRef.current.rotation.y, 0.0, 0.1);
          rightWristRef.current.rotation.x = THREE.MathUtils.lerp(rightWristRef.current.rotation.x, 0.0, 0.1);
        }
      }
    }

    // ── 6. Full Left Arm Kinematics (Natural Counter-Balance at Side) ────────
    if (leftShoulderRef.current && leftElbowRef.current) {
      const breathSway = Math.sin(t * 1.3 + 1.2) * 0.03;
      leftShoulderRef.current.rotation.z = THREE.MathUtils.lerp(leftShoulderRef.current.rotation.z, -0.14 + breathSway, 0.08);
      leftShoulderRef.current.rotation.x = THREE.MathUtils.lerp(leftShoulderRef.current.rotation.x, -0.04, 0.08);

      leftElbowRef.current.rotation.z = THREE.MathUtils.lerp(leftElbowRef.current.rotation.z, -0.12, 0.08);
      leftElbowRef.current.rotation.x = THREE.MathUtils.lerp(leftElbowRef.current.rotation.x, 0.08, 0.08);
    }

    // ── 7. Natural Blinking & Winking Machine ────────────────────────────────
    const now = performance.now();
    if (now > nextBlinkTime.current) {
      setBlinkState(1);
      setTimeout(() => setBlinkState(0), 160);
      nextBlinkTime.current = now + 2400 + Math.random() * 2800;
    }
    if (now > nextWinkTime.current) {
      setIsWinking(true);
      setTimeout(() => setIsWinking(false), 260);
      nextWinkTime.current = now + 7000 + Math.random() * 5500;
    }
  });

  // Clicking triggers playful wink and wave
  const handleClick = (e: any) => {
    e.stopPropagation();
    setIsWinking(true);
    setTimeout(() => setIsWinking(false), 350);
    onClickRobot();
  };

  return (
    <group ref={rootRef} position={[0, -0.02, 0]} onClick={handleClick}>
      <group ref={spineRef}>

        {/* ═════════════════════════════════════════════════════════════════════
            1. MECHANICAL WAIST & PELVIC BASE (CONNECTS LOWER BODY TO TORSO)
        ═════════════════════════════════════════════════════════════════════ */}
        <group position={[0, -0.5, 0]}>
          {/* Main Waist Core Bearing */}
          <mesh>
            <cylinderGeometry args={[0.26, 0.28, 0.11, 32]} />
            <primitive object={jointMat} />
          </mesh>
          {/* Gold Power Nexus Belt Ring */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.27, 0.018, 12, 36]} />
            <primitive object={goldMat} />
          </mesh>
          {/* Center Glowing Power Nexus Gem */}
          <mesh position={[0, 0, 0.27]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.038, 0.038, 0.016, 20]} />
            <meshStandardMaterial color="#00e5ff" emissive="#00bcd4" emissiveIntensity={2.8} />
          </mesh>
        </group>

        {/* ═════════════════════════════════════════════════════════════════════
            2. ABDOMEN & MIDRIFF CONNECTOR
        ═════════════════════════════════════════════════════════════════════ */}
        <group position={[0, -0.34, 0]}>
          <mesh>
            <cylinderGeometry args={[0.22, 0.25, 0.18, 28]} />
            <primitive object={jointMat} />
          </mesh>
          {/* Abdominal Armor Shell */}
          <mesh position={[0, 0, 0.08]}>
            <boxGeometry args={[0.34, 0.14, 0.19]} />
            <primitive object={bodyMat} />
          </mesh>
          {/* Dual Abdominal Vent Trims */}
          {[-0.08, 0.08].map((x, i) => (
            <mesh key={i} position={[x, 0, 0.18]}>
              <boxGeometry args={[0.07, 0.02, 0.006]} />
              <primitive object={goldMat} />
            </mesh>
          ))}
        </group>

        {/* ═════════════════════════════════════════════════════════════════════
            3. CHEST & FULL TORSO (PROPERLY PROPORTIONED)
        ═════════════════════════════════════════════════════════════════════ */}
        <group position={[0, -0.06, 0]}>
          {/* Main Sculpted Chest Housing */}
          <mesh>
            <boxGeometry args={[0.54, 0.38, 0.36]} />
            <primitive object={bodyMat} />
          </mesh>

          {/* Upper Pectoral Plate Contouring */}
          <mesh position={[0, 0.06, 0.06]}>
            <boxGeometry args={[0.52, 0.22, 0.28]} />
            <primitive object={bodyMat} />
          </mesh>

          {/* Dark Glass Diagnostic Tech Panel */}
          <mesh position={[0, 0.05, 0.186]}>
            <boxGeometry args={[0.32, 0.22, 0.01]} />
            <meshPhysicalMaterial color="#060716" roughness={0.06} metalness={0.2} clearcoat={1} />
          </mesh>

          {/* Tri-Status Diagnostic LEDs (Cyan / Gold / Violet) */}
          {[-0.08, 0, 0.08].map((x, i) => (
            <group key={i} position={[x, 0.05, 0.194]}>
              <mesh>
                <circleGeometry args={[0.022, 16]} />
                <meshStandardMaterial
                  color={i === 0 ? '#00e5ff' : i === 1 ? '#d4af37' : '#b388ff'}
                  emissive={i === 0 ? '#00bcd4' : i === 1 ? '#9a7516' : '#9c27b0'}
                  emissiveIntensity={2.8}
                />
              </mesh>
              <mesh>
                <ringGeometry args={[0.022, 0.028, 16]} />
                <primitive object={goldMat} />
              </mesh>
            </group>
          ))}

          {/* Back Spine Heat Sink Plates */}
          {[-0.06, 0, 0.06].map((y, i) => (
            <mesh key={i} position={[0, y, -0.186]}>
              <boxGeometry args={[0.26, 0.022, 0.01]} />
              <primitive object={goldMat} />
            </mesh>
          ))}
        </group>

        {/* ═════════════════════════════════════════════════════════════════════
            4. FULLY ARTICULATED ARMS (NATURAL EXTENSION DOWN TO WAIST)
        ═════════════════════════════════════════════════════════════════════ */}

        {/* ─── RIGHT ARM (Complete Shoulder → Upper Arm → Elbow → Forearm → 5-Finger Hand) ─── */}
        <group position={[0.4, 0.1, 0.08]}>
          {/* Shoulder Clavicle Pivot Hub */}
          <mesh>
            <sphereGeometry args={[0.095, 20, 20]} />
            <primitive object={jointMat} />
          </mesh>
          {/* Sculpted Shoulder Pauldron Armor */}
          <mesh position={[0.02, 0.04, 0]}>
            <sphereGeometry args={[0.118, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            <primitive object={bodyMat} />
          </mesh>
          <mesh position={[0.02, 0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.108, 0.014, 8, 24]} />
            <primitive object={goldMat} />
          </mesh>

          {/* Shoulder Joint Node */}
          <group ref={rightShoulderRef}>
            {/* Long, Properly Proportioned Upper Arm (Humerus, Length: 0.36) */}
            <mesh position={[0.02, -0.18, 0]}>
              <cylinderGeometry args={[0.062, 0.054, 0.36, 20]} />
              <primitive object={bodyMat} />
            </mesh>
            {/* Upper Arm Accent Strip */}
            <mesh position={[0.02, -0.18, 0]}>
              <cylinderGeometry args={[0.065, 0.065, 0.025, 20]} />
              <primitive object={goldMat} />
            </mesh>

            {/* Elbow Hinge Joint Sphere */}
            <group position={[0.02, -0.38, 0]}>
              <mesh>
                <sphereGeometry args={[0.068, 20, 20]} />
                <primitive object={jointMat} />
              </mesh>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <torusGeometry args={[0.07, 0.01, 8, 20]} />
                <primitive object={goldMat} />
              </mesh>

              {/* Forearm & Hand Kinematics */}
              <group ref={rightElbowRef}>
                {/* Properly Proportioned Forearm (Radius/Ulna, Length: 0.34) */}
                <mesh position={[0, -0.17, 0]}>
                  <cylinderGeometry args={[0.054, 0.046, 0.34, 20]} />
                  <primitive object={bodyMat} />
                </mesh>
                {/* Forearm Cyan Glow Telemetry Stripe */}
                <mesh position={[0, -0.17, 0.05]}>
                  <boxGeometry args={[0.018, 0.22, 0.005]} />
                  <meshStandardMaterial color="#00e5ff" emissive="#00bcd4" emissiveIntensity={2.5} />
                </mesh>

                {/* Wrist Joint Sphere & Hand Group */}
                <group ref={rightWristRef} position={[0, -0.35, 0]}>
                  <mesh>
                    <sphereGeometry args={[0.046, 16, 16]} />
                    <primitive object={jointMat} />
                  </mesh>
                  {/* Complete 5-Finger Articulated Hand */}
                  <FiveFingerHand
                    isRight={true}
                    bodyMat={bodyMat}
                    goldMat={goldMat}
                    jointMat={jointMat}
                    flexT={animTime.current * 7.5}
                  />
                </group>
              </group>
            </group>
          </group>
        </group>

        {/* ─── LEFT ARM (Complete Shoulder → Upper Arm → Elbow → Forearm → 5-Finger Hand) ─── */}
        <group position={[-0.4, 0.1, 0.08]}>
          {/* Shoulder Clavicle Pivot Hub */}
          <mesh>
            <sphereGeometry args={[0.095, 20, 20]} />
            <primitive object={jointMat} />
          </mesh>
          {/* Sculpted Shoulder Pauldron Armor */}
          <mesh position={[-0.02, 0.04, 0]}>
            <sphereGeometry args={[0.118, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
            <primitive object={bodyMat} />
          </mesh>
          <mesh position={[-0.02, 0.01, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.108, 0.014, 8, 24]} />
            <primitive object={goldMat} />
          </mesh>

          {/* Shoulder Joint Node */}
          <group ref={leftShoulderRef}>
            {/* Upper Arm (Humerus, Length: 0.36) */}
            <mesh position={[-0.02, -0.18, 0]}>
              <cylinderGeometry args={[0.062, 0.054, 0.36, 20]} />
              <primitive object={bodyMat} />
            </mesh>
            <mesh position={[-0.02, -0.18, 0]}>
              <cylinderGeometry args={[0.065, 0.065, 0.025, 20]} />
              <primitive object={goldMat} />
            </mesh>

            {/* Elbow Hinge Joint Sphere */}
            <group position={[-0.02, -0.38, 0]}>
              <mesh>
                <sphereGeometry args={[0.068, 20, 20]} />
                <primitive object={jointMat} />
              </mesh>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <torusGeometry args={[0.07, 0.01, 8, 20]} />
                <primitive object={goldMat} />
              </mesh>

              {/* Forearm & Hand Kinematics */}
              <group ref={leftElbowRef}>
                <mesh position={[0, -0.17, 0]}>
                  <cylinderGeometry args={[0.054, 0.046, 0.34, 20]} />
                  <primitive object={bodyMat} />
                </mesh>
                <mesh position={[0, -0.17, 0.05]}>
                  <boxGeometry args={[0.018, 0.22, 0.005]} />
                  <meshStandardMaterial color="#00e5ff" emissive="#00bcd4" emissiveIntensity={2.5} />
                </mesh>

                {/* Wrist Joint Sphere */}
                <group position={[0, -0.35, 0]}>
                  <mesh>
                    <sphereGeometry args={[0.046, 16, 16]} />
                    <primitive object={jointMat} />
                  </mesh>
                  {/* Complete 5-Finger Articulated Hand */}
                  <FiveFingerHand
                    isRight={false}
                    bodyMat={bodyMat}
                    goldMat={goldMat}
                    jointMat={jointMat}
                  />
                </group>
              </group>
            </group>
          </group>
        </group>

        {/* ═════════════════════════════════════════════════════════════════════
            5. ARTICULATED MECHANICAL NECK
        ═════════════════════════════════════════════════════════════════════ */}
        <group position={[0, 0.18, 0]}>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.1, 0.125, 0.13, 24]} />
            <primitive object={jointMat} />
          </mesh>
          <mesh position={[0, 0.03, 0]}>
            <torusGeometry args={[0.12, 0.016, 10, 28]} />
            <primitive object={goldMat} />
          </mesh>
          <mesh position={[0, 0.09, 0]}>
            <torusGeometry args={[0.11, 0.012, 8, 24]} />
            <primitive object={goldMat} />
          </mesh>
        </group>

        {/* ═════════════════════════════════════════════════════════════════════
            6. HEAD WITH DISPLAY VISOR & CLEARLY VISIBLE EXPRESSIVE CYAN EYES
        ═════════════════════════════════════════════════════════════════════ */}
        <group ref={headRef} position={[0, 0.58, 0]}>
          {/* Glossy White Head Casing */}
          <mesh>
            <sphereGeometry args={[0.35, 36, 36]} />
            <primitive object={bodyMat} />
          </mesh>

          {/* Deep Black Glass Face Visor Plate (Firmly in front of head sphere) */}
          <mesh position={[0, 0.02, 0.32]}>
            <circleGeometry args={[0.24, 36]} />
            <meshPhysicalMaterial
              color="#040510"
              roughness={0.03}
              metalness={0.15}
              clearcoat={1.0}
              clearcoatRoughness={0.02}
              reflectivity={1.0}
            />
          </mesh>

          {/* TWO CLEARLY VISIBLE, BEAUTIFUL GLOWING CYAN-BLUE EYES */}
          <ExpressiveEye
            position={[-0.105, 0.05, 0.33]}
            pupilOffset={pupilOffset}
            blinkScale={blinkState}
            isWinking={false}
          />
          <ExpressiveEye
            position={[0.105, 0.05, 0.33]}
            pupilOffset={pupilOffset}
            blinkScale={blinkState}
            isWinking={isWinking}
          />

          {/* Friendly Smile Indicator Line */}
          <mesh position={[0, -0.095, 0.328]}>
            <torusGeometry args={[0.065, 0.009, 8, 24, Math.PI]} />
            <meshStandardMaterial color="#d4af37" emissive="#8c6f1a" emissiveIntensity={0.65} />
          </mesh>

          {/* Left Audio Headphone Ear Disc */}
          <group position={[-0.34, 0.02, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.065, 0.065, 0.065, 20]} />
              <primitive object={bodyMat} />
            </mesh>
            <mesh position={[-0.038, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.052, 0.01, 8, 24]} />
              <meshStandardMaterial color="#00e5ff" emissive="#00bcd4" emissiveIntensity={2.5} />
            </mesh>
          </group>

          {/* Right Audio Headphone Ear Disc */}
          <group position={[0.34, 0.02, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.065, 0.065, 0.065, 20]} />
              <primitive object={bodyMat} />
            </mesh>
            <mesh position={[0.038, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.052, 0.01, 8, 24]} />
              <meshStandardMaterial color="#00e5ff" emissive="#00bcd4" emissiveIntensity={2.5} />
            </mesh>
          </group>

          {/* Head Antenna with Signal Emitter Gem */}
          <group position={[0, 0.36, 0]}>
            <mesh position={[0, 0.07, 0]}>
              <cylinderGeometry args={[0.012, 0.016, 0.15, 12]} />
              <primitive object={goldMat} />
            </mesh>
            <mesh position={[0, 0.17, 0]}>
              <sphereGeometry args={[0.032, 16, 16]} />
              <meshStandardMaterial color="#00e5ff" emissive="#00bcd4" emissiveIntensity={2.6} />
            </mesh>
          </group>
        </group>

      </group>
    </group>
  );
}

// ─── 4. Main Exported Robot3D Canvas Component ───────────────────────────────

interface Robot3DProps {
  waving?: boolean;
  happy?: boolean;
  style?: React.CSSProperties;
  className?: string;
  onClick?: () => void;
}

export const Robot3D: React.FC<Robot3DProps> = ({
  waving = false,
  happy = false,
  style,
  className,
  onClick,
}) => {
  // Real-time Viewport Cursor Tracking
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [isInteracting, setIsInteracting] = useState(false);

  useEffect(() => {
    // Window-wide cursor listener: tracks mouse across the entire browser viewport!
    const handleGlobalMouseMove = (e: MouseEvent) => {
      // Normalized coordinates (-1 to 1) from center of browser viewport
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      setCursorPos({ x, y });
      setIsInteracting(true);
    };

    const handleMouseLeave = () => {
      // Smoothly return gaze to center when cursor exits browser window
      setCursorPos({ x: 0, y: 0 });
      setIsInteracting(false);
    };

    window.addEventListener('mousemove', handleGlobalMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  const handleClickRobot = () => {
    if (onClick) onClick();
  };

  return (
    <div
      style={{ width: '100%', height: '100%', cursor: 'pointer', ...style }}
      className={className}
    >
      <Canvas
        camera={{ position: [0.12, 0.02, 2.7], fov: 34 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        {/* Editorial Luxury Studio Lighting */}
        <ambientLight intensity={0.75} color="#fffcf5" />
        <directionalLight position={[3.5, 4.5, 3.5]} intensity={1.3} color="#ffffff" castShadow />
        <pointLight position={[-2.5, 1.5, 2.2]} intensity={0.9} color="#d4af37" />
        <pointLight position={[0, -1.2, 2.2]} intensity={0.7} color="#00e5ff" />
        <pointLight position={[1.5, 1.2, -1.2]} intensity={0.5} color="#b388ff" />

        {/* Ambient Subtle Gold Particles */}
        <Sparkles
          count={26}
          scale={2.8}
          size={1.6}
          speed={0.3}
          color="#d4af37"
          opacity={0.35}
        />

        {/* Complete Articulated Robot with Real-Time Gaze Tracking */}
        <Float speed={1.2} rotationIntensity={0.05} floatIntensity={0.18}>
          <CompleteRobotModel
            waving={waving}
            cursorPos={cursorPos}
            isUserInteracting={isInteracting}
            onClickRobot={handleClickRobot}
          />
        </Float>
      </Canvas>
    </div>
  );
};
