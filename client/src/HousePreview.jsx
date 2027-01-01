import React from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, ContactShadows } from "@react-three/drei";
import { Suspense } from "react";
import { ArrowLeft, RotateCcw } from "lucide-react";
import "./HousePreview.css";

function RoomModel({ room }) {
  const scale = 1;
  const width = room.w * scale;
  const depth = room.h * scale;
  const height = 2.8;
  const x = room.x / 48 + width / 2;
  const z = room.y / 48 + depth / 2;
  const wall = "#d7d0c4";
  const wallThickness = 0.12;
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[width, 0.08, depth]} />
        <meshStandardMaterial color={room.floorColor || "#9b8973"} roughness={0.82} />
      </mesh>
      <mesh position={[0, height / 2, -depth / 2]} castShadow>
        <boxGeometry args={[width, height, wallThickness]} />
        <meshStandardMaterial color={wall} roughness={0.9} />
      </mesh>
      <mesh position={[-width / 2, height / 2, 0]} castShadow>
        <boxGeometry args={[wallThickness, height, depth]} />
        <meshStandardMaterial color={wall} roughness={0.9} />
      </mesh>
      <mesh position={[width / 2, height / 2, 0]} castShadow>
        <boxGeometry args={[wallThickness, height, depth]} />
        <meshStandardMaterial color={wall} roughness={0.9} />
      </mesh>
      <mesh position={[0, height / 2, depth / 2]} castShadow>
        <boxGeometry args={[width, height, wallThickness]} />
        <meshStandardMaterial color={wall} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.16, 0]}>
        <boxGeometry args={[Math.min(width * 0.55, 2.2), 0.08, Math.min(depth * 0.35, 1.3)]} />
        <meshStandardMaterial color="#b69b75" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.24, 0]}>
        <boxGeometry args={[Math.min(width * 0.55, 2.2) * 0.94, 0.08, Math.min(depth * 0.35, 1.3) * 0.9]} />
        <meshStandardMaterial color="#6e6255" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.15, depth / 2 + 0.075]}>
        <boxGeometry args={[Math.min(1.2, width * 0.3), 1.15, 0.035]} />
        <meshStandardMaterial color="#a8794e" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.7, -depth / 2 - 0.075]}>
        <boxGeometry args={[Math.min(1.4, width * 0.35), 0.85, 0.035]} />
        <meshStandardMaterial color="#9dc9d8" metalness={0.12} roughness={0.18} />
      </mesh>
    </group>
  );
}

function HouseScene({ rooms }) {
  return (
    <>
      <color attach="background" args={["#17191e"]} />
      <ambientLight intensity={1.15} />
      <directionalLight position={[8, 12, 7]} intensity={2.1} castShadow />
      <pointLight position={[-6, 7, -5]} intensity={55} color="#e8c58b" />
      {rooms.map(room => <RoomModel key={room.id} room={room} />)}
      <gridHelper args={[40, 40, "#55504a", "#34363d"]} position={[0, -0.02, 0]} />
      <ContactShadows position={[0, -0.04, 0]} opacity={0.35} scale={35} blur={2.5} far={12} />
      <OrbitControls makeDefault target={[4, 0.8, 4]} minDistance={3} maxDistance={45} maxPolarAngle={Math.PI / 2.05} />
    </>
  );
}

export default function HousePreview({ rooms, onBack }) {
  return (
    <section className="house-preview">
      <header className="preview-header">
        <div>
          <span className="gold-label">BUILDVIEW 3D / LIVE MODEL</span>
          <h1>3D House Preview</h1>
          <p>Drag to orbit · Scroll to zoom · Right-click to pan</p>
        </div>
        <button className="preview-back" onClick={onBack}><ArrowLeft size={16} /> Back to 2D Plan</button>
      </header>
      <div className="preview-stage">
        <Canvas shadows camera={{ position: [11, 10, 12], fov: 42 }}>
          <Suspense fallback={null}><HouseScene rooms={rooms} /></Suspense>
        </Canvas>
        <div className="preview-hint"><RotateCcw size={14} /> 3D INTERACTIVE VIEW</div>
      </div>
      <div className="preview-note">Concept preview: room dimensions drive the model. Doors, windows and furniture are illustrative placeholders and are not construction drawings.</div>
    </section>
  );
}
